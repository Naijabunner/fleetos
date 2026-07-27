"use client";

import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { TriangleAlertIcon } from "lucide-react";

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAttentionList } from "../hooks";
import type { AttentionItem, AttentionPendingType } from "../types";

const PENDING_TYPE_LABEL: Record<AttentionPendingType, string> = {
  remittance: "Remittance",
  payable: "Payable",
  both: "Both",
};

function formatDate(value: string): string {
  return format(new Date(value), "d MMM yyyy");
}

function AttentionRow({ item, onClick }: { item: AttentionItem; onClick: () => void }) {
  return (
    <TableRow className="cursor-pointer" onClick={onClick}>
      <TableCell>{item.driverName}</TableCell>
      <TableCell>
        {formatDate(item.periodStart)} – {formatDate(item.periodEnd)}
      </TableCell>
      <TableCell>
        <Badge variant="warning">{PENDING_TYPE_LABEL[item.pendingType]}</Badge>
      </TableCell>
      <TableCell>{item.daysPending}</TableCell>
    </TableRow>
  );
}

export function AttentionList() {
  const router = useRouter();
  const { data: items, isLoading, isError, refetch } = useAttentionList();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Needs attention</CardTitle>
      </CardHeader>
      <CardContent>
        {isError ? (
          <Alert variant="destructive">
            <TriangleAlertIcon />
            <AlertTitle>Couldn&apos;t load the attention list</AlertTitle>
            <AlertDescription>Something went wrong fetching pending settlements.</AlertDescription>
            <AlertAction>
              <Button size="sm" variant="outline" onClick={() => refetch()}>
                Retry
              </Button>
            </AlertAction>
          </Alert>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Driver</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Pending type</TableHead>
                  <TableHead>Days pending</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <TableRow key={index} className="hover:bg-transparent">
                      {Array.from({ length: 4 }).map((__, columnIndex) => (
                        <TableCell key={columnIndex}>
                          <Skeleton className="h-4 w-full max-w-32" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : items && items.length > 0 ? (
                  items.map((item) => (
                    <AttentionRow
                      key={item.settlementId}
                      item={item}
                      onClick={() => router.push(`/settlements/${item.settlementId}`)}
                    />
                  ))
                ) : (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                      Nothing needs attention right now.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
