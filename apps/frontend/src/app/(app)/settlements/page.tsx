import type { Metadata } from "next";

import { SettlementsPage } from "@/modules/settlements/pages";

export const metadata: Metadata = {
  title: "Settlements — FleetOS",
};

export default function Settlements() {
  return <SettlementsPage />;
}
