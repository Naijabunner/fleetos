"use client";

import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { PlusIcon, PowerIcon, PowerOffIcon, SquarePenIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CustomTable,
  createSelectionColumn,
  SortableColumnHeader,
} from "@/components/custom-table";
import { CustomDialog } from "@/components/custom-dialog";
import { TableActions, type TableAction } from "@/components/table-actions";
import { CATEGORY_TYPE_META } from "../constants";
import { useCategories } from "../hooks/use-categories";
import { useCreateCategory } from "../hooks/use-create-category";
import { useSetCategoryActive } from "../hooks/use-set-category-active";
import { useUpdateCategory } from "../hooks/use-update-category";
import { CategoryForm } from "./category-form";
import { CategoryTypeBadge } from "./category-type-badge";
import type { CategoryFormValues } from "../schemas";
import type { Category, CategoryType } from "../types";

function toFormDefaults(category: Category): CategoryFormValues {
  return {
    type: category.type,
    name: category.name,
    description: category.description ?? "",
    sortOrder: category.sortOrder.toString(),
  };
}

export function CategoryTable() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<CategoryType | "ALL">("ALL");
  const [addOpen, setAddOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const { data: categories = [], isLoading } = useCategories({
    search: search || undefined,
    type: typeFilter === "ALL" ? undefined : typeFilter,
  });
  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();
  const setActiveMutation = useSetCategoryActive();

  function handleCreate(values: CategoryFormValues) {
    createCategoryMutation.mutate(values, { onSuccess: () => setAddOpen(false) });
  }

  function handleUpdate(values: CategoryFormValues) {
    if (!editingCategory) return;
    updateCategoryMutation.mutate(
      { id: editingCategory.id, values },
      { onSuccess: () => setEditingCategory(null) },
    );
  }

  function getRowActions(category: Category): TableAction[] {
    return [
      { label: "Edit", icon: SquarePenIcon, onClick: () => setEditingCategory(category) },
      category.isActive
        ? {
            label: "Set inactive",
            icon: PowerOffIcon,
            separatorBefore: true,
            onClick: () => setActiveMutation.mutate({ id: category.id, isActive: false }),
          }
        : {
            label: "Set active",
            icon: PowerIcon,
            separatorBefore: true,
            onClick: () => setActiveMutation.mutate({ id: category.id, isActive: true }),
          },
    ];
  }

  const columns: ColumnDef<Category>[] = [
    createSelectionColumn<Category>(),
    {
      accessorKey: "name",
      header: ({ column }) => <SortableColumnHeader column={column} title="Name" />,
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => <CategoryTypeBadge type={row.original.type} />,
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) =>
        row.original.description ?? <span className="text-muted-foreground">—</span>,
    },
    {
      accessorKey: "sortOrder",
      header: ({ column }) => <SortableColumnHeader column={column} title="Sort order" />,
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.isActive ? "success" : "outline"}>
          {row.original.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex justify-end">
          <TableActions actions={getRowActions(row.original)} />
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-heading text-lg font-medium">Categories</h2>

        <div className="flex items-center gap-2">
          <Input
            placeholder="Search categories..."
            className="h-9 w-48"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select
            value={typeFilter}
            onValueChange={(value) => setTypeFilter(value as CategoryType | "ALL")}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All types</SelectItem>
              {(Object.entries(CATEGORY_TYPE_META) as Array<[CategoryType, { label: string }]>).map(
                ([value, meta]) => (
                  <SelectItem key={value} value={value}>
                    {meta.label}
                  </SelectItem>
                ),
              )}
            </SelectContent>
          </Select>
          <CustomDialog
            trigger={
              <Button type="button">
                <PlusIcon />
                Add category
              </Button>
            }
            open={addOpen}
            onOpenChange={setAddOpen}
            title="Add category"
            description="Create a new earning, expense, or payable category."
          >
            <CategoryForm
              onSubmit={handleCreate}
              onCancel={() => setAddOpen(false)}
              isSubmitting={createCategoryMutation.isPending}
              submitLabel="Add category"
            />
          </CustomDialog>
        </div>
      </div>

      <CustomTable
        columns={columns}
        data={categories}
        isLoading={isLoading}
        emptyMessage="No categories yet."
        getRowId={(row) => row.id}
      />

      <CustomDialog
        open={!!editingCategory}
        onOpenChange={(open) => !open && setEditingCategory(null)}
        title="Edit category"
        description={editingCategory ? `Update "${editingCategory.name}".` : undefined}
      >
        {editingCategory && (
          <CategoryForm
            defaultValues={toFormDefaults(editingCategory)}
            onSubmit={handleUpdate}
            onCancel={() => setEditingCategory(null)}
            isSubmitting={updateCategoryMutation.isPending}
            submitLabel="Save changes"
          />
        )}
      </CustomDialog>
    </div>
  );
}
