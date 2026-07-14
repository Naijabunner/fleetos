"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useCurrentUser, useLogout } from "@/modules/auth/hooks";

export function DashboardPage() {
  const router = useRouter();
  const { data: user, isLoading } = useCurrentUser();
  const logoutMutation = useLogout();

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSuccess: () => router.push("/login"),
    });
  }

  if (isLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">Welcome, {user?.name ?? user?.email}</h1>
      <p className="text-muted-foreground">{user?.email}</p>
      <Button onClick={handleLogout} disabled={logoutMutation.isPending}>
        Log out
      </Button>
    </div>
  );
}
