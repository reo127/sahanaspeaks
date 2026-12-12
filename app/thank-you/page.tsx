import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowLeft,
  CalendarCheck2,
  CheckCircle2,
  CreditCard,
  MessageCircle,
  Sparkles,
  Ticket,
} from "lucide-react";
import { getSiteSettings } from "@/lib/db";

interface ThankYouProps {
  searchParams: Promise<{
    name?: string;
    topic?: string;
    payment?: string;
    orderId?: string;
    paymentId?: string;
  }>;
}

async function ThankYouContent({ searchParams }: ThankYouProps) {
  await connection();
  const params = await searchParams;
  const settings = await getSiteSettings();
  const guestName = params.name?.trim() || "Friend";
  const topic = params.topic?.trim() || "your upcoming online session";
  const isPaid = params.payment === "paid";

  const cleanWa = settings.whatsappNumber.replace(/\D/g, "");
  const waText = encodeURIComponent(
    `Hi Sahana Speaks team! I just booked "${topic}" (Name: ${guestName}${
      params.paymentId ? `, Payment ID: ${params.paymentId}` : ""
    }). Please share the joining details.`
  );
  const waLink = cleanWa ? `https://wa.me/${cleanWa}?text=${waText}` : null;

  return (
    <main className="min-h-screen bg-[#fdfbf7] relative overflow-hidden flex items-center justify-center px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#fcebf0] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#eaf4f4] blur-3xl"
      />

      <div className="relative max-w-2xl w-full rounded-3xl bg-white border border-[#dca11d]/40 gold-ring-subtle p-7 sm:p-11 text-center space-y-6">
        <div className="flex justify-center">
          <img
            src="/logo.png"
            alt="Sahana Speaks"
            className="h-14 w-auto object-contain"
          />
        </div>

        <div className="mx-auto w-16 h-16 rounded-full bg-[#eaf4f4] text-[#084449] flex items-center justify-center border border-[#dca11d]/40">
          <CheckCircle2 className="w-9 h-9 text-[#084449]" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#c60e46]">
            <Sparkles className="w-3.5 h-3.5 text-[#dca11d]" aria-hidden="true" />
            {isPaid ? "Payment Confirmed & Seat Booked" : "Seat Request Confirmed"}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#084449]">
            Thank You, {guestName}!
          </h1>
          <p className="text-base sm:text-lg text-[#4d5e61] leading-relaxed">
            Your booking for{" "}
            <strong className="text-[#084449]">{topic}</strong> is confirmed.
          </p>
        </div>

        {isPaid && (params.paymentId || params.orderId) && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-left text-xs text-emerald-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <CreditCard className="w-4 h-4" />
              Razorpay Receipt Recorded
            </p>
            {params.paymentId && (
              <p>
                Payment ID:{" "}
                <code className="font-mono font-semibold">
                  {params.paymentId}
                </code>
              </p>
            )}
            {params.orderId && (
              <p>
                Order ID:{" "}
                <code className="font-mono">{params.orderId}</code>
              </p>
            )}
          </div>
        )}

        <div className="rounded-2xl bg-[#fdfbf7] border border-[#084449]/12 p-5 text-left space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#084449] flex items-center gap-2">
            <CalendarCheck2 className="w-4 h-4 text-[#c60e46]" aria-hidden="true" />
            What Happens Next
          </p>
          <ol className="space-y-2 text-sm text-[#4d5e61] list-decimal list-inside">
            <li>
              Access your booking receipt, upcoming session details, and Zoom
              link anytime in <strong>My Bookings</strong> using Email OTP.
            </li>
            <li>
              Sahana&apos;s team will also send reminders via WhatsApp and email
              before your session starts.
            </li>
            <li>
              Everything you shared remains 100% private and confidential.
            </li>
          </ol>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/my-bookings"
            className="btn-shimmer w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#c60e46] hover:bg-[#a50a39] text-white font-bold px-6 py-3.5 shadow-md transition-all"
          >
            <Ticket className="w-4 h-4 text-[#f4d27a]" aria-hidden="true" />
            Go to My Bookings
          </Link>
          {waLink && (
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#084449] hover:bg-[#042d31] text-white font-bold px-6 py-3.5 shadow-md transition-all"
            >
              <MessageCircle className="w-4 h-4 text-[#f4d27a]" aria-hidden="true" />
              Message Us on WhatsApp
            </a>
          )}
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#084449]/20 hover:border-[#c60e46] text-[#084449] hover:text-[#c60e46] font-semibold px-6 py-3.5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Website
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function ThankYouPage(props: ThankYouProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fdfbf7] flex items-center justify-center font-serif text-[#084449]">
          Confirming your seat...
        </div>
      }
    >
      <ThankYouContent searchParams={props.searchParams} />
    </Suspense>
  );
}
