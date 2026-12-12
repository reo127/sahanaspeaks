"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUp, ChevronDown, HelpCircle, Lock, Sparkles } from "lucide-react";
import { Reveal } from "./Reveal";

const FAQS = [
  {
    q: "How do I join the online session after filling out the form?",
    a: "Right after submitting your details, you'll be taken to a confirmation page and our team will reach out via WhatsApp and email with the exact live Zoom link, batch schedule, and joining instructions.",
  },
  {
    q: "Are the sessions confidential? Do I have to turn my camera on?",
    a: "Your comfort always comes first. Every session is 100% confidential. While having your camera on deepens connection, you are always welcome to participate via audio or chat if you prefer privacy.",
  },
  {
    q: "What if I'm completely new to coaching or stress-management workshops?",
    a: "These sessions are designed specifically for beginners and busy people. Everything is explained in clear, everyday language with practical exercises you can use right away.",
  },
  {
    q: "Can I book a private 1:1 session instead of a group workshop?",
    a: "Yes! Simply choose 'Private 1:1 Transformation Deep-Dive' in the booking form or sessions list, and we will coordinate a private slot in your preferred time zone.",
  },
  {
    q: "What happens if I miss a live batch time?",
    a: "Just let us know on WhatsApp or email and we will happily move your seat to the very next convenient batch at no extra trouble.",
  },
];

interface FaqAndFooterProps {
  onReserveClick: () => void;
}

export function FaqAndFooter({ onReserveClick }: FaqAndFooterProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      {/* FAQ Section */}
      <section id="faq" className="py-16 sm:py-24 bg-white border-t border-[#084449]/8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Reveal className="text-center space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#084449]">
              <HelpCircle className="w-4 h-4 text-[#dca11d]" aria-hidden="true" />
              Common Questions
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#084449]">
              Everything You Need to Know Before Joining
            </h2>
          </Reveal>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.q}
                  className={`rounded-2xl border transition-colors ${
                    isOpen
                      ? "border-[#dca11d]/60 bg-[#fdfbf7]"
                      : "border-[#084449]/12 bg-white hover:border-[#084449]/30"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-serif text-base sm:text-lg font-bold text-[#084449]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#c60e46] shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm sm:text-base text-[#4d5e61] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final Conversion Strip */}
      <section className="py-16 sm:py-20 bg-gradient-to-r from-[#084449] via-[#063a3f] to-[#084449] text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(198,14,70,0.28),transparent_50%)]"
        />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-[#f4d27a]/40 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#f4d27a]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Your Calmest Chapter Starts Today
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold leading-tight">
            Ready to Trade Overwhelm for Peaceful Clarity?
          </h2>
          <p className="text-white/80 text-base sm:text-lg max-w-2xl mx-auto">
            Take 30 seconds to reserve your seat above. Small batch sizes mean
            seats fill quickly each week.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onReserveClick}
              className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#c60e46] hover:bg-[#a50a39] text-white font-bold text-base px-8 py-4 shadow-[0_16px_34px_-10px_rgba(198,14,70,0.75)] hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
              Go to Booking Form
            </button>
          </div>
        </div>
      </section>

      {/* Branded Footer */}
      <footer className="bg-[#042d31] text-white/80 border-t border-white/10 py-12 pb-24 sm:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <div className="rounded-2xl bg-white px-4 py-2">
              <img
                src="/logo.png"
                alt="Sahana Speaks"
                className="h-10 w-auto object-contain"
              />
            </div>
            <div className="text-xs sm:text-sm space-y-1">
              <p className="font-semibold text-white">
                Sahana Speaks — Heal • Grow • Transform
              </p>
              <p className="text-white/65">
                Online Stress Management, Emotional Healing &amp; Life Clarity
                Sessions
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs sm:text-sm">
            <a href="#sessions" className="hover:text-[#f4d27a] transition-colors">
              Sessions
            </a>
            <a
              href="#transformation"
              className="hover:text-[#f4d27a] transition-colors"
            >
              Before &amp; After
            </a>
            <a href="#reviews" className="hover:text-[#f4d27a] transition-colors">
              Reviews
            </a>
            <Link
              href="/my-bookings"
              className="hover:text-[#f4d27a] transition-colors font-semibold"
            >
              My Bookings
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-[#f4d27a] hover:underline"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              Client Admin Portal
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
