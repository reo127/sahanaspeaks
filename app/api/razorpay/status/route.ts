import { NextResponse } from "next/server";
import { getBookingById, updateBooking, updateLead } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      bookingId?: string;
      status?: "failed" | "cancelled";
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      reason?: string;
    };

    const bookingId = (body.bookingId ?? "").trim();
    if (!bookingId) {
      return NextResponse.json({ error: "bookingId is required" }, { status: 400 });
    }
    if (body.status !== "failed" && body.status !== "cancelled") {
      return NextResponse.json({ error: "Invalid payment status" }, { status: 400 });
    }

    const booking = await getBookingById(bookingId);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Never downgrade an already verified paid booking
    if (booking.paymentStatus === "paid") {
      return NextResponse.json({ ok: true, booking });
    }

    const updated = await updateBooking(booking.id, {
      paymentStatus: body.status,
      razorpayOrderId: body.razorpayOrderId ?? booking.razorpayOrderId,
      razorpayPaymentId: body.razorpayPaymentId ?? booking.razorpayPaymentId,
      paymentFailureReason:
        (body.reason ?? "").trim().slice(0, 240) ||
        (body.status === "cancelled"
          ? "Checkout closed before completing payment."
          : "Payment failed during checkout."),
    });

    if (booking.leadId) {
      await updateLead(booking.leadId, { paymentStatus: body.status });
    }

    return NextResponse.json({ ok: true, booking: updated });
  } catch (err) {
    console.error("POST /api/razorpay/status failed:", err);
    return NextResponse.json(
      { error: "Could not update payment status" },
      { status: 500 }
    );
  }
}
