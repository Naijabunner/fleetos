import type { Metadata } from "next";

import { LoginPage } from "@/modules/auth/pages";

export const metadata: Metadata = {
  title: "Sign in — FleetOS",
};

export default function Login() {
  return <LoginPage />;
}
