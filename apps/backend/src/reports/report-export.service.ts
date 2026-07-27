import { dirname, join } from 'node:path';
import { Injectable } from '@nestjs/common';
import ExcelJS from 'exceljs';
import puppeteer from 'puppeteer';
import type { Page } from 'puppeteer';
import type {
  ReportChartConfig,
  ReportColumn,
  ReportExportInput,
  ReportExportResult,
  ReportFormat,
} from './report-export.types';

const MIME_TYPES: Record<ReportFormat, string> = {
  csv: 'text/csv',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pdf: 'application/pdf',
};

/**
 * chart.js's package.json only exposes ".", "./auto", and "./helpers" via
 * its "exports" map — `require.resolve('chart.js/dist/chart.umd.min.js')`
 * is blocked even though the file exists. Resolve the package root through
 * the (exported) main entry instead, then locate the UMD bundle by plain
 * filesystem path — that's not module resolution, so the exports map
 * doesn't apply.
 */
const CHART_JS_ROOT = dirname(dirname(require.resolve('chart.js')));
const CHART_JS_BUNDLE_PATH = join(CHART_JS_ROOT, 'dist', 'chart.umd.min.js');

function cellValue<T>(column: ReportColumn<T>, row: T): string {
  const raw = row[column.key];
  if (column.format) {
    return column.format(raw, row);
  }
  return raw === null || raw === undefined ? '' : String(raw);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Format-agnostic: every report's rows flow through this same service.
 * Query (ReportsService) -> Transform (into rows) -> Render (this class).
 * No report-specific logic belongs here.
 */
@Injectable()
export class ReportExportService {
  async export<T>(format: ReportFormat, input: ReportExportInput<T>): Promise<ReportExportResult> {
    switch (format) {
      case 'csv':
        return this.toSpreadsheet(input, 'csv');
      case 'xlsx':
        return this.toSpreadsheet(input, 'xlsx');
      case 'pdf':
        return this.toPdf(input);
    }
  }

  private async toSpreadsheet<T>(
    input: ReportExportInput<T>,
    format: 'csv' | 'xlsx',
  ): Promise<ReportExportResult> {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Report');

    sheet.columns = input.columns.map((column) => ({
      header: column.header,
      key: column.key,
      width: column.width ?? 20,
    }));
    sheet.getRow(1).font = { bold: true };

    for (const row of input.rows) {
      const rowData: Record<string, string> = {};
      for (const column of input.columns) {
        rowData[column.key] = cellValue(column, row);
      }
      sheet.addRow(rowData);
    }

    const buffer =
      format === 'csv' ? await workbook.csv.writeBuffer() : await workbook.xlsx.writeBuffer();

    return { buffer: Buffer.from(buffer), mimeType: MIME_TYPES[format], fileExtension: format };
  }

  private async toPdf<T>(input: ReportExportInput<T>): Promise<ReportExportResult> {
    const html = this.renderHtml(input);

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'load' });

      if (input.chart) {
        await this.renderChart(page, input.chart);
      }

      const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '20mm', bottom: '20mm', left: '14mm', right: '14mm' },
      });
      return { buffer: Buffer.from(pdf), mimeType: MIME_TYPES.pdf, fileExtension: 'pdf' };
    } finally {
      await browser.close();
    }
  }

  /**
   * Renders the chart client-side, inside the same headless Chromium
   * instance already used for the PDF, via Chart.js's browser bundle — no
   * native `canvas`/Cairo/Pango dependency required.
   */
  private async renderChart(page: Page, chart: ReportChartConfig): Promise<void> {
    await page.addScriptTag({ path: CHART_JS_BUNDLE_PATH });
    // This callback runs inside the browser page, not Node, so it can't see
    // this file's Node-only `lib` — cast through the minimal shape we
    // actually use instead of pulling in the DOM lib project-wide.
    await page.evaluate((config: ReportChartConfig) => {
      const browserGlobal = globalThis as unknown as {
        document: { getElementById(id: string): unknown };
        Chart: new (canvas: unknown, config: unknown) => unknown;
      };
      const canvas = browserGlobal.document.getElementById('report-chart');
      if (!canvas) {
        return;
      }
      // animation: false so the chart is fully drawn by the time this
      // evaluate() call resolves, before we snapshot the page to PDF.
      new browserGlobal.Chart(canvas, {
        type: config.type,
        data: config.data,
        options: { ...(config.options as object | undefined), animation: false },
      });
    }, chart);
  }

  private renderHtml<T>(input: ReportExportInput<T>): string {
    const generatedAt = input.generatedAt ?? new Date();

    const headerCells = input.columns
      .map(
        (column) =>
          `<th style="text-align:${column.align ?? 'left'}">${escapeHtml(column.header)}</th>`,
      )
      .join('');

    const bodyRows = input.rows
      .map((row) => {
        const cells = input.columns
          .map(
            (column) =>
              `<td style="text-align:${column.align ?? 'left'}">${escapeHtml(cellValue(column, row))}</td>`,
          )
          .join('');
        return `<tr>${cells}</tr>`;
      })
      .join('');

    const chartHtml = input.chart
      ? '<div class="chart"><canvas id="report-chart" width="900" height="400"></canvas></div>'
      : '';

    return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      * { box-sizing: border-box; }
      body { font-family: Helvetica, Arial, sans-serif; color: #1a1a1a; margin: 0; padding: 0; }
      header { margin-bottom: 20px; }
      h1 { font-size: 20px; margin: 0 0 4px; }
      .filters { font-size: 12px; color: #555; margin: 0; }
      .chart { width: 100%; margin-bottom: 24px; }
      table { width: 100%; border-collapse: collapse; font-size: 11px; }
      th, td { border: 1px solid #ddd; padding: 6px 8px; }
      th { background: #f3f3f3; }
      tr:nth-child(even) td { background: #fafafa; }
      footer { margin-top: 16px; font-size: 10px; color: #888; }
    </style>
  </head>
  <body>
    <header>
      <h1>${escapeHtml(input.title)}</h1>
      ${input.filtersSummary ? `<p class="filters">${escapeHtml(input.filtersSummary)}</p>` : ''}
    </header>
    ${chartHtml}
    <table>
      <thead><tr>${headerCells}</tr></thead>
      <tbody>${bodyRows}</tbody>
    </table>
    <footer>Generated ${escapeHtml(generatedAt.toISOString())}</footer>
  </body>
</html>`;
  }
}
