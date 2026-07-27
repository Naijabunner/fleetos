import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createCategory } from "../services";
import { CATEGORIES_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEYS.ALL });
      toast.success("Category created");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to create category"));
    },
  });
}
