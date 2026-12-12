"use client";

import { Sparkles } from "lucide-react";

interface StickyMobileCtaProps {
  onReserveClick: () => void;
  priceLabel: string;
}

export function StickyMobileCta({
  onReserveClick,
  priceLabel,
}: StickyMobileCtaProps) {
  return (
    <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-[#fdfbf7]/95 backdrop-blur-md border-t border-[#dca11d]/35 px-4 py-3 shadow-[0_-8px_24px_rgba(8,68,73,0.12)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#084449]">
            Live Online Sessions
          </p>
          <p className="text-sm font-extrabold text-[#c60e46]">{priceLabel}</p>
        </div>
        <button
          type="button"
          onClick={onReserveClick}
          className="btn-shimmer inline-flex items-center gap-1.5 rounded-full bg-[#c60e46] text-white text-sm font-bold px-5 py-3 shadow-md cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#f4d27a]" aria-hidden="true" />
          Book My Seat
        </button>
      </div>
    </div>
  );
}
