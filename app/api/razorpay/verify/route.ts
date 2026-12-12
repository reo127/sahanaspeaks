import { NextResponse } from "next/server";
import {
  getBookingById,
  getBookingByOrderId,
  updateBooking,
  updateLead,
} from "@/lib/db";
import { verifyRazorpaySignature } from "@/lib/razorpay";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      bookingId?: string;
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    const orderId = (body.razorpay_order_id ?? "").trim();
    const paymentId = (body.razorpay_payment_id ?? "").trim();
    const signature = (body.razorpay_signature ?? "").trim();

    if (!orderId || !paymentId || !signature) {
      return NextResponse.json(
        { error: "Missing Razorpay payment confirmation parameters." },
        { status: 400 }
      );
    }

    const booking = body.bookingId
      ? await getBookingById(body.bookingId)
      : await getBookingByOrderId(orderId);

    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    if (booking.razorpayOrderId && booking.razorpayOrderId !== orderId) {
      return NextResponse.json(
        { error: "Order ID mismatch." },
        { status: 400 }
      );
    }

    const valid = verifyRazorpaySignature(orderId, paymentId, signature);
    if (!valid) {
      await updateBooking(booking.id, {
        paymentStatus: "failed",
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        paymentFailureReason: "Payment signature verification failed.",
      });
      if (booking.leadId) {
        await updateLead(booking.leadId, { paymentStatus: "failed" });
      }
      return NextResponse.json(
        { error: "Payment verification failed. Please contact support." },
        { status: 400 }
      );
    }

    const updated = await updateBooking(booking.id, {
      paymentStatus: "paid",
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: signature,
      paymentFailureReason: "",
      paidAt: new Date().toISOString(),
    });

    if (booking.leadId) {
      await updateLead(booking.leadId, {
        paymentStatus: "paid",
        status: "enrolled",
      });
    }

    return NextResponse.json({ ok: true, booking: updated });
  } catch (err) {
    console.error("POST /api/razorpay/verify failed:", err);
    return NextResponse.json(
      { error: "Failed to verify Razorpay payment." },
      { status: 500 }
    );
  }
}
