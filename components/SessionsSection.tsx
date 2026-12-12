"use client";

import { useState } from "react";
import { ArrowUpRight, Calendar, Check, Clock, Sparkles, Video } from "lucide-react";
import type { SessionTopic } from "@/lib/types";
import { Reveal } from "./Reveal";

interface SessionsSectionProps {
  sessions: SessionTopic[];
  currencySymbol: string;
  selectedSessionId: string;
  onBookSession: (sessionId: string) => void;
}

export function SessionsSection({
  sessions,
  currencySymbol,
  selectedSessionId,
  onBookSession,
}: SessionsSectionProps) {
  const categories = ["All", ...Array.from(new Set(sessions.map((s) => s.category)))];
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered =
    activeCategory === "All"
      ? sessions
      : sessions.filter((s) => s.category === activeCategory);

  return (
    <section
      id="sessions"
      className="py-16 sm:py-24 bg-gradient-to-b from-[#f7f1e8]/75 via-[#fdfbf7] to-white border-y border-[#084449]/8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#c60e46]">
              <Sparkles className="w-4 h-4 text-[#dca11d]" aria-hidden="true" />
              Upcoming Online Sessions
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#084449]">
              Choose the Session Built for Your Current Season
            </h2>
            <p className="text-[#4d5e61] text-base sm:text-lg">
              Select a workshop or private 1:1 deep-dive below to lock in your
              spot and receive full joining details.
            </p>
          </div>

          {/* Category filter pills */}
          <div
            role="tablist"
            aria-label="Filter sessions by topic"
            className="flex flex-wrap gap-2"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                    active
                      ? "bg-[#084449] text-white shadow-sm"
                      : "bg-white text-[#4d5e61] border border-[#084449]/15 hover:border-[#c60e46]/40 hover:text-[#c60e46]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {filtered.map((session, idx) => {
            const isSelected = selectedSessionId === session.id;
            const hasDiscount =
              session.originalPrice && session.originalPrice > session.price;
            const discountPct = hasDiscount
              ? Math.round(
                  ((session.originalPrice! - session.price) /
                    session.originalPrice!) *
                    100
                )
              : 0;

            return (
              <Reveal key={session.id} delayMs={idx * 80}>
                <article
                  className={`group relative h-full flex flex-col justify-between rounded-3xl bg-white p-7 sm:p-8 border transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_26px_54px_-22px_rgba(8,68,73,0.24)] ${
                    isSelected
                      ? "border-[#c60e46] ring-2 ring-[#c60e46]/20"
                      : session.featured
                      ? "border-[#dca11d]/50 shadow-[0_14px_38px_-20px_rgba(8,68,73,0.16)]"
                      : "border-[#084449]/12"
                  }`}
                >
                  <div>
                    {/* Header Badges + Price */}
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#eaf4f4] text-[#084449]">
                          {session.category}
                        </span>
                        {session.badge && (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#fcebf0] text-[#c60e46]">
                            {session.badge}
                          </span>
                        )}
                      </div>

                      <div className="text-right">
                        <div className="flex items-baseline justify-end gap-2">
                          {hasDiscount && (
                            <span className="text-sm line-through text-[#4d5e61]/70">
                              {currencySymbol}
                              {session.originalPrice}
                            </span>
                          )}
                          <span className="text-2xl sm:text-3xl font-extrabold text-[#084449]">
                            {session.price === 0
                              ? "FREE"
                              : `${currencySymbol}${session.price}`}
                          </span>
                        </div>
                        {discountPct > 0 && (
                          <span className="inline-block text-[11px] font-bold text-[#c60e46]">
                            Save {discountPct}% Early Seat Offer
                          </span>
                        )}
                      </div>
                    </div>

                    <h3 className="font-serif text-2xl font-bold text-[#084449] group-hover:text-[#c60e46] transition-colors">
                      {session.title}
                    </h3>
                    <p className="text-sm font-semibold text-[#b87e09] mt-1">
                      {session.subtitle}
                    </p>
                    <p className="text-sm sm:text-base text-[#4d5e61] leading-relaxed mt-3">
                      {session.description}
                    </p>

                    {/* Meta pills */}
                    <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t border-[#084449]/10 text-xs font-semibold text-[#084449]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#c60e46]" aria-hidden="true" />
                        {session.duration}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Video className="w-3.5 h-3.5 text-[#084449]" aria-hidden="true" />
                        {session.format}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#dca11d]" aria-hidden="true" />
                        {session.nextDate}
                      </span>
                    </div>

                    {/* Highlights */}
                    {session.highlights.length > 0 && (
                      <ul className="mt-5 space-y-2.5">
                        {session.highlights.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-2.5 text-sm text-[#172527]"
                          >
                            <span className="mt-0.5 w-5 h-5 rounded-full bg-[#eaf4f4] text-[#084449] flex items-center justify-center shrink-0">
                              <Check className="w-3 h-3 stroke-[2.5]" aria-hidden="true" />
                            </span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Card Action */}
                  <div className="mt-7 pt-5 border-t border-[#084449]/10">
                    <button
                      type="button"
                      onClick={() => onBookSession(session.id)}
                      className="btn-shimmer w-full min-h-[48px] rounded-full bg-[#084449] hover:bg-[#c60e46] text-white font-bold text-sm sm:text-base px-6 py-3 flex items-center justify-center gap-2 transition-colors duration-300 cursor-pointer"
                    >
                      <span>Reserve Seat for This Session</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
