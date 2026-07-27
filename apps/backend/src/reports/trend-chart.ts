import type { ReportChartConfig } from './report-export.types';
import type { TrendRow } from './reports.service';

/**
 * Builds the Trend report's earnings/expenses/net-revenue chart config —
 * plain data, no rendering. Actually drawn client-side by
 * `ReportExportService`, inside the same headless Chromium instance used
 * for the PDF, via Chart.js's browser bundle. Embedded above the data
 * table in the PDF export only — csv/xlsx stay plain rows.
 */
export function buildTrendChartConfig(rows: TrendRow[]): ReportChartConfig {
  return {
    type: 'bar',
    data: {
      labels: rows.map((row) => row.periodLabel),
      datasets: [
        {
          type: 'bar',
          label: 'Gross earnings',
          data: rows.map((row) => row.totalGrossEarnings),
          backgroundColor: '#2563eb',
        },
        {
          type: 'bar',
          label: 'Expenses',
          data: rows.map((row) => row.totalExpenses),
          backgroundColor: '#dc2626',
        },
        {
          type: 'line',
          label: 'Net revenue',
          data: rows.map((row) => row.netRevenue),
          borderColor: '#16a34a',
          backgroundColor: '#16a34a',
          fill: false,
        },
      ],
    },
    options: {
      plugins: {
        title: { display: true, text: 'Earnings vs expenses' },
        legend: { display: true },
      },
    },
  };
}
