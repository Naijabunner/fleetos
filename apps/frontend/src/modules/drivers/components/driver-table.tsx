"use client";

import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { PlusIcon, PowerIcon, PowerOffIcon, ShieldAlertIcon, SquarePenIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CustomTable,
  createSelectionColumn,
  SortableColumnHeader,
} from "@/components/custom-table";
import { CustomDialog } from "@/components/custom-dialog";
import { TableActions, type TableAction } from "@/components/table-actions";
import { useCreateDriver } from "../hooks/use-create-driver";
import { useDrivers } from "../hooks/use-drivers";
import { useUpdateDriver } from "../hooks/use-update-driver";
import { useUpdateDriverStatus } from "../hooks/use-update-driver-status";
import { DriverForm } from "./driver-form";
import { DriverStatusBadge } from "./driver-status-badge";
import type { DriverFormValues } from "../schemas";
import type { Driver } from "../types";

function toFormDefaults(driver: Driver): DriverFormValues {
  return {
    fullName: driver.fullName,
    phone: driver.phone,
    email: driver.email,
    licenseNumber: driver.licenseNumber ?? "",
    licenseExpiry: driver.licenseExpiry?.slice(0, 10) ?? "",
    dateOfBirth: driver.dateOfBirth?.slice(0, 10) ?? "",
    address: driver.address ?? "",
    emergencyContact: driver.emergencyContact ?? "",
  };
}

export function DriverTable() {
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);

  const { data: drivers = [], isLoading } = useDrivers(search ? { search } : undefined);
  const createDriverMutation = useCreateDriver();
  const updateDriverMutation = useUpdateDriver();
  const updateStatusMutation = useUpdateDriverStatus();

  function handleCreate(values: DriverFormValues) {
    createDriverMutation.mutate(values, { onSuccess: () => setAddOpen(false) });
  }

  function handleUpdate(values: DriverFormValues) {
    if (!editingDriver) return;
    updateDriverMutation.mutate(
      { id: editingDriver.id, values },
      { onSuccess: () => setEditingDriver(null) },
    );
  }

  function getRowActions(driver: Driver): TableAction[] {
    const setStatus = (status: Driver["status"]) =>
      updateStatusMutation.mutate({ id: driver.id, status });

    const actions: TableAction[] = [
      { label: "Edit", icon: SquarePenIcon, onClick: () => setEditingDriver(driver) },
    ];

    if (driver.status !== "ACTIVE") {
      actions.push({
        label: "Set active",
        icon: PowerIcon,
        separatorBefore: true,
        onClick: () => setStatus("ACTIVE"),
      });
    }
    if (driver.status !== "INACTIVE") {
      actions.push({
        label: "Set inactive",
        icon: PowerOffIcon,
        separatorBefore: driver.status === "ACTIVE",
        onClick: () => setStatus("INACTIVE"),
      });
    }
    if (driver.status !== "SUSPENDED") {
      actions.push({
        label: "Suspend",
        icon: ShieldAlertIcon,
        variant: "destructive",
        onClick: () => setStatus("SUSPENDED"),
      });
    }

    return actions;
  }

  const columns: ColumnDef<Driver>[] = [
    createSelectionColumn<Driver>(),
    {
      accessorKey: "fullName",
      header: ({ column }) => <SortableColumnHeader column={column} title="Driver" />,
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-foreground">{row.original.fullName}</p>
          <p className="text-xs text-muted-foreground">{row.original.email}</p>
        </div>
      ),
    },
    {
      accessorKey: "phone",
      header: "Phone",
    },
    {
      accessorKey: "licenseNumber",
      header: "License",
      cell: ({ row }) =>
        row.original.licenseNumber ?? <span className="text-muted-foreground">—</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <DriverStatusBadge status={row.original.status} />,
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
        <h2 className="font-heading text-lg font-medium">Drivers</h2>

        <div className="flex items-center gap-2">
          <Input
            placeholder="Search drivers..."
            className="h-9 w-56"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <CustomDialog
            trigger={
              <Button type="button">
                <PlusIcon />
                Add driver
              </Button>
            }
            open={addOpen}
            onOpenChange={setAddOpen}
            title="Add driver"
            description="Create a new driver record for this fleet."
          >
            <DriverForm
              onSubmit={handleCreate}
              onCancel={() => setAddOpen(false)}
              isSubmitting={createDriverMutation.isPending}
              submitLabel="Add driver"
            />
          </CustomDialog>
        </div>
      </div>

      <CustomTable
        columns={columns}
        data={drivers}
        isLoading={isLoading}
        emptyMessage="No drivers yet."
        getRowId={(row) => row.id}
      />

      <CustomDialog
        open={!!editingDriver}
        onOpenChange={(open) => !open && setEditingDriver(null)}
        title="Edit driver"
        description={
          editingDriver ? `Update ${editingDriver.fullName}'s details.` : undefined
        }
      >
        {editingDriver && (
          <DriverForm
            defaultValues={toFormDefaults(editingDriver)}
            onSubmit={handleUpdate}
            onCancel={() => setEditingDriver(null)}
            isSubmitting={updateDriverMutation.isPending}
            submitLabel="Save changes"
          />
        )}
      </CustomDialog>
    </div>
  );
}
