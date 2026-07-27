import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { setCategoryActive } from "../services";
import { CATEGORIES_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";

interface SetCategoryActiveVariables {
  id: string;
  isActive: boolean;
}

export function useSetCategoryActive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isActive }: SetCategoryActiveVariables) =>
      setCategoryActive(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEYS.ALL });
      toast.success("Category updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update category"));
    },
  });
}
