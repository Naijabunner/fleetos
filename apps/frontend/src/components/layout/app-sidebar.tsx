"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { isPathActive } from "@/utils";
import { navGroups } from "./nav-items";

export function AppSidebar() {
  const pathname = usePathname();
  const { open, setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarContent className="gap-0 overflow-hidden p-0">
        <SidebarHeader className="border-b border-sidebar-border p-0">
          <div className="flex h-12 items-center justify-between px-3">
            {open ? (
              <span className="text-sm font-medium tracking-tight">Menu</span>
            ) : (
              <span className="sr-only">Menu</span>
            )}
            <SidebarTrigger className="size-8" />
          </div>
        </SidebarHeader>

        <nav className="flex-1 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.category}>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isPathActive(pathname, item.url);

                return (
                  <Link
                    key={item.key}
                    href={item.url}
                    onClick={() => setOpenMobile(false)}
                    className={cn(
                      "group flex items-center justify-between border-b border-sidebar-border px-3 py-3 transition-colors hover:bg-sidebar-accent",
                      active && "bg-sidebar-accent",
                      !open && "justify-center px-0 py-4",
                    )}
                    title={!open ? item.title : undefined}
                  >
                    {open ? (
                      <>
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-[11px] leading-none text-sidebar-foreground/45">
                            {group.category}
                          </p>
                          <p
                            className={cn(
                              "truncate text-sm font-medium text-sidebar-foreground",
                              active && "text-sidebar-accent-foreground",
                            )}
                          >
                            {item.title}
                          </p>
                        </div>
                        <Icon
                          className={cn(
                            "size-4 shrink-0 text-sidebar-foreground/55 transition-colors group-hover:text-sidebar-foreground/80",
                            active && "text-sidebar-primary",
                          )}
                        />
                      </>
                    ) : (
                      <Icon
                        className={cn(
                          "size-[18px] text-sidebar-foreground/70",
                          active && "text-sidebar-primary",
                        )}
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <SidebarFooter className="mt-auto border-t border-sidebar-border p-0">
          {open ? (
            <div className="space-y-3 p-3">
              <div className="rounded-lg border border-sidebar-border bg-sidebar-accent px-3 py-2.5">
                <p className="text-[11px] text-sidebar-foreground/45">
                  Workspace
                </p>
                <p className="truncate text-[13px] font-medium text-sidebar-foreground">
                  FleetOS
                </p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center py-4">
              <span className="size-2 rounded-full bg-sidebar-primary" />
            </div>
          )}
        </SidebarFooter>
      </SidebarContent>
    </Sidebar>
  );
}
