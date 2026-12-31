import React, { Suspense } from "react";
import AdminCalendarView from "@/modules/admin/templates/AdminCalendarView";

export const metadata = {
  title: "Calendar | Admin Portal",
};

export default function AdminCalendarPage() {
  return (
    <Suspense fallback={null}>
      <AdminCalendarView />
    </Suspense>
  );
}
