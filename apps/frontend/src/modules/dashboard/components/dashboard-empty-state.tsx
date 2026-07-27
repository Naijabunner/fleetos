import { ReceiptIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export function DashboardEmptyState() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ReceiptIcon />
        </EmptyMedia>
        <EmptyTitle>No settlements yet</EmptyTitle>
        <EmptyDescription>
          Once you create your first driver settlement, this dashboard will show your fleet&apos;s
          earnings, expenses, and pending items at a glance.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button render={<Link href="/settlements" />}>Create your first settlement</Button>
      </EmptyContent>
    </Empty>
  );
}
