import { NextResponse } from "next/server";
import {
  createBooking,
  getBookingById,
  getSiteSettings,
  listAllSessions,
  updateBooking,
  updateLead,
} from "@/lib/db";
import {
  createRazorpayClient,
  getRazorpayKeyId,
  isRazorpayConfigured,
  mapCurrencySymbolToIso,
} from "@/lib/razorpay";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const bookingId =
      typeof body.bookingId === "string" ? body.bookingId.trim() : "";

    const [sessions, settings] = await Promise.all([
      listAllSessions(),
      getSiteSettings(),
    ]);
    const currencyCode = mapCurrencySymbolToIso(settings.currencySymbol);

    // Retry payment for an existing booking
    let existingBooking = bookingId ? await getBookingById(bookingId) : null;

    if (existingBooking && existingBooking.paymentStatus === "paid") {
      return NextResponse.json(
        { error: "This booking is already paid." },
        { status: 400 }
      );
    }

    const sessionId =
      existingBooking?.sessionId ??
      (typeof body.sessionId === "string" ? body.sessionId.trim() : null);
    const matchedSession = sessionId
      ? sessions.find((s) => s.id === sessionId)
      : undefined;

    const amount = matchedSession
      ? matchedSession.price
      : existingBooking
      ? existingBooking.amount
      : settings.discoveryCallPrice;

    const topic =
      matchedSession?.title ||
      existingBooking?.topic ||
      (typeof body.topic === "string" && body.topic.trim()) ||
      "Clarity & Discovery Call";

    const name =
      existingBooking?.name ||
      (typeof body.name === "string" ? body.name.trim() : "");
    const email =
      existingBooking?.email ||
      (typeof body.email === "string" ? body.email.trim().toLowerCase() : "");
    const phone =
      existingBooking?.phone ||
      (typeof body.phone === "string" ? body.phone.trim() : "");
    const leadId =
      existingBooking?.leadId ??
      (typeof body.leadId === "string" ? body.leadId.trim() : null);
    const preferredTime =
      existingBooking?.preferredTime ||
      (typeof body.preferredTime === "string" ? body.preferredTime.trim() : "");

    if (!name || !email || !phone) {
      return NextResponse.json(
        { error: "Name, email, and phone are required to create a booking." },
        { status: 400 }
      );
    }

    // Free booking flow
    if (amount <= 0) {
      const booking = existingBooking
        ? await updateBooking(existingBooking.id, {
            paymentStatus: "free",
            amount: 0,
            paymentFailureReason: "",
          })
        : await createBooking({
            leadId,
            name,
            email,
            phone,
            sessionId: matchedSession?.id ?? null,
            topic,
            sessionDate: matchedSession?.nextDate || "Scheduled with Team",
            duration: matchedSession?.duration || "15 Mins",
            preferredTime,
            amount: 0,
            currencyCode,
            currencySymbol: settings.currencySymbol,
            paymentStatus: "free",
            eventStatus: "upcoming",
            meetingLink: matchedSession?.meetingLink || "",
            paidAt: null,
          });

      if (leadId && booking) {
        await updateLead(leadId, {
          paymentStatus: "free",
          bookingId: booking.id,
        });
      }

      return NextResponse.json({ free: true, booking });
    }

    // Paid booking flow: ensure booking exists first in "pending" state
    if (!existingBooking) {
      existingBooking = await createBooking({
        leadId,
        name,
        email,
        phone,
        sessionId: matchedSession?.id ?? null,
        topic,
        sessionDate: matchedSession?.nextDate || "Upcoming Batch",
        duration: matchedSession?.duration || "90 Mins Live",
        preferredTime,
        amount,
        currencyCode,
        currencySymbol: settings.currencySymbol,
        paymentStatus: "pending",
        eventStatus: "upcoming",
        meetingLink: matchedSession?.meetingLink || "",
        paidAt: null,
      });
    } else {
      existingBooking =
        (await updateBooking(existingBooking.id, {
          amount,
          currencyCode,
          currencySymbol: settings.currencySymbol,
          paymentStatus: "pending",
          paymentFailureReason: "",
        })) ?? existingBooking;
    }

    if (leadId) {
      await updateLead(leadId, {
        paymentStatus: "pending",
        bookingId: existingBooking.id,
      });
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        {
          code: "RAZORPAY_NOT_CONFIGURED",
          bookingId: existingBooking.id,
          error:
            "Razorpay keys are not configured in .env.local yet. Your inquiry has been saved and our team can confirm your slot.",
        },
        { status: 503 }
      );
    }

    const rzp = createRazorpayClient();
    const order = await rzp.orders.create({
      amount: Math.round(amount * 100),
      currency: currencyCode,
      receipt: existingBooking.id.slice(0, 40),
      notes: {
        bookingId: existingBooking.id,
        email,
        topic,
      },
    });

    await updateBooking(existingBooking.id, {
      razorpayOrderId: order.id,
    });

    return NextResponse.json({
      free: false,
      keyId: getRazorpayKeyId(),
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      bookingId: existingBooking.id,
    });
  } catch (err) {
    console.error("POST /api/razorpay/order failed:", err);
    return NextResponse.json(
      { error: "Unable to initialize Razorpay payment. Please try again." },
      { status: 500 }
    );
  }
}
