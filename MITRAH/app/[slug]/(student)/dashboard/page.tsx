import type { Metadata } from "next";
import DashboardView from "@/modules/dashboard/templates/DashboardView";

export const metadata: Metadata = {
  title: "Mitrah Career Labs",
  description: "Your learning and placement academy.",
};

export default function DashboardPage() {
  return <DashboardView />;
}
