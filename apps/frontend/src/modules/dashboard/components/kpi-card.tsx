import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface KpiCardProps {
  title: string;
  value?: string;
  subLabel?: string;
  isLoading: boolean;
}

export function KpiCard({ title, value, subLabel, isLoading }: KpiCardProps) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle className="text-xs font-normal tracking-wide text-muted-foreground uppercase">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-7 w-24" />
        ) : (
          <div className="flex flex-col gap-0.5">
            <span className="text-2xl font-semibold tracking-tight">{value}</span>
            {subLabel && <span className="text-xs text-muted-foreground">{subLabel}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
