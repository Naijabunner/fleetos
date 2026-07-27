import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { downloadReport } from "../services";

export function useDownloadReport() {
  return useMutation({
    mutationFn: downloadReport,
    onSuccess: () => {
      toast.success("Report downloaded");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to generate report");
    },
  });
}
