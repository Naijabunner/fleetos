import type { Metadata } from "next";

import { UsersPage } from "@/modules/users/pages";

export const metadata: Metadata = {
  title: "Users — FleetOS",
};

export default function Users() {
  return <UsersPage />;
}
