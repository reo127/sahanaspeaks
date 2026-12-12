import { NextResponse } from "next/server";
import { getAuthenticatedUserEmail } from "@/lib/auth";
import { listBookingsByEmail } from "@/lib/db";

export async function GET() {
  const email = await getAuthenticatedUserEmail();
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const bookings = await listBookingsByEmail(email);
    return NextResponse.json(
      { email, bookings },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/my-bookings failed:", err);
    return NextResponse.json(
      { error: "Failed to load your bookings" },
      { status: 500 }
    );
  }
}
