"use client";

import { Spinner } from "@/components/ui/spinner";
import { useCurrentUser } from "@/modules/auth/hooks";

export function DashboardPage() {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) {
    return (
      <div className="flex h-full min-h-[40vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-2xl font-semibold tracking-tight">Dashboard</h2>
      <p className="text-muted-foreground">
        Welcome back{user?.name ? `, ${user.name}` : ""}. Overview of your fleet
        settlements will show up here.
      </p>
    </div>
  );
}
