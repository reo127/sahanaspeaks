import { NextResponse } from "next/server";
import {
  USER_COOKIE_NAME,
  createUserSessionToken,
  verifyOtpHash,
} from "@/lib/auth";
import {
  deleteOtpRecord,
  getOtpRecord,
  incrementOtpAttempts,
  listBookingsByEmail,
} from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; code?: string };
    const email = (body.email ?? "").trim().toLowerCase();
    const code = (body.code ?? "").replace(/\s+/g, "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { error: "Please enter the 6-digit verification code." },
        { status: 400 }
      );
    }

    const record = await getOtpRecord(email);
    if (!record) {
      return NextResponse.json(
        { error: "No active verification code found. Please request a new code." },
        { status: 400 }
      );
    }

    if (new Date(record.expiresAt).getTime() < Date.now()) {
      await deleteOtpRecord(email);
      return NextResponse.json(
        { error: "This code has expired. Please request a new code." },
        { status: 400 }
      );
    }

    if (record.attempts >= 5) {
      await deleteOtpRecord(email);
      return NextResponse.json(
        { error: "Too many incorrect attempts. Please request a new code." },
        { status: 429 }
      );
    }

    const valid = verifyOtpHash(email, code, record.codeHash);
    if (!valid) {
      await incrementOtpAttempts(email);
      return NextResponse.json(
        { error: "Incorrect verification code. Please check and try again." },
        { status: 401 }
      );
    }

    await deleteOtpRecord(email);
    const bookings = await listBookingsByEmail(email);
    const token = createUserSessionToken(email);

    const response = NextResponse.json({
      ok: true,
      email,
      bookings,
    });
    response.cookies.set(USER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    return response;
  } catch (err) {
    console.error("POST /api/my-bookings/verify-otp failed:", err);
    return NextResponse.json(
      { error: "Could not verify code. Please try again." },
      { status: 500 }
    );
  }
}
