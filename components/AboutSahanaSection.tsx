"use client";

import { Award, CheckCircle2, HeartHandshake, Shield, Sparkles, XCircle } from "lucide-react";
import { Reveal } from "./Reveal";

interface AboutSahanaSectionProps {
  onReserveClick: () => void;
}

const FOR_YOU = [
  "You feel mentally exhausted by overthinking, work pressure, or family expectations.",
  "You want practical emotional regulation tools — not just feel-good quotes.",
  "You are ready to show up honestly for 60–90 minutes in a warm, respectful space.",
  "You want healthier boundaries without sacrificing your kindness.",
];

const NOT_FOR_YOU = [
  "You are looking for an overnight magic pill without applying simple daily practices.",
  "You are currently seeking emergency psychiatric or clinical medical intervention.",
];

export function AboutSahanaSection({ onReserveClick }: AboutSahanaSectionProps) {
  return (
    <section id="about" className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Host Bio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <Reveal className="lg:col-span-5">
            <div className="relative group max-w-md mx-auto">
              {/* Decorative offset frame */}
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-[#fcebf0] via-[#fef6df] to-[#eaf4f4] -rotate-2 transition-transform duration-500 group-hover:rotate-0"
              />
              <div className="relative rounded-[1.75rem] overflow-hidden border-2 border-[#dca11d]/50 shadow-[0_24px_60px_-20px_rgba(8,68,73,0.3)] bg-white">
                <img
                  src="/Sahana Speaks_ Heal, Grow, Transform.png"
                  alt="Sahana Speaks — Coach, Speaker and Stress Management Mentor"
                  className="w-full aspect-square object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="bg-[#084449] text-white px-5 py-4 flex items-center justify-between">
                  <div>
                    <p className="font-serif text-lg font-bold">Sahana</p>
                    <p className="text-xs text-[#f4d27a]">
                      Life Clarity &amp; Stress Management Coach
                    </p>
                  </div>
                  <Award className="w-6 h-6 text-[#f4d27a]" aria-hidden="true" />
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-7 space-y-6" delayMs={100}>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#c60e46]">
              <HeartHandshake className="w-4 h-4" aria-hidden="true" />
              Meet Your Host
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#084449] leading-tight">
              Hi, I&apos;m Sahana — I Help Overwhelmed Minds Return Home to Peace
            </h2>

            <div className="space-y-4 text-base text-[#4d5e61] leading-relaxed">
              <p>
                Through <strong className="text-[#084449]">Sahana Speaks</strong>,
                I&apos;ve guided over{" "}
                <strong className="text-[#084449]">2,400+ professionals,
                homemakers, entrepreneurs, and young leaders</strong> out of
                chronic stress spirals, emotional exhaustion, and decision
                paralysis.
              </p>
              <p>
                My sessions blend evidence-informed stress regulation,
                reflective coaching psychology, and deeply empathetic human
                connection. Every session is designed to feel like a calm,
                confidential sanctuary — while giving you concrete daily
                frameworks you can apply immediately.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="rounded-2xl bg-[#fdfbf7] border border-[#084449]/10 p-4">
                <p className="font-serif text-2xl font-bold text-[#c60e46]">
                  2,400+
                </p>
                <p className="text-xs font-semibold text-[#4d5e61] mt-1">
                  Session Attendees Worldwide
                </p>
              </div>
              <div className="rounded-2xl bg-[#fdfbf7] border border-[#084449]/10 p-4">
                <p className="font-serif text-2xl font-bold text-[#084449]">
                  180+
                </p>
                <p className="text-xs font-semibold text-[#4d5e61] mt-1">
                  Live Workshops &amp; 1:1 Intensives
                </p>
              </div>
              <div className="rounded-2xl bg-[#fdfbf7] border border-[#084449]/10 p-4">
                <p className="font-serif text-2xl font-bold text-[#b87e09]">
                  100%
                </p>
                <p className="text-xs font-semibold text-[#4d5e61] mt-1">
                  Judgment-Free Confidentiality
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onReserveClick}
                className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#c60e46] hover:bg-[#a50a39] text-white font-bold px-7 py-3.5 shadow-[0_12px_28px_-10px_rgba(198,14,70,0.6)] hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#f4d27a]" aria-hidden="true" />
                Book a Session With Sahana
              </button>
            </div>
          </Reveal>
        </div>

        {/* Ethical Trust Filter: Who This Is For / Not For */}
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 rounded-3xl bg-[#fdfbf7] border border-[#084449]/12 p-6 sm:p-10">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-[#084449]">
                <Shield className="w-4 h-4 text-[#084449]" aria-hidden="true" />
                This Is Right For You If...
              </div>
              <ul className="space-y-3">
                {FOR_YOU.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm sm:text-base text-[#172527]"
                  >
                    <CheckCircle2
                      className="w-5 h-5 text-[#084449] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4 md:border-l md:border-[#084449]/10 md:pl-8">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-[#c60e46]">
                <XCircle className="w-4 h-4 text-[#c60e46]" aria-hidden="true" />
                Who Should Skip This...
              </div>
              <ul className="space-y-3">
                {NOT_FOR_YOU.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm sm:text-base text-[#4d5e61]"
                  >
                    <XCircle
                      className="w-5 h-5 text-[#c60e46]/70 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[#4d5e61] pt-2 italic">
                Note: Coaching sessions provide educational &amp; personal
                growth guidance and do not replace licensed medical or clinical
                therapy.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
