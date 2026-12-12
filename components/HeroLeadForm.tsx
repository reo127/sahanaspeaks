"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  Sparkles,
} from "lucide-react";
import { openRazorpayCheckout } from "@/lib/razorpay-checkout";
import type { SessionTopic } from "@/lib/types";

interface HeroLeadFormProps {
  sessions: SessionTopic[];
  currencySymbol: string;
  discoveryCallPrice: number;
  selectedSessionId: string;
  onSelectSessionId?: (id: string) => void;
  submitLabel?: string;
  compact?: boolean;
}

const TIME_SLOTS = [
  "Morning (9 AM – 12 PM)",
  "Afternoon (12 PM – 5 PM)",
  "Evening (6 PM – 9 PM)",
  "Weekend Batch",
];

export function HeroLeadForm({
  sessions,
  currencySymbol,
  discoveryCallPrice,
  selectedSessionId,
  onSelectSessionId,
  submitLabel = "Reserve My Session Seat",
  compact = false,
}: HeroLeadFormProps) {
  const router = useRouter();
  const baseId = useId();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[2]);
  const [challenge, setChallenge] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [retryBookingId, setRetryBookingId] = useState<string | null>(null);

  const selectedSession = sessions.find((s) => s.id === selectedSessionId);
  const selectedTopicLabel = selectedSession
    ? selectedSession.title
    : "Clarity & Discovery Call";
  const activePrice = selectedSession
    ? selectedSession.price
    : discoveryCallPrice;

  const fieldErrors = {
    name:
      touched.name && name.trim().length < 2
        ? "Please enter your full name."
        : "",
    phone:
      touched.phone && phone.replace(/\D/g, "").length < 7
        ? "Please enter a valid WhatsApp or phone number."
        : "",
    email:
      touched.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ? "Please enter a valid email address."
        : "",
  };

  async function launchRazorpayOrder(orderPayload: Record<string, unknown>) {
    const orderRes = await fetch("/api/razorpay/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderPayload),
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
      if (orderData.bookingId) {
        setRetryBookingId(orderData.bookingId);
      }
      setServerError(
        orderData.error ||
          "Could not start online checkout. Your inquiry was saved."
      );
      setSubmitting(false);
      return;
    }

    if (orderData.free) {
      const qs = new URLSearchParams({
        name: name.trim(),
        topic: selectedTopicLabel,
        payment: "free",
      });
      router.push(`/thank-you?${qs.toString()}`);
      return;
    }

    if (!orderData.keyId || !orderData.orderId || !orderData.amount || !orderData.bookingId) {
      setServerError("Invalid Razorpay order response.");
      setSubmitting(false);
      return;
    }

    setRetryBookingId(orderData.bookingId);

    await openRazorpayCheckout({
      keyId: orderData.keyId,
      orderId: orderData.orderId,
      amount: orderData.amount,
      currency: orderData.currency || "INR",
      bookingId: orderData.bookingId,
      topic: selectedTopicLabel,
      prefill: {
        name: name.trim(),
        email: email.trim(),
        contact: phone.trim(),
      },
      onPaid: (_bookingId, orderId, paymentId) => {
        const qs = new URLSearchParams({
          name: name.trim(),
          topic: selectedTopicLabel,
          payment: "paid",
          orderId,
          paymentId,
        });
        router.push(`/thank-you?${qs.toString()}`);
      },
      onFailed: (reason) => {
        setServerError(
          `Payment failed: ${reason}. You can retry payment below or later from My Bookings.`
        );
        setSubmitting(false);
      },
      onDismissed: () => {
        setServerError(
          "Payment was cancelled before completion. Your details are saved — click Retry Payment anytime."
        );
        setSubmitting(false);
      },
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError("");
    setTouched({ name: true, phone: true, email: true });

    if (
      name.trim().length < 2 ||
      phone.replace(/\D/g, "").length < 7 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return;
    }

    setSubmitting(true);

    // If user is retrying an already created booking, reuse it
    if (retryBookingId) {
      try {
        await launchRazorpayOrder({ bookingId: retryBookingId });
      } catch {
        setServerError("Network error while retrying payment.");
        setSubmitting(false);
      }
      return;
    }

    const params =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null;
    const utmSource = params?.get("utm_source") || "";
    const utmMedium = params?.get("utm_medium") || "";
    const utmCampaign = params?.get("utm_campaign") || "";

    try {
      const leadRes = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          topic: selectedTopicLabel,
          sessionId: selectedSession ? selectedSession.id : null,
          preferredTime,
          challenge: challenge.trim(),
          utmSource,
          utmMedium,
          utmCampaign,
          _gotcha: honeypot,
        }),
      });

      const leadData = (await leadRes.json()) as {
        lead?: { id: string };
        error?: string;
      };
      if (!leadRes.ok || !leadData.lead) {
        setServerError(
          leadData.error || "Something went wrong. Please try again."
        );
        setSubmitting(false);
        return;
      }

      await launchRazorpayOrder({
        leadId: leadData.lead.id,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        topic: selectedTopicLabel,
        sessionId: selectedSession ? selectedSession.id : null,
        preferredTime,
      });
    } catch {
      setServerError("Network error. Please check your connection and try again.");
      setSubmitting(false);
    }
  }

  const buttonText = retryBookingId
    ? `Retry Payment (${currencySymbol}${activePrice})`
    : activePrice > 0
    ? `Pay ${currencySymbol}${activePrice} & Confirm Seat`
    : submitLabel;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <input
        type="text"
        name="_gotcha"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        aria-hidden="true"
        autoComplete="off"
        className="hidden"
      />

      {/* Topic Selector */}
      <div>
        <label
          htmlFor={`${baseId}-topic`}
          className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1.5"
        >
          Choose Your Session Topic
        </label>
        <select
          id={`${baseId}-topic`}
          name="topic"
          value={selectedSessionId}
          onChange={(e) => {
            setRetryBookingId(null);
            onSelectSessionId?.(e.target.value);
          }}
          className="w-full min-h-[48px] rounded-xl border border-[#084449]/20 bg-[#fdfbf7] px-3.5 py-2.5 text-sm sm:text-base font-medium text-[#172527] shadow-xs transition-colors focus:border-[#c60e46] focus:bg-white focus:outline-none"
        >
          <option value="discovery">
            15-Min Intro Clarity Call (
            {discoveryCallPrice === 0
              ? "Free"
              : `${currencySymbol}${discoveryCallPrice}`}
            )
          </option>
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title} —{" "}
              {s.price === 0 ? "Free" : `${currencySymbol}${s.price}`} (
              {s.duration})
            </option>
          ))}
        </select>
      </div>

      {/* Full Name */}
      <div>
        <label
          htmlFor={`${baseId}-name`}
          className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1.5"
        >
          Full Name <span className="text-[#c60e46]">*</span>
        </label>
        <input
          id={`${baseId}-name`}
          name="name"
          type="text"
          required
          autoComplete="name"
          enterKeyHint="next"
          placeholder="e.g., Ananya Sharma"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (serverError) setServerError("");
          }}
          onBlur={() => setTouched((t) => ({ ...t, name: true }))}
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={fieldErrors.name ? `${baseId}-name-err` : undefined}
          className="w-full min-h-[48px] rounded-xl border border-[#084449]/20 bg-white px-3.5 py-2.5 text-base text-[#172527] placeholder:text-[#4d5e61]/60 transition-colors focus:border-[#c60e46] focus:outline-none"
        />
        {fieldErrors.name && (
          <p
            id={`${baseId}-name-err`}
            className="mt-1 text-xs font-medium text-[#c60e46]"
          >
            {fieldErrors.name}
          </p>
        )}
      </div>

      {/* Phone & Email Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label
            htmlFor={`${baseId}-phone`}
            className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1.5"
          >
            WhatsApp / Phone <span className="text-[#c60e46]">*</span>
          </label>
          <input
            id={`${baseId}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            enterKeyHint="next"
            placeholder="+91 98XXX XXXXX"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (serverError) setServerError("");
            }}
            onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={
              fieldErrors.phone ? `${baseId}-phone-err` : undefined
            }
            className="w-full min-h-[48px] rounded-xl border border-[#084449]/20 bg-white px-3.5 py-2.5 text-base text-[#172527] placeholder:text-[#4d5e61]/60 transition-colors focus:border-[#c60e46] focus:outline-none"
          />
          {fieldErrors.phone && (
            <p
              id={`${baseId}-phone-err`}
              className="mt-1 text-xs font-medium text-[#c60e46]"
            >
              {fieldErrors.phone}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${baseId}-email`}
            className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1.5"
          >
            Email Address <span className="text-[#c60e46]">*</span>
          </label>
          <input
            id={`${baseId}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (serverError) setServerError("");
            }}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? `${baseId}-email-err` : undefined
            }
            className="w-full min-h-[48px] rounded-xl border border-[#084449]/20 bg-white px-3.5 py-2.5 text-base text-[#172527] placeholder:text-[#4d5e61]/60 transition-colors focus:border-[#c60e46] focus:outline-none"
          />
          {fieldErrors.email && (
            <p
              id={`${baseId}-email-err`}
              className="mt-1 text-xs font-medium text-[#c60e46]"
            >
              {fieldErrors.email}
            </p>
          )}
        </div>
      </div>

      {/* Preferred Time + Optional Goal */}
      {!compact && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor={`${baseId}-time`}
              className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1.5"
            >
              Preferred Slot
            </label>
            <select
              id={`${baseId}-time`}
              name="preferredTime"
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              className="w-full min-h-[48px] rounded-xl border border-[#084449]/20 bg-white px-3.5 py-2.5 text-sm text-[#172527] focus:border-[#c60e46] focus:outline-none"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={`${baseId}-challenge`}
              className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1.5"
            >
              What&apos;s On Your Mind?{" "}
              <span className="font-normal text-[#4d5e61]">(Optional)</span>
            </label>
            <input
              id={`${baseId}-challenge`}
              name="challenge"
              type="text"
              enterKeyHint="done"
              placeholder="e.g., Overthinking, work stress..."
              value={challenge}
              onChange={(e) => setChallenge(e.target.value)}
              className="w-full min-h-[48px] rounded-xl border border-[#084449]/20 bg-white px-3.5 py-2.5 text-base text-[#172527] placeholder:text-[#4d5e61]/60 focus:border-[#c60e46] focus:outline-none"
            />
          </div>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="rounded-xl bg-[#fcebf0] border border-[#c60e46]/30 px-3.5 py-3 text-sm font-medium text-[#a50a39] space-y-1.5"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
          {retryBookingId && (
            <div className="pl-6">
              <Link
                href="/my-bookings"
                className="text-xs font-bold text-[#084449] underline hover:text-[#c60e46]"
              >
                Or check your booking status in My Bookings &rarr;
              </Link>
            </div>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-shimmer group w-full min-h-[52px] rounded-full bg-gradient-to-r from-[#c60e46] via-[#b80d40] to-[#084449] px-6 py-3.5 text-base font-bold text-white shadow-[0_14px_30px_-10px_rgba(198,14,70,0.65)] hover:shadow-[0_18px_36px_-10px_rgba(8,68,73,0.55)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            {activePrice > 0
              ? "Opening Razorpay Checkout..."
              : "Saving Your Spot..."}
          </>
        ) : (
          <>
            {activePrice > 0 ? (
              <CreditCard className="w-4 h-4 text-[#f4d27a]" aria-hidden="true" />
            ) : (
              <Sparkles className="w-4 h-4 text-[#f4d27a]" aria-hidden="true" />
            )}
            <span>{buttonText}</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </>
        )}
      </button>

      {/* Reassurance micro-copy */}
      <div className="pt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-[#4d5e61]">
        <span className="inline-flex items-center gap-1">
          <Lock className="w-3.5 h-3.5 text-[#084449]" aria-hidden="true" />
          {activePrice > 0 ? "Secured by Razorpay" : "100% Confidential"}
        </span>
        <span className="inline-flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#084449]" aria-hidden="true" />
          Track in My Bookings
        </span>
        <span className="inline-flex items-center gap-1">
          <CalendarClock className="w-3.5 h-3.5 text-[#dca11d]" aria-hidden="true" />
          Limited Batch Seats
        </span>
      </div>
    </form>
  );
}
