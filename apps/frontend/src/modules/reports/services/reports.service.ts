import { AxiosError } from "axios";
import { apiClient } from "@/services";
import type { ReportFormat } from "../types";

export interface DownloadReportInput {
  path: string;
  params: Record<string, string | undefined>;
  filenameBase: string;
  format: ReportFormat;
}

/**
 * With `responseType: "blob"`, an error response body arrives as a Blob
 * too — axios never gets the chance to parse it as JSON. Read it back out
 * so a 403/404 shows its real message instead of a generic failure.
 */
async function toErrorMessage(error: unknown, fallback: string): Promise<string> {
  if (!(error instanceof AxiosError) || !(error.response?.data instanceof Blob)) {
    return fallback;
  }

  try {
    const text = await error.response.data.text();
    const parsed: unknown = JSON.parse(text);
    if (parsed && typeof parsed === "object" && "message" in parsed) {
      const { message } = parsed as { message?: unknown };
      if (typeof message === "string") {
        return message;
      }
    }
  } catch {
    // Body wasn't JSON — fall through to the fallback message.
  }

  return fallback;
}

/**
 * Report endpoints return a file body (csv/xlsx/pdf), not JSON — this
 * fetches it as a blob and triggers a normal browser download. The
 * filename is built client-side (we already know the report and format
 * that were requested) rather than parsed from `Content-Disposition`.
 */
export async function downloadReport({
  path,
  params,
  filenameBase,
  format,
}: DownloadReportInput): Promise<void> {
  try {
    const response = await apiClient.get(path, {
      params: { ...params, format },
      responseType: "blob",
    });

    const url = URL.createObjectURL(response.data as Blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filenameBase}.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch (error) {
    throw new Error(await toErrorMessage(error, "Failed to generate report"));
  }
}
