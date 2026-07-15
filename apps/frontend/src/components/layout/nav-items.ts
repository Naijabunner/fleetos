import {
  BarChart3Icon,
  LayoutDashboardIcon,
  ReceiptIcon,
  TruckIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  key: string;
  title: string;
  url: string;
  icon: LucideIcon;
};

export type NavGroup = {
  category: string;
  items: NavItem[];
};

export const navGroups: NavGroup[] = [
  {
    category: "GENERAL",
    items: [
      {
        key: "dashboard",
        title: "Dashboard",
        url: "/dashboard",
        icon: LayoutDashboardIcon,
      },
    ],
  },
  {
    category: "FLEET",
    items: [
      {
        key: "drivers",
        title: "Drivers",
        url: "/drivers",
        icon: UsersIcon,
      },
      {
        key: "vehicles",
        title: "Vehicles",
        url: "/vehicles",
        icon: TruckIcon,
      },
    ],
  },
  {
    category: "FINANCE",
    items: [
      {
        key: "settlements",
        title: "Settlements",
        url: "/settlements",
        icon: ReceiptIcon,
      },
      {
        key: "reports",
        title: "Reports",
        url: "/reports",
        icon: BarChart3Icon,
      },
    ],
  },
];

export function getPageTitle(pathname: string): string {
  for (const group of navGroups) {
    for (const item of group.items) {
      if (pathname === item.url || pathname.startsWith(`${item.url}/`)) {
        return `${item.title} · FleetOS`;
      }
    }
  }

  return "FleetOS Workspace";
}
