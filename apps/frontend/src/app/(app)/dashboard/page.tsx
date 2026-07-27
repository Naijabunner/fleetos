import type { Metadata } from "next";

import { DashboardPage } from "@/modules/dashboard/pages";

export const metadata: Metadata = {
  title: "Dashboard — FleetOS",
};

export default function Dashboard() {
  return <DashboardPage />;
}
