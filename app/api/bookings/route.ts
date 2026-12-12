import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { listBookings } from "@/lib/db";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const bookings = await listBookings();
    return NextResponse.json(
      { bookings },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/bookings failed:", err);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}
