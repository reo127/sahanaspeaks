"use client";

import { HeartHandshake, ShieldCheck, Sparkles, Star, Users, Video } from "lucide-react";
import type { Review, SessionTopic, SiteSettings } from "@/lib/types";
import { HeroLeadForm } from "./HeroLeadForm";

interface HeroSectionProps {
  sessions: SessionTopic[];
  reviews: Review[];
  settings: SiteSettings;
  selectedSessionId: string;
  onSelectSessionId: (id: string) => void;
  formContainerRef?: React.RefObject<HTMLDivElement | null>;
}

export function HeroSection({
  sessions,
  reviews,
  settings,
  selectedSessionId,
  onSelectSessionId,
  formContainerRef,
}: HeroSectionProps) {
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : "4.9";

  const selectedSession = sessions.find((s) => s.id === selectedSessionId);
  const activePrice = selectedSession
    ? selectedSession.price
    : settings.discoveryCallPrice;
  const activeOriginalPrice = selectedSession?.originalPrice ?? null;

  return (
    <section
      id="top"
      className="relative overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-24"
    >
      {/* Watercolor ambient washes matching Sahana's brand artwork */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full bg-[#fcebf0] blur-3xl opacity-85"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 -right-28 h-[460px] w-[460px] rounded-full bg-[#147a80]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#dca11d]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Authority Hook + Brand Story + Portrait */}
          <div className="lg:col-span-6 space-y-6 pt-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#dca11d]/40 bg-[#fef6df]/90 px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#084449] shadow-xs">
              <Sparkles className="w-4 h-4 text-[#dca11d]" aria-hidden="true" />
              <span>{settings.heroOfferBadge}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.13] tracking-tight text-[#084449]">
              Release Chronic Stress.{" "}
              <span className="text-[#c60e46] italic font-semibold">
                Reclaim Calm, Clarity
              </span>{" "}
              &amp; Joyful Direction.
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#4d5e61] max-w-xl">
              Practical, heart-centered live online sessions by{" "}
              <strong className="font-semibold text-[#084449]">Sahana</strong>{" "}
              for anyone feeling mentally drained, trapped in overthinking, or
              ready to heal emotional patterns and move forward with peace.
            </p>

            {/* Trust Stats Strip */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-1">
              <div className="rounded-2xl bg-white/85 backdrop-blur-sm border border-[#084449]/10 p-3 sm:p-4 shadow-xs hover:-translate-y-0.5 hover:border-[#dca11d]/50 transition-all duration-200">
                <div className="flex items-center gap-1 text-[#dca11d]">
                  <Star className="w-4 h-4 fill-[#dca11d]" aria-hidden="true" />
                  <span className="text-lg sm:text-xl font-extrabold text-[#084449]">
                    {avgRating}/5
                  </span>
                </div>
                <p className="text-xs text-[#4d5e61] mt-0.5 font-medium">
                  {reviews.length}+ Verified Reviews
                </p>
              </div>

              <div className="rounded-2xl bg-white/85 backdrop-blur-sm border border-[#084449]/10 p-3 sm:p-4 shadow-xs hover:-translate-y-0.5 hover:border-[#dca11d]/50 transition-all duration-200">
                <div className="flex items-center gap-1.5 text-[#c60e46]">
                  <Users className="w-4 h-4" aria-hidden="true" />
                  <span className="text-lg sm:text-xl font-extrabold text-[#084449]">
                    2,400+
                  </span>
                </div>
                <p className="text-xs text-[#4d5e61] mt-0.5 font-medium">
                  Lives Guided Online
                </p>
              </div>

              <div className="rounded-2xl bg-white/85 backdrop-blur-sm border border-[#084449]/10 p-3 sm:p-4 shadow-xs hover:-translate-y-0.5 hover:border-[#dca11d]/50 transition-all duration-200">
                <div className="flex items-center gap-1.5 text-[#084449]">
                  <Video className="w-4 h-4" aria-hidden="true" />
                  <span className="text-lg sm:text-xl font-extrabold text-[#084449]">
                    100%
                  </span>
                </div>
                <p className="text-xs text-[#4d5e61] mt-0.5 font-medium">
                  Safe &amp; Confidential
                </p>
              </div>
            </div>

            {/* Sahana Branded Visual Card */}
            <div className="relative group rounded-3xl overflow-hidden border-2 border-[#dca11d]/35 bg-white shadow-[0_24px_50px_-20px_rgba(8,68,73,0.22)]">
              <div className="grid grid-cols-1 sm:grid-cols-12 items-center">
                <div className="sm:col-span-5 relative h-60 sm:h-full min-h-[220px] overflow-hidden bg-[#fcebf0]">
                  <img
                    src="/Sahana Speaks_ Heal, Grow, Transform.png"
                    alt="Sahana — Life Transformation and Stress Management Coach"
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="sm:col-span-7 p-5 sm:p-6 space-y-3 bg-gradient-to-br from-white via-[#fdfbf7] to-[#eaf4f4]/60">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#c60e46]">
                    <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                    Your Host &amp; Guide
                  </div>
                  <h2 className="font-serif text-xl font-bold text-[#084449]">
                    &ldquo;You don&apos;t have to carry everything alone.&rdquo;
                  </h2>
                  <p className="text-sm text-[#4d5e61] leading-relaxed">
                    Whether you&apos;re battling sleepless stress, unspoken
                    emotional exhaustion, or career confusion — every session
                    gives you simple, science-backed &amp; soulful tools you can
                    apply the same evening.
                  </p>
                  <div className="flex items-center gap-2 pt-1 text-xs font-semibold text-[#084449]">
                    <ShieldCheck className="w-4 h-4 text-[#dca11d]" aria-hidden="true" />
                    <span>Live Interactive Zoom • English &amp; Hindi Friendly</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: High-Converting Lead Form Card */}
          <div
            ref={formContainerRef}
            id="book-form"
            className="lg:col-span-6 lg:sticky lg:top-28"
          >
            <div className="relative rounded-3xl bg-white p-6 sm:p-8 gold-ring-subtle border border-[#dca11d]/30">
              {/* Top corner accent */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-5 border-b border-[#084449]/10">
                <div>
                  <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#c60e46]">
                    Step 1 of 2 • Instant Seat Request
                  </span>
                  <h2 className="font-serif text-2xl sm:text-[1.65rem] font-bold text-[#084449] mt-0.5">
                    Book Your Online Session
                  </h2>
                </div>

                {/* Live Price Pill reflecting Admin edits */}
                <div className="rounded-2xl bg-[#eaf4f4] border border-[#084449]/15 px-3.5 py-2 text-right">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#4d5e61]">
                    Session Fee
                  </div>
                  <div className="flex items-baseline justify-end gap-1.5">
                    {activeOriginalPrice && activeOriginalPrice > activePrice && (
                      <span className="text-xs line-through text-[#4d5e61]">
                        {settings.currencySymbol}
                        {activeOriginalPrice}
                      </span>
                    )}
                    <span className="text-lg font-extrabold text-[#084449]">
                      {activePrice === 0
                        ? "FREE"
                        : `${settings.currencySymbol}${activePrice}`}
                    </span>
                  </div>
                </div>
              </div>

              <HeroLeadForm
                sessions={sessions}
                currencySymbol={settings.currencySymbol}
                discoveryCallPrice={settings.discoveryCallPrice}
                selectedSessionId={selectedSessionId}
                onSelectSessionId={onSelectSessionId}
                submitLabel={settings.discoveryCallLabel || "Reserve My Session Seat"}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
