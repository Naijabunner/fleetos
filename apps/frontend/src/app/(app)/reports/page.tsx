import type { Metadata } from "next";

import { ReportsPage } from "@/modules/reports/pages";

export const metadata: Metadata = {
  title: "Reports — FleetOS",
};

export default function Reports() {
  return <ReportsPage />;
}
