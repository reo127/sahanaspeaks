import { Suspense } from "react";
import { connection } from "next/server";
import { getAuthenticatedUserEmail } from "@/lib/auth";
import { listBookingsByEmail } from "@/lib/db";
import { MyBookingsClient } from "@/components/MyBookingsClient";

async function MyBookingsGate() {
  await connection();
  const email = await getAuthenticatedUserEmail();
  const bookings = email ? await listBookingsByEmail(email) : [];

  return (
    <MyBookingsClient initialEmail={email} initialBookings={bookings} />
  );
}

export default function MyBookingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fdfbf7] flex items-center justify-center font-serif text-[#084449]">
          Loading My Bookings...
        </div>
      }
    >
      <MyBookingsGate />
    </Suspense>
  );
}
