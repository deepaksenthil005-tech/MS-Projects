import type { Metadata } from "next";
import MentorDashboardView from "@/modules/mentor/templates/MentorDashboardView";

export const metadata: Metadata = {
  title: "Mentor Dashboard",
  description: "Overview of your assigned courses, approved batches, and scheduled classes.",
};

export default function MentorDashboardPage() {
  return <MentorDashboardView />;
}
