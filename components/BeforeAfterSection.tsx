"use client";

import { useRef, useState } from "react";
import {
  ArrowLeftRight,
  CloudRain,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Zap,
} from "lucide-react";
import { Reveal } from "./Reveal";

const TRANSFORM_CARDS = [
  {
    area: "Mind & Overthinking",
    icon: Moon,
    beforeTitle: "2 AM Mental Spiral",
    beforeText:
      "Replaying conversations, worrying about what everyone thinks, waking up tired before the day even begins.",
    afterTitle: "Quiet, Grounded Clarity",
    afterText:
      "A 10-minute evening reset ritual that calms racing thoughts and restores deep, uninterrupted sleep.",
  },
  {
    area: "Boundaries & Bonds",
    icon: ShieldCheck,
    beforeTitle: "Guilt-Driven 'Yes'",
    beforeText:
      "Overcommitting to keep everyone happy while quietly feeling unseen, stretched thin, and resentful.",
    afterTitle: "Compassionate Confidence",
    afterText:
      "Speaking your truth warmly without guilt, protecting your peace, and feeling respected in relationships.",
  },
  {
    area: "Career & Decisions",
    icon: Zap,
    beforeTitle: "Frozen by Self-Doubt",
    beforeText:
      "Procrastinating on meaningful goals, fearing judgment, and feeling busy all day with zero fulfillment.",
    afterTitle: "Calm, Focused Momentum",
    afterText:
      "Crystal-clear 90-day priorities, steady emotional composure under pressure, and renewed self-trust.",
  },
  {
    area: "Daily Energy",
    icon: Sun,
    beforeTitle: "Emotional Burnout",
    beforeText:
      "Running on empty, snapping at loved ones over small triggers, and craving a weekend that never feels long enough.",
    afterTitle: "Present & Peaceful",
    afterText:
      "Responding instead of reacting, carrying lightness into your mornings, and genuinely enjoying your life.",
  },
];

