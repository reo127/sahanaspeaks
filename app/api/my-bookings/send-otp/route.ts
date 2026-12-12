import crypto from "crypto";
import { NextResponse } from "next/server";
import { hashOtp } from "@/lib/auth";
import { saveOtpRecord } from "@/lib/db";
import { sendOtpEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = (body.email ?? "").trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const code = crypto.randomInt(100000, 999999).toString();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();

    await saveOtpRecord({
      email,
      codeHash: hashOtp(email, code),
      attempts: 0,
      expiresAt,
      createdAt: now.toISOString(),
    });

    const result = await sendOtpEmail(email, code);

    return NextResponse.json({
      ok: true,
      deliveredVia: result.deliveredVia,
      ...(result.deliveredVia === "preview" ? { devOtpPreview: code } : {}),
    });
  } catch (err) {
    console.error("POST /api/my-bookings/send-otp failed:", err);
    return NextResponse.json(
      { error: "Could not send verification code. Please try again." },
      { status: 500 }
    );
  }
}
