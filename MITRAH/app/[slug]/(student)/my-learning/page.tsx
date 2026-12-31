import type { Metadata } from "next";
import MyLearningView from "@/modules/learning/templates/MyLearningView";

export const metadata: Metadata = {
  title: "My Learning | Mitrah Career Labs",
  description:
    "Track your enrolled courses, lesson progress, and continue learning where you left off.",
};


export default function MyLearningPage() {
  return <MyLearningView />;
}