export function BeforeAfterSection() {
  const [sliderPos, setSliderPos] = useState(52);
  const [cardMode, setCardMode] = useState<"before" | "after">("after");
  const containerRef = useRef<HTMLDivElement>(null);

  function updateFromClientX(clientX: number) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.min(96, Math.max(4, Math.round(pct))));
  }

  return (
    <section
      id="transformation"
      className="py-16 sm:py-24 bg-[#042d31] text-white relative overflow-hidden"
    >
      {/* Ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#c60e46]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#dca11d]/18 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <Reveal className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#f4d27a]">
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            Interactive Before &amp; After Transformation
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold">
            Slide to Feel the Shift From Burnout to Calm Clarity
          </h2>
          <p className="text-white/75 text-base sm:text-lg">
            Drag the golden handle across the canvas below to compare life{" "}
            <span className="text-[#f7a8be] font-semibold">before</span> and{" "}
            <span className="text-[#f4d27a] font-semibold">after</span> working
            with Sahana Speaks.
          </p>
        </Reveal>

        {/* Interactive Split Comparison Slider */}
        <Reveal>
          <div className="max-w-5xl mx-auto space-y-4">
            {/* Quick presets */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setSliderPos(92)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  sliderPos >= 75
                    ? "bg-[#c60e46] text-white"
                    : "bg-white/10 text-white/80 hover:bg-white/20"
                }`}
              >
                View Before State
              </button>
              <button
                type="button"
                onClick={() => setSliderPos(50)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  sliderPos > 25 && sliderPos < 75
                    ? "bg-[#dca11d] text-[#042d31]"
                    : "bg-white/10 text-white/80 hover:bg-white/20"
                }`}
              >
                50 / 50 Split Compare
              </button>
              <button
                type="button"
                onClick={() => setSliderPos(8)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  sliderPos <= 25
                    ? "bg-[#147a80] text-white ring-1 ring-[#f4d27a]"
                    : "bg-white/10 text-white/80 hover:bg-white/20"
                }`}
              >
                View After Transformation
              </button>
            </div>

            <div
              ref={containerRef}
              onPointerDown={(e) => {
                (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
                updateFromClientX(e.clientX);
              }}
              onPointerMove={(e) => {
                if (e.buttons === 1) updateFromClientX(e.clientX);
              }}
              className="relative h-[400px] sm:h-[360px] w-full rounded-3xl overflow-hidden border-2 border-[#dca11d]/45 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.65)] select-none touch-none cursor-ew-resize"
            >
              {/* Base Layer: AFTER Transformation (Radiant Teal & Gold) */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#084449] via-[#0c5a60] to-[#114246] p-6 sm:p-10 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[#dca11d] text-[#042d31] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider shadow-sm">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    After Sahana Speaks
                  </span>
                </div>

                <div className="max-w-md ml-auto text-right space-y-4 my-auto">
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#fef6df]">
                    Steady Mind. Peaceful Boundaries. Deep Sleep.
                  </h3>
                  <ul className="space-y-2.5 text-sm sm:text-base text-white/90">
                    <li className="flex items-center justify-end gap-2">
                      <span>Calm nervous system even on high-pressure days</span>
                      <span className="w-2 h-2 rounded-full bg-[#f4d27a]" />
                    </li>
                    <li className="flex items-center justify-end gap-2">
                      <span>Clear priorities without guilt or people-pleasing</span>
                      <span className="w-2 h-2 rounded-full bg-[#f4d27a]" />
                    </li>
                    <li className="flex items-center justify-end gap-2">
                      <span>Waking up rested, grounded &amp; emotionally light</span>
                      <span className="w-2 h-2 rounded-full bg-[#f4d27a]" />
                    </li>
                  </ul>
                </div>

                <div className="text-right text-xs text-[#f4d27a]/90 font-semibold">
                  94% of attendees report lighter emotional clarity after Session 1
                </div>
              </div>

              {/* Clipped Overlay Layer: BEFORE State (Dusty Muted Rose/Charcoal) */}
              <div
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                className="absolute inset-0 bg-gradient-to-br from-[#2a1d24] via-[#36222b] to-[#1d1c22] p-6 sm:p-10 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c60e46] text-white px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider shadow-sm">
                    <CloudRain className="w-3.5 h-3.5" aria-hidden="true" />
                    Before Session
                  </span>
                </div>

                <div className="max-w-md space-y-4 my-auto">
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#fcebf0]">
                    Racing Thoughts. Heavy Chest. Constant Exhaustion.
                  </h3>
                  <ul className="space-y-2.5 text-sm sm:text-base text-white/80">
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#f7a8be]" />
                      <span>2 AM anxiety spirals &amp; non-stop overthinking</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#f7a8be]" />
                      <span>Saying &ldquo;yes&rdquo; out of guilt and feeling drained</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#f7a8be]" />
                      <span>Feeling stuck despite working twice as hard</span>
                    </li>
                  </ul>
                </div>

                <div className="text-xs text-[#f7a8be]/85 font-semibold">
                  Living in survival mode day after day
                </div>
              </div>

              {/* Accessible Range Slider (drives keyboard & screen-reader interaction) */}
              <input
                type="range"
                min={4}
                max={96}
                value={sliderPos}
                onChange={(e) => setSliderPos(Number(e.target.value))}
                aria-label="Compare Before and After coaching transformation"
                className="peer sr-only"
              />

              {/* Divider Line + Handle */}
              <div
                style={{ left: `${sliderPos}%` }}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 -translate-x-1/2 w-0.5 bg-[#f4d27a] shadow-[0_0_16px_rgba(244,210,122,0.9)] peer-focus-visible:[&>div]:ring-4 peer-focus-visible:[&>div]:ring-[#c60e46]"
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-gradient-to-br from-[#f4d27a] to-[#dca11d] text-[#042d31] shadow-[0_8px_24px_rgba(0,0,0,0.45)] border-2 border-white flex items-center justify-center transition-transform duration-150">
                  <ArrowLeftRight className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Interactive Before/After Life-Area Toggle Cards */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <h3 className="font-serif text-2xl font-bold text-[#fef6df]">
              Explore Everyday Shifts Across 4 Core Areas
            </h3>
            <div
              role="group"
              aria-label="Toggle Before or After view on cards"
              className="inline-flex rounded-full bg-white/10 p-1 border border-white/15"
            >
              <button
                type="button"
                onClick={() => setCardMode("before")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  cardMode === "before"
                    ? "bg-[#c60e46] text-white shadow-sm"
                    : "text-white/75 hover:text-white"
                }`}
              >
                Before
              </button>
              <button
                type="button"
                onClick={() => setCardMode("after")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  cardMode === "after"
                    ? "bg-[#dca11d] text-[#042d31] shadow-sm"
                    : "text-white/75 hover:text-white"
                }`}
              >
                After Session
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TRANSFORM_CARDS.map((card, idx) => {
              const Icon = card.icon;
              const isAfter = cardMode === "after";
              return (
                <Reveal key={card.area} delayMs={idx * 70}>
                  <div
                    onClick={() =>
                      setCardMode((m) => (m === "after" ? "before" : "after"))
                    }
                    className={`group h-full rounded-2xl p-6 border transition-all duration-300 cursor-pointer hover:-translate-y-1.5 ${
                      isAfter
                        ? "bg-[#084449]/90 border-[#dca11d]/40 hover:border-[#f4d27a]"
                        : "bg-[#2a1d24]/90 border-[#c60e46]/40 hover:border-[#f7a8be]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-white/70">
                        {card.area}
                      </span>
                      <Icon
                        className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${
                          isAfter ? "text-[#f4d27a]" : "text-[#f7a8be]"
                        }`}
                        aria-hidden="true"
                      />
                    </div>

                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider mb-3 ${
                        isAfter
                          ? "bg-[#dca11d]/20 text-[#f4d27a]"
                          : "bg-[#c60e46]/30 text-[#fcebf0]"
                      }`}
                    >
                      {isAfter ? "After" : "Before"}
                    </span>

                    <h4 className="font-serif text-lg font-bold text-white mb-2">
                      {isAfter ? card.afterTitle : card.beforeTitle}
                    </h4>
                    <p className="text-sm text-white/80 leading-relaxed">
                      {isAfter ? card.afterText : card.beforeText}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
