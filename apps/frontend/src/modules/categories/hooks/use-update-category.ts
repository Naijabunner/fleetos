import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateCategory } from "../services";
import { CATEGORIES_QUERY_KEYS } from "../constants";
import { getApiErrorMessage } from "@/services";
import type { CategoryFormValues } from "../schemas";

interface UpdateCategoryVariables {
  id: string;
  values: Partial<CategoryFormValues>;
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, values }: UpdateCategoryVariables) => updateCategory(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEYS.ALL });
      toast.success("Category updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Failed to update category"));
    },
  });
}
