"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Video,
} from "lucide-react";
import { openRazorpayCheckout } from "@/lib/razorpay-checkout";
import type { Booking, EventStatus, PaymentStatus } from "@/lib/types";

interface MyBookingsClientProps {
  initialEmail: string | null;
  initialBookings: Booking[];
}

type BookingFilterTab = "all" | "upcoming" | "completed" | "attention";

const PAYMENT_BADGE: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  paid: {
    label: "Payment Confirmed",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  free: {
    label: "Free Seat Confirmed",
    className: "bg-[#eaf4f4] text-[#084449] border-[#084449]/20",
  },
  pending: {
    label: "Payment Pending",
    className: "bg-[#fef6df] text-[#9a6a07] border-[#dca11d]/35",
  },
  failed: {
    label: "Payment Failed",
    className: "bg-[#fcebf0] text-[#c60e46] border-[#c60e46]/30",
  },
  cancelled: {
    label: "Payment Cancelled",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

const EVENT_BADGE: Record<EventStatus, { label: string; className: string }> = {
  upcoming: {
    label: "Upcoming Session",
    className: "bg-[#084449] text-white",
  },
  completed: {
    label: "Completed Event",
    className: "bg-[#dca11d]/20 text-[#855802] border border-[#dca11d]/40",
  },
};

export function MyBookingsClient({
  initialEmail,
  initialBookings,
}: MyBookingsClientProps) {
  const [loggedInEmail, setLoggedInEmail] = useState<string | null>(initialEmail);
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);

  // OTP Login State
  const [step, setStep] = useState<"email" | "otp">("email");
  const [emailInput, setEmailInput] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [authError, setAuthError] = useState("");
  const [devPreviewCode, setDevPreviewCode] = useState("");

  // Dashboard State
  const [tab, setTab] = useState<BookingFilterTab>("all");
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState("");

  async function refreshBookings() {
    const res = await fetch("/api/my-bookings", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { bookings: Booking[]; email: string };
      setBookings(data.bookings);
      setLoggedInEmail(data.email);
    }
  }

  async function handleSendOtp(e: FormEvent) {
    e.preventDefault();
    setAuthError("");
    setDevPreviewCode("");
    const cleaned = emailInput.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setAuthError("Please enter a valid email address.");
      return;
    }

    setSendingOtp(true);
    try {
      const res = await fetch("/api/my-bookings/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleaned }),
      });
      const data = (await res.json()) as {
        error?: string;
        devOtpPreview?: string;
      };
      if (!res.ok) {
        setAuthError(data.error || "Could not send code.");
        return;
      }
      if (data.devOtpPreview) {
        setDevPreviewCode(data.devOtpPreview);
      }
      setStep("otp");
    } catch {
      setAuthError("Network error while sending OTP.");
    } finally {
      setSendingOtp(false);
    }
  }

  async function handleVerifyOtp(e: FormEvent) {
    e.preventDefault();
    setAuthError("");
    const code = otpInput.replace(/\s+/g, "");
    if (!/^\d{6}$/.test(code)) {
      setAuthError("Please enter the 6-digit verification code.");
      return;
    }

    setVerifyingOtp(true);
    try {
      const res = await fetch("/api/my-bookings/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailInput.trim().toLowerCase(),
          code,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        email?: string;
        bookings?: Booking[];
      };
      if (!res.ok || !data.email) {
        setAuthError(data.error || "Invalid verification code.");
        return;
      }
      setLoggedInEmail(data.email);
      setBookings(data.bookings ?? []);
      setOtpInput("");
      setDevPreviewCode("");
    } catch {
      setAuthError("Network error while verifying OTP.");
    } finally {
      setVerifyingOtp(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/my-bookings/logout", { method: "POST" });
    setLoggedInEmail(null);
    setBookings([]);
    setStep("email");
    setOtpInput("");
    setDevPreviewCode("");
  }

  async function handleRetryPayment(booking: Booking) {
    setActionMsg("");
    setRetryingId(booking.id);
    try {
      const orderRes = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: booking.id }),
      });
      const orderData = (await orderRes.json()) as {
        free?: boolean;
        keyId?: string;
        orderId?: string;
        amount?: number;
        currency?: string;
        bookingId?: string;
        error?: string;
      };

      if (!orderRes.ok) {
        setActionMsg(
          orderData.error || "Unable to open Razorpay checkout right now."
        );
        await refreshBookings();
        setRetryingId(null);
        return;
      }

      if (orderData.free) {
        await refreshBookings();
        setRetryingId(null);
        return;
      }

      if (orderData.keyId && orderData.orderId && orderData.amount) {
        await openRazorpayCheckout({
          keyId: orderData.keyId,
          orderId: orderData.orderId,
          amount: orderData.amount,
          currency: orderData.currency || booking.currencyCode,
          bookingId: booking.id,
          topic: booking.topic,
          prefill: {
            name: booking.name,
            email: booking.email,
            contact: booking.phone,
          },
          onPaid: async () => {
            setActionMsg("Payment confirmed! Your seat is now locked in.");
            await refreshBookings();
            setRetryingId(null);
          },
          onFailed: async (reason) => {
            setActionMsg(`Payment failed: ${reason}`);
            await refreshBookings();
            setRetryingId(null);
          },
          onDismissed: async () => {
            setActionMsg("Checkout closed before completing payment.");
            await refreshBookings();
            setRetryingId(null);
          },
        });
      }
    } catch {
      setActionMsg("Could not initiate payment retry.");
      setRetryingId(null);
    }
  }

  // ---------- OTP LOGIN SCREEN ----------
  if (!loggedInEmail) {
    return (
      <main className="min-h-screen bg-[#fdfbf7] relative overflow-hidden flex flex-col justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#fcebf0] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#eaf4f4] blur-3xl"
        />

        <header className="relative max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2">
            <img
              src="/logo.png"
              alt="Sahana Speaks"
              className="h-12 w-auto object-contain"
            />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-[#084449] bg-white border border-[#084449]/15 hover:border-[#c60e46] hover:text-[#c60e46] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Website
          </Link>
        </header>

        <div className="relative flex-1 flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-md rounded-3xl bg-white border border-[#dca11d]/40 gold-ring-subtle p-7 sm:p-9 space-y-6">
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-[#eaf4f4] text-[#084449] flex items-center justify-center">
                {step === "email" ? (
                  <Mail className="w-6 h-6" />
                ) : (
                  <KeyRound className="w-6 h-6 text-[#c60e46]" />
                )}
              </div>
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#c60e46]">
                Attendee Portal
              </span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#084449]">
                My Bookings &amp; Events
              </h1>
              <p className="text-sm text-[#4d5e61]">
                {step === "email"
                  ? "Enter the email address you used when booking to receive a 6-digit login OTP."
                  : `Enter the 6-digit verification code sent to ${emailInput}`}
              </p>
            </div>

            {step === "email" ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label
                    htmlFor="otp-email"
                    className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1.5"
                  >
                    Your Email Address
                  </label>
                  <input
                    id="otp-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[48px] rounded-xl border border-[#084449]/20 px-3.5 py-2.5 text-base focus:border-[#c60e46] focus:outline-none"
                  />
                </div>

                {authError && (
                  <p
                    role="alert"
                    className="rounded-xl bg-[#fcebf0] border border-[#c60e46]/30 px-3.5 py-2.5 text-sm font-medium text-[#a50a39]"
                  >
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={sendingOtp}
                  className="btn-shimmer w-full min-h-[48px] rounded-full bg-gradient-to-r from-[#c60e46] to-[#084449] text-white font-bold py-3 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {sendingOtp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending Code...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-[#f4d27a]" />
                      Send Email OTP
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                {devPreviewCode && (
                  <div className="rounded-2xl bg-[#fef6df] border border-[#dca11d]/50 p-3.5 text-xs text-[#084449] space-y-1">
                    <p className="font-bold">
                      Email SMTP not configured yet — Local OTP Preview:
                    </p>
                    <p className="font-mono text-lg font-extrabold tracking-[0.25em] text-[#c60e46]">
                      {devPreviewCode}
                    </p>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="otp-code"
                    className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1.5"
                  >
                    6-Digit OTP Code
                  </label>
                  <input
                    id="otp-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    value={otpInput}
                    onChange={(e) =>
                      setOtpInput(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="123456"
                    className="w-full min-h-[52px] rounded-xl border border-[#084449]/25 px-4 py-2.5 text-center font-mono text-2xl tracking-[0.35em] font-bold text-[#084449] focus:border-[#c60e46] focus:outline-none"
                  />
                </div>

                {authError && (
                  <p
                    role="alert"
                    className="rounded-xl bg-[#fcebf0] border border-[#c60e46]/30 px-3.5 py-2.5 text-sm font-medium text-[#a50a39]"
                  >
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={verifyingOtp}
                  className="btn-shimmer w-full min-h-[48px] rounded-full bg-[#084449] hover:bg-[#c60e46] text-white font-bold py-3 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {verifyingOtp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Verify & View My Bookings"
                  )}
                </button>

                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("email");
                      setAuthError("");
                      setOtpInput("");
                    }}
                    className="font-semibold text-[#4d5e61] hover:text-[#084449] cursor-pointer"
                  >
                    Change Email
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleSendOtp(e as unknown as FormEvent)}
                    disabled={sendingOtp}
                    className="font-bold text-[#c60e46] hover:underline cursor-pointer"
                  >
                    Resend Code
                  </button>
                </div>
              </form>
            )}

            <div className="pt-2 border-t border-[#084449]/10 flex items-center justify-center gap-2 text-xs text-[#4d5e61]">
              <ShieldCheck className="w-4 h-4 text-[#084449]" />
              <span>Passwordless, encrypted email verification</span>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // ---------- AUTHENTICATED MY BOOKINGS DASHBOARD ----------
  const upcomingCount = bookings.filter(
    (b) =>
      b.eventStatus === "upcoming" &&
      (b.paymentStatus === "paid" || b.paymentStatus === "free")
  ).length;
  const completedCount = bookings.filter(
    (b) => b.eventStatus === "completed"
  ).length;
  const attentionCount = bookings.filter(
    (b) =>
      b.paymentStatus === "pending" ||
      b.paymentStatus === "failed" ||
      b.paymentStatus === "cancelled"
  ).length;

  const filteredBookings = bookings.filter((b) => {
    if (tab === "upcoming") return b.eventStatus === "upcoming";
    if (tab === "completed") return b.eventStatus === "completed";
    if (tab === "attention") {
      return (
        b.paymentStatus === "pending" ||
        b.paymentStatus === "failed" ||
        b.paymentStatus === "cancelled"
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#fdfbf7] text-[#172527]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#084449]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Sahana Speaks"
              className="h-10 sm:h-12 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="hidden sm:inline-block text-xs font-semibold text-[#4d5e61]">
              Signed in as{" "}
              <strong className="text-[#084449]">{loggedInEmail}</strong>
            </span>
            <Link
              href="/#sessions"
              className="px-4 py-2 rounded-full text-xs font-bold bg-[#eaf4f4] text-[#084449] hover:bg-[#d8ecec] transition-colors"
            >
              Book Session
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-[#fcebf0] text-[#c60e46] hover:bg-[#f7d8e2] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#c60e46]">
              Your Personal Sanctuary
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#084449] mt-0.5">
              My Bookings &amp; Completed Events
            </h1>
          </div>
          <button
            type="button"
            onClick={refreshBookings}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-4 py-2 rounded-full bg-white border border-[#084449]/15 text-xs font-bold text-[#084449] hover:border-[#c60e46] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-[#084449]/10 p-4 sm:p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4d5e61]">
              Total Bookings
            </p>
            <p className="font-serif text-3xl font-bold text-[#084449] mt-1">
              {bookings.length}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#084449]/10 p-4 sm:p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4d5e61]">
              Upcoming Confirmed
            </p>
            <p className="font-serif text-3xl font-bold text-[#084449] mt-1">
              {upcomingCount}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#084449]/10 p-4 sm:p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4d5e61]">
              Completed Events
            </p>
            <p className="font-serif text-3xl font-bold text-[#b87e09] mt-1">
              {completedCount}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#084449]/10 p-4 sm:p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4d5e61]">
              Needs Payment
            </p>
            <p className="font-serif text-3xl font-bold text-[#c60e46] mt-1">
              {attentionCount}
            </p>
          </div>
        </div>

        {actionMsg && (
          <div
            role="status"
            className="rounded-2xl bg-[#eaf4f4] border border-[#084449]/20 px-4 py-3 text-sm font-semibold text-[#084449]"
          >
            {actionMsg}
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: `All (${bookings.length})` },
              {
                id: "upcoming",
                label: `Upcoming (${
                  bookings.filter((b) => b.eventStatus === "upcoming").length
                })`,
              },
              { id: "completed", label: `Completed (${completedCount})` },
              {
                id: "attention",
                label: `Pending / Failed (${attentionCount})`,
              },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                tab === t.id
                  ? "bg-[#084449] text-white"
                  : "bg-white border border-[#084449]/15 text-[#4d5e61] hover:border-[#c60e46]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        {filteredBookings.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#084449]/12 p-10 text-center space-y-4">
            <p className="font-serif text-xl font-bold text-[#084449]">
              No bookings found under this view
            </p>
            <p className="text-sm text-[#4d5e61] max-w-md mx-auto">
              Book any live session with Sahana using{" "}
              <strong>{loggedInEmail}</strong> and your seat, receipt, and
              joining link will appear right here.
            </p>
            <Link
              href="/#sessions"
              className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#c60e46] text-white font-bold text-sm px-6 py-3"
            >
              Explore Online Sessions
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((b) => {
              const payBadge = PAYMENT_BADGE[b.paymentStatus];
              const evtBadge = EVENT_BADGE[b.eventStatus];
              const isConfirmed =
                b.paymentStatus === "paid" || b.paymentStatus === "free";
              const canRetry =
                b.paymentStatus === "pending" ||
                b.paymentStatus === "failed" ||
                b.paymentStatus === "cancelled";

              return (
                <article
                  key={b.id}
                  className="rounded-3xl bg-white border border-[#084449]/12 p-6 sm:p-7 shadow-xs hover:border-[#dca11d]/50 transition-colors space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-bold ${evtBadge.className}`}
                        >
                          {evtBadge.label}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-bold border ${payBadge.className}`}
                        >
                          {payBadge.label}
                        </span>
                      </div>

                      <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#084449]">
                        {b.topic}
                      </h2>

                      <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs sm:text-sm text-[#4d5e61]">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-[#dca11d]" />
                          {b.sessionDate}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-[#c60e46]" />
                          {b.duration}
                        </span>
                        {b.preferredTime && <span>Slot: {b.preferredTime}</span>}
                      </div>
                    </div>

                    <div className="text-left lg:text-right shrink-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#4d5e61]">
                        {b.paymentStatus === "paid" ? "Amount Paid" : "Session Fee"}
                      </p>
                      <p className="font-serif text-2xl font-extrabold text-[#084449]">
                        {b.amount === 0
                          ? "FREE"
                          : `${b.currencySymbol}${b.amount}`}
                      </p>
                      <p className="text-[11px] text-[#4d5e61] mt-0.5">
                        Booked {new Date(b.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Payment Receipt / Failure Reason */}
                  {(b.razorpayPaymentId || b.razorpayOrderId || b.paymentFailureReason) && (
                    <div className="rounded-2xl bg-[#fdfbf7] border border-[#084449]/10 px-4 py-3 text-xs text-[#4d5e61] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-x-5 gap-y-1">
                        {b.razorpayPaymentId && (
                          <span>
                            Payment ID:{" "}
                            <code className="font-mono font-semibold text-[#084449]">
                              {b.razorpayPaymentId}
                            </code>
                          </span>
                        )}
                        {b.razorpayOrderId && (
                          <span>
                            Order ID:{" "}
                            <code className="font-mono text-[#084449]">
                              {b.razorpayOrderId}
                            </code>
                          </span>
                        )}
                      </div>
                      {b.paymentFailureReason && b.paymentStatus !== "paid" && (
                        <span className="inline-flex items-center gap-1 text-[#c60e46] font-semibold">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {b.paymentFailureReason}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Actions Row */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#084449]/10">
                    <div className="flex flex-wrap items-center gap-3">
                      {isConfirmed && b.eventStatus === "upcoming" && b.meetingLink && (
                        <a
                          href={b.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#084449] hover:bg-[#c60e46] text-white text-xs sm:text-sm font-bold px-5 py-2.5 transition-colors"
                        >
                          <Video className="w-4 h-4 text-[#f4d27a]" />
                          Join Online Session
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}

                      {isConfirmed &&
                        b.eventStatus === "upcoming" &&
                        !b.meetingLink && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#084449]">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Seat confirmed — joining link will be shared via
                            WhatsApp/email before start time.
                          </span>
                        )}

                      {b.eventStatus === "completed" && (
                        <Link
                          href="/#reviews"
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#fef6df] border border-[#dca11d]/40 text-[#855802] hover:bg-[#dca11d] hover:text-white text-xs sm:text-sm font-bold px-5 py-2.5 transition-colors"
                        >
                          <Star className="w-4 h-4" />
                          Leave a Review for This Session
                        </Link>
                      )}
                    </div>

                    {canRetry && (
                      <button
                        type="button"
                        disabled={retryingId === b.id}
                        onClick={() => handleRetryPayment(b)}
                        className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#c60e46] hover:bg-[#a50a39] text-white text-xs sm:text-sm font-bold px-5 py-2.5 transition-colors cursor-pointer"
                      >
                        {retryingId === b.id ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Opening Razorpay...
                          </>
                        ) : (
                          <>
                            <CreditCard className="w-4 h-4" />
                            Pay Now with Razorpay
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
