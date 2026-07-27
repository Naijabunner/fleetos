"use client";

import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { PlusIcon, SquarePenIcon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CustomTable,
  createSelectionColumn,
  SortableColumnHeader,
} from "@/components/custom-table";
import { CustomDialog } from "@/components/custom-dialog";
import { TableActions, type TableAction } from "@/components/table-actions";
import { useUsers } from "../hooks/use-users";
import { useCreateUser } from "../hooks/use-create-user";
import { useUpdateUser } from "../hooks/use-update-user";
import { CreateUserForm, EditUserForm } from "./user-form";
import { UserRoleBadge } from "./user-role-badge";
import type { CreateUserFormValues, UpdateUserFormValues } from "../schemas";
import type { User } from "../types";

function initials(label: string): string {
  return label
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function toEditDefaults(user: User): UpdateUserFormValues {
  return {
    email: user.email,
    name: user.name ?? "",
    role: user.role,
  };
}

export function UserTable() {
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const { data: users = [], isLoading } = useUsers({ search: search || undefined });
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();

  function handleCreate(values: CreateUserFormValues) {
    createUserMutation.mutate(values, { onSuccess: () => setAddOpen(false) });
  }

  function handleUpdate(values: UpdateUserFormValues) {
    if (!editingUser) return;
    updateUserMutation.mutate(
      { id: editingUser.id, values },
      { onSuccess: () => setEditingUser(null) },
    );
  }

  function getRowActions(user: User): TableAction[] {
    return [
      { label: "Edit", icon: SquarePenIcon, onClick: () => setEditingUser(user) },
    ];
  }

  const columns: ColumnDef<User>[] = [
    createSelectionColumn<User>(),
    {
      accessorKey: "name",
      header: ({ column }) => <SortableColumnHeader column={column} title="User" />,
      cell: ({ row }) => (
        <div className="flex items-center gap-2.5">
          <Avatar size="sm">
            <AvatarFallback>
              {initials(row.original.name ?? row.original.email)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">
              {row.original.name ?? "—"}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {row.original.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => <UserRoleBadge role={row.original.role} />,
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
        <h2 className="font-heading text-lg font-medium">Users</h2>

        <div className="flex items-center gap-2">
          <Input
            placeholder="Search users..."
            className="h-9 w-56"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <CustomDialog
            trigger={
              <Button type="button">
                <PlusIcon />
                Add user
              </Button>
            }
            open={addOpen}
            onOpenChange={setAddOpen}
            title="Add user"
            description="Create a staff account and assign its role."
          >
            <CreateUserForm
              onSubmit={handleCreate}
              onCancel={() => setAddOpen(false)}
              isSubmitting={createUserMutation.isPending}
            />
          </CustomDialog>
        </div>
      </div>

      <CustomTable
        columns={columns}
        data={users}
        isLoading={isLoading}
        emptyMessage="No users yet."
        getRowId={(row) => row.id}
      />

      <CustomDialog
        open={!!editingUser}
        onOpenChange={(open) => !open && setEditingUser(null)}
        title="Edit user"
        description={
          editingUser
            ? `Update "${editingUser.name ?? editingUser.email}".`
            : undefined
        }
      >
        {editingUser && (
          <EditUserForm
            defaultValues={toEditDefaults(editingUser)}
            onSubmit={handleUpdate}
            onCancel={() => setEditingUser(null)}
            isSubmitting={updateUserMutation.isPending}
          />
        )}
      </CustomDialog>
    </div>
  );
}
