import { Suspense } from "react";
import { connection } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

async function AdminGate() {
  await connection();
  const authed = await isAdminAuthenticated();

  return <AdminDashboardClient initialAuthenticated={authed} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fdfbf7] flex items-center justify-center font-serif text-[#084449]">
          Loading Admin Portal...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
