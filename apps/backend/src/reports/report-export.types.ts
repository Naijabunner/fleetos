export type ReportFormat = 'csv' | 'xlsx' | 'pdf';

export interface ReportColumn<T> {
  key: keyof T & string;
  header: string;
  /** xlsx column width, in characters. Ignored by csv/pdf. */
  width?: number;
  align?: 'left' | 'right' | 'center';
  /** Formats the raw cell value for display. Applied to csv, xlsx, and pdf alike. */
  format?: (value: T[keyof T], row: T) => string;
}

/**
 * A Chart.js configuration object (the same shape you'd pass to
 * `new Chart(ctx, config)` in a browser). Rendered client-side, inside the
 * same headless Chromium instance Puppeteer already uses for the PDF — no
 * native `canvas`/Cairo/Pango dependency required.
 */
export interface ReportChartConfig {
  type: string;
  data: unknown;
  options?: unknown;
}

export interface ReportExportInput<T> {
  rows: T[];
  columns: ReportColumn<T>[];
  title: string;
  /** Human-readable summary of applied filters, e.g. "Driver: Kimmy Lee · Jul 1–7, 2026". */
  filtersSummary?: string;
  generatedAt?: Date;
  /** Rendered above the table. PDF only — csv/xlsx ignore this entirely, they're plain rows. */
  chart?: ReportChartConfig;
}

export interface ReportExportResult {
  buffer: Buffer;
  mimeType: string;
  fileExtension: string;
}
