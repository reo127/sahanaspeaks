"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Sparkles, Ticket, X } from "lucide-react";

interface NavbarProps {
  nextLiveBanner: string;
  onReserveClick?: () => void;
}

const NAV_LINKS = [
  { href: "#sessions", label: "Online Sessions" },
  { href: "#transformation", label: "Before & After" },
  { href: "#about", label: "Meet Sahana" },
  { href: "#reviews", label: "Client Stories" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar({ nextLiveBanner, onReserveClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top urgency / live cohort bar */}
      <div className="bg-[#084449] text-white text-xs sm:text-sm py-2 px-4 text-center border-b border-[#dca11d]/30">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 font-medium tracking-wide">
          <Sparkles className="w-3.5 h-3.5 text-[#f4d27a] shrink-0" aria-hidden="true" />
          <span className="truncate">{nextLiveBanner}</span>
        </div>
      </div>

      {/* Main Nav */}
      <nav
        aria-label="Primary Navigation"
        className={`transition-all duration-300 ${
          scrolled
            ? "bg-[#fdfbf7]/92 backdrop-blur-md shadow-[0_8px_30px_rgba(8,68,73,0.08)] border-b border-[#084449]/10"
            : "bg-[#fdfbf7]/80 backdrop-blur-sm border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="flex items-center gap-2 shrink-0 rounded-lg focus-visible:outline-none"
          >
            <img
              src="/logo.png"
              alt="Sahana Speaks — Heal • Grow • Transform"
              className="h-12 sm:h-14 w-auto object-contain"
            />
          </a>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-7 text-sm font-semibold text-[#172527]/85">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="relative py-1 transition-colors hover:text-[#c60e46] after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-0.5 after:bg-[#c60e46] after:transition-all after:duration-300 hover:after:w-full"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/my-bookings"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold text-[#084449] bg-[#eaf4f4] hover:bg-[#d8ecec] border border-[#084449]/15 transition-colors"
            >
              <Ticket className="w-3.5 h-3.5 text-[#c60e46]" aria-hidden="true" />
              My Bookings
            </Link>

            <button
              type="button"
              onClick={onReserveClick}
              className="btn-shimmer hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full text-sm font-bold text-white bg-[#c60e46] hover:bg-[#a50a39] shadow-[0_8px_20px_-6px_rgba(198,14,70,0.55)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
              Book My Seat
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#084449]/15 bg-white text-[#084449] cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#084449]/10 bg-[#fdfbf7] px-4 py-4 space-y-2 shadow-lg">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-base font-semibold text-[#172527] hover:bg-[#fcebf0] hover:text-[#c60e46] transition-colors"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 flex flex-col gap-2">
              <Link
                href="/my-bookings"
                onClick={() => setMobileOpen(false)}
                className="w-full py-2.5 rounded-full text-center text-sm font-bold text-[#084449] bg-[#eaf4f4] border border-[#084449]/15"
              >
                My Bookings (Email OTP)
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onReserveClick?.();
                }}
                className="w-full py-3 rounded-full text-sm font-bold text-white bg-[#c60e46] hover:bg-[#a50a39] cursor-pointer"
              >
                Reserve Your Session Seat
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
