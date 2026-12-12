import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getBookingById, updateBooking, updateLead } from "@/lib/db";
import type { EventStatus, PaymentStatus } from "@/lib/types";

const VALID_EVENT_STATUSES: EventStatus[] = ["upcoming", "completed"];
const VALID_PAYMENT_STATUSES: PaymentStatus[] = [
  "free",
  "pending",
  "paid",
  "failed",
  "cancelled",
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await getBookingById(id);
    if (!existing) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const body = (await request.json()) as {
      eventStatus?: string;
      paymentStatus?: string;
      meetingLink?: string;
      sessionDate?: string;
    };

    const patch: Record<string, unknown> = {};

    if (body.eventStatus !== undefined) {
      if (!VALID_EVENT_STATUSES.includes(body.eventStatus as EventStatus)) {
        return NextResponse.json({ error: "Invalid eventStatus" }, { status: 400 });
      }
      patch.eventStatus = body.eventStatus;
    }

    if (body.paymentStatus !== undefined) {
      if (!VALID_PAYMENT_STATUSES.includes(body.paymentStatus as PaymentStatus)) {
        return NextResponse.json(
          { error: "Invalid paymentStatus" },
          { status: 400 }
        );
      }
      patch.paymentStatus = body.paymentStatus;
      if (body.paymentStatus === "paid" && !existing.paidAt) {
        patch.paidAt = new Date().toISOString();
      }
    }

    if (typeof body.meetingLink === "string") {
      patch.meetingLink = body.meetingLink.trim().slice(0, 300);
    }

    if (typeof body.sessionDate === "string" && body.sessionDate.trim()) {
      patch.sessionDate = body.sessionDate.trim().slice(0, 120);
    }

    const updated = await updateBooking(id, patch);

    if (existing.leadId && typeof patch.paymentStatus === "string") {
      await updateLead(existing.leadId, {
        paymentStatus: patch.paymentStatus as PaymentStatus,
      });
    }

    return NextResponse.json({ booking: updated });
  } catch (err) {
    console.error("PATCH /api/bookings/[id] failed:", err);
    return NextResponse.json(
      { error: "Failed to update booking" },
      { status: 500 }
    );
  }
}
