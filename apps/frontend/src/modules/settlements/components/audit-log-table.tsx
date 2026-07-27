import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

import { Badge } from "@/components/ui/badge";
import { CustomTable } from "@/components/custom-table";
import type { AuditLogEntry } from "../types";

function formatDateTime(value: string): string {
  return format(new Date(value), "d MMM yyyy, h:mm a");
}

const columns: ColumnDef<AuditLogEntry>[] = [
  {
    accessorKey: "action",
    header: "Action",
    cell: ({ row }) => <Badge variant="outline">{row.original.action}</Badge>,
  },
  {
    id: "transition",
    header: "Transition",
    cell: ({ row }) => (
      <span className="text-muted-foreground">
        {row.original.previousStatus} <span className="mx-1">→</span> {row.original.newStatus}
      </span>
    ),
  },
  {
    accessorKey: "actorId",
    header: "Actor",
    cell: ({ row }) => <span className="font-mono text-xs">{row.original.actorId}</span>,
  },
  {
    accessorKey: "createdAt",
    header: "When",
    cell: ({ row }) => formatDateTime(row.original.createdAt),
  },
];

export function AuditLogTable({ auditLogs }: { auditLogs: AuditLogEntry[] }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-heading text-base font-medium">Audit log</h3>
      <CustomTable
        columns={columns}
        data={auditLogs}
        emptyMessage="No status changes yet."
        getRowId={(row) => row.id}
        pageSize={5}
      />
    </div>
  );
}
