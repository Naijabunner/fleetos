import type { Metadata } from "next";

import { VehiclesPage } from "@/modules/vehicles/pages";

export const metadata: Metadata = {
  title: "Vehicles — FleetOS",
};

export default function Vehicles() {
  return <VehiclesPage />;
}
