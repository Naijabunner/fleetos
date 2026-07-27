"use client";

import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { PlusIcon, PowerIcon, PowerOffIcon, SquarePenIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CustomTable,
  createSelectionColumn,
  SortableColumnHeader,
} from "@/components/custom-table";
import { CustomDialog } from "@/components/custom-dialog";
import { TableActions, type TableAction } from "@/components/table-actions";
import { VEHICLE_OWNERSHIP_META } from "../constants";
import { useCreateVehicle } from "../hooks/use-create-vehicle";
import { useUpdateVehicle } from "../hooks/use-update-vehicle";
import { useUpdateVehicleStatus } from "../hooks/use-update-vehicle-status";
import { useVehicles } from "../hooks/use-vehicles";
import { VehicleForm } from "./vehicle-form";
import { VehicleStatusBadge } from "./vehicle-status-badge";
import type { VehicleFormValues } from "../schemas";
import type { Vehicle } from "../types";

function toFormDefaults(vehicle: Vehicle): VehicleFormValues {
  return {
    plateNumber: vehicle.plateNumber,
    make: vehicle.make,
    model: vehicle.model,
    year: vehicle.year.toString(),
    color: vehicle.color,
    vin: vehicle.vin,
    ownershipType: vehicle.ownershipType,
    currentOdometer: vehicle.currentOdometer?.toString() ?? "",
  };
}

export function VehicleTable() {
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  const { data: vehicles = [], isLoading } = useVehicles(search ? { search } : undefined);
  const createVehicleMutation = useCreateVehicle();
  const updateVehicleMutation = useUpdateVehicle();
  const updateStatusMutation = useUpdateVehicleStatus();

  function handleCreate(values: VehicleFormValues) {
    createVehicleMutation.mutate(values, { onSuccess: () => setAddOpen(false) });
  }

  function handleUpdate(values: VehicleFormValues) {
    if (!editingVehicle) return;
    updateVehicleMutation.mutate(
      { id: editingVehicle.id, values },
      { onSuccess: () => setEditingVehicle(null) },
    );
  }

  function getRowActions(vehicle: Vehicle): TableAction[] {
    const setStatus = (status: Vehicle["status"]) =>
      updateStatusMutation.mutate({ id: vehicle.id, status });

    const actions: TableAction[] = [
      { label: "Edit", icon: SquarePenIcon, onClick: () => setEditingVehicle(vehicle) },
    ];

    if (vehicle.status === "ACTIVE") {
      actions.push({
        label: "Set inactive",
        icon: PowerOffIcon,
        separatorBefore: true,
        onClick: () => setStatus("INACTIVE"),
      });
    } else {
      actions.push({
        label: "Set active",
        icon: PowerIcon,
        separatorBefore: true,
        onClick: () => setStatus("ACTIVE"),
      });
    }

    return actions;
  }

  const columns: ColumnDef<Vehicle>[] = [
    createSelectionColumn<Vehicle>(),
    {
      accessorKey: "plateNumber",
      header: ({ column }) => <SortableColumnHeader column={column} title="Plate" />,
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-foreground">{row.original.plateNumber}</p>
          <p className="text-xs text-muted-foreground">
            {row.original.make} {row.original.model} · {row.original.year}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "vin",
      header: "VIN",
    },
    {
      accessorKey: "ownershipType",
      header: "Ownership",
      cell: ({ row }) => VEHICLE_OWNERSHIP_META[row.original.ownershipType].label,
    },
    {
      accessorKey: "currentOdometer",
      header: "Odometer",
      cell: ({ row }) =>
        row.original.currentOdometer !== null ? (
          row.original.currentOdometer.toLocaleString()
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <VehicleStatusBadge status={row.original.status} />,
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
        <h2 className="font-heading text-lg font-medium">Vehicles</h2>

        <div className="flex items-center gap-2">
          <Input
            placeholder="Search vehicles..."
            className="h-9 w-56"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <CustomDialog
            trigger={
              <Button type="button">
                <PlusIcon />
                Add vehicle
              </Button>
            }
            open={addOpen}
            onOpenChange={setAddOpen}
            title="Add vehicle"
            description="Register a new vehicle for this fleet."
            className="sm:max-w-lg"
          >
            <VehicleForm
              onSubmit={handleCreate}
              onCancel={() => setAddOpen(false)}
              isSubmitting={createVehicleMutation.isPending}
              submitLabel="Add vehicle"
            />
          </CustomDialog>
        </div>
      </div>

      <CustomTable
        columns={columns}
        data={vehicles}
        isLoading={isLoading}
        emptyMessage="No vehicles yet."
        getRowId={(row) => row.id}
      />

      <CustomDialog
        open={!!editingVehicle}
        onOpenChange={(open) => !open && setEditingVehicle(null)}
        title="Edit vehicle"
        description={
          editingVehicle ? `Update ${editingVehicle.plateNumber}'s details.` : undefined
        }
        className="sm:max-w-lg"
      >
        {editingVehicle && (
          <VehicleForm
            defaultValues={toFormDefaults(editingVehicle)}
            onSubmit={handleUpdate}
            onCancel={() => setEditingVehicle(null)}
            isSubmitting={updateVehicleMutation.isPending}
            submitLabel="Save changes"
          />
        )}
      </CustomDialog>
    </div>
  );
}
