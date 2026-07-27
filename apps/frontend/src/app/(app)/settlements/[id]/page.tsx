import type { Metadata } from "next";

import { SettlementDetailPage } from "@/modules/settlements/pages";

export const metadata: Metadata = {
  title: "Settlement — FleetOS",
};

export default async function SettlementDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SettlementDetailPage id={id} />;
}
