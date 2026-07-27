import type { Metadata } from "next";

import { DriversPage } from "@/modules/drivers/pages";

export const metadata: Metadata = {
  title: "Drivers — FleetOS",
};

export default function Drivers() {
  return <DriversPage />;
}
