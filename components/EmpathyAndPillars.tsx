"use client";

import { Brain, Compass, Flame, Heart, Moon, Sparkles, Sprout, Sun } from "lucide-react";
import { Reveal } from "./Reveal";

const PAIN_POINTS = [
  {
    icon: Moon,
    title: "2 AM Overthinking & Restless Sleep",
    desc: "Your body is exhausted, yet your mind keeps replaying conversations, tomorrow's to-dos, and 'what if' scenarios.",
  },
  {
    icon: Flame,
    title: "Silent Burnout Behind a Strong Smile",
    desc: "Everyone thinks you have it together, while inside you feel stretched thin, irritable, and emotionally empty.",
  },
  {
    icon: Heart,
    title: "Guilt When Saying 'No'",
    desc: "You constantly put others' expectations ahead of your peace — and quietly resent how drained it leaves you.",
  },
  {
    icon: Compass,
    title: "Feeling Stuck at a Crossroads",
    desc: "You know you're meant for more peace, confidence, and purpose, but self-doubt keeps delaying your next step.",
  },
];

const PILLARS = [
  {
    step: "01",
    word: "Heal",
    accent: "text-[#c60e46]",
    bg: "from-[#fcebf0] to-white",
    border: "hover:border-[#c60e46]/45",
    iconBg: "bg-[#c60e46]/10 text-[#c60e46]",
    icon: Heart,
    title: "Calm Your Nervous System",
    desc: "Gently release stored emotional stress, guilt, and mental overwhelm using guided somatic reset and compassionate reframing.",
  },
  {
    step: "02",
    word: "Grow",
    accent: "text-[#084449]",
    bg: "from-[#eaf4f4] to-white",
    border: "hover:border-[#084449]/45",
    iconBg: "bg-[#084449]/10 text-[#084449]",
    icon: Sprout,
    title: "Build Unshakeable Boundaries",
    desc: "Replace people-pleasing and overthinking with clear communication scripts, grounded confidence, and healthy emotional habits.",
  },
  {
    step: "03",
    word: "Transform",
    accent: "text-[#b87e09]",
    bg: "from-[#fef6df] to-white",
    border: "hover:border-[#dca11d]/55",
    iconBg: "bg-[#dca11d]/15 text-[#9a6a07]",
    icon: Sun,
    title: "Live With Daily Clarity",
    desc: "Walk away with a realistic personal blueprint for sleep, focus, relationships, and joyful momentum that lasts long after the session.",
  },
];

export function EmpathyAndPillars() {
  return (
    <>
      {/* Empathy / Pain Points Section */}
      <section className="py-16 sm:py-20 bg-white border-y border-[#084449]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#c60e46]">
              <Brain className="w-4 h-4" aria-hidden="true" />
              Does This Sound Familiar?
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#084449]">
              You Are Not Broken — You Are Simply Carrying Too Much Unprocessed Weight
            </h2>
            <p className="text-[#4d5e61] text-base sm:text-lg">
              Most high-caring people try to &ldquo;think&rdquo; their way out
              of stress. Real relief happens when you reset both mind and emotion.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PAIN_POINTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delayMs={idx * 70}>
                  <div className="group h-full rounded-2xl border border-[#084449]/10 bg-[#fdfbf7] p-6 transition-all duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-[0_20px_40px_-20px_rgba(8,68,73,0.2)] hover:border-[#c60e46]/35">
                    <div className="w-11 h-11 rounded-xl bg-[#fcebf0] text-[#c60e46] flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-serif text-lg font-bold text-[#084449] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#4d5e61]">
                      {item.desc}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Heal • Grow • Transform 3-Pillar Method */}
      <section className="py-16 sm:py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#084449]">
              <Sparkles className="w-4 h-4 text-[#dca11d]" aria-hidden="true" />
              The Sahana Speaks Method
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#084449]">
              Three Gentle Shifts Inside Every Session
            </h2>
            <p className="text-[#4d5e61] text-base sm:text-lg">
              No heavy jargon or preachy lectures — just grounded guidance that
              meets you exactly where life feels heavy.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {PILLARS.map((p, idx) => {
              const Icon = p.icon;
              return (
                <Reveal key={p.word} delayMs={idx * 90}>
                  <div
                    className={`group relative h-full rounded-3xl bg-gradient-to-b ${p.bg} border border-[#084449]/12 ${p.border} p-7 sm:p-8 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_24px_48px_-20px_rgba(8,68,73,0.18)]`}
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div
                        className={`w-12 h-12 rounded-2xl ${p.iconBg} flex items-center justify-center transition-transform duration-300 group-hover:scale-110`}
                      >
                        <Icon className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <span className="font-serif text-4xl font-bold text-[#084449]/10 group-hover:text-[#dca11d]/35 transition-colors">
                        {p.step}
                      </span>
                    </div>

                    <div
                      className={`text-xs font-extrabold uppercase tracking-widest mb-1 ${p.accent}`}
                    >
                      {p.word}
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-[#084449] mb-3">
                      {p.title}
                    </h3>
                    <p className="text-sm sm:text-base leading-relaxed text-[#4d5e61]">
                      {p.desc}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
