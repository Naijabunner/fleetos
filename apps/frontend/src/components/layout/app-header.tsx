"use client";

import { format } from "date-fns";
import { BellIcon, MoonIcon, SearchIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useCurrentUser, useLogout } from "@/modules/auth/hooks";
import { getPageTitle } from "./nav-items";

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const logoutMutation = useLogout();

  const title = getPageTitle(pathname);
  const today = format(new Date(), "EEEE, d MMMM yyyy");
  const displayName = user?.name ?? user?.email ?? "Account";

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSuccess: () => router.push("/login"),
    });
  }

  return (
    <header className="flex shrink-0 flex-col gap-4 border-b border-border bg-card px-4 py-4 md:flex-row md:items-center md:justify-between md:gap-6 md:px-6">
      <div className="flex min-w-0 items-start gap-3">
        <SidebarTrigger className="mt-0.5 md:hidden" />
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold tracking-tight text-foreground md:text-xl">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground">{today}</p>
        </div>
      </div>

      <div className="flex flex-1 items-center gap-2 md:max-w-xl md:flex-none md:justify-end lg:max-w-2xl">
        <div className="relative min-w-0 flex-1 md:w-72 lg:w-80">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search drivers, vehicles, settlements..."
            className="h-10 rounded-full border-border bg-background pr-4 pl-9"
            aria-label="Search"
          />
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0"
          aria-label="Theme"
        >
          <MoonIcon />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0"
          aria-label="Notifications"
        >
          <BellIcon />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="outline"
                className="h-10 max-w-[10rem] shrink-0 truncate rounded-lg border-border px-3"
              />
            }
          >
            <span className="truncate">{displayName}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-48">
            <div className="px-2 py-1.5">
              <p className="truncate text-sm font-medium">{displayName}</p>
              {user?.email && (
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
              )}
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={logoutMutation.isPending}
              onClick={handleLogout}
            >
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
