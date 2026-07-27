import type { Metadata } from "next";

import { CategoriesPage } from "@/modules/categories/pages";

export const metadata: Metadata = {
  title: "Categories — FleetOS",
};

export default function Categories() {
  return <CategoriesPage />;
}
