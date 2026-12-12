"use client";

import { useEffect, useRef, useState } from "react";
import type { PublicSiteData, Review } from "@/lib/types";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { EmpathyAndPillars } from "./EmpathyAndPillars";
import { BeforeAfterSection } from "./BeforeAfterSection";
import { SessionsSection } from "./SessionsSection";
import { AboutSahanaSection } from "./AboutSahanaSection";
import { ReviewsSection } from "./ReviewsSection";
import { FaqAndFooter } from "./FaqAndFooter";
import { StickyMobileCta } from "./StickyMobileCta";

interface LandingClientProps {
  initialData: PublicSiteData;
}

export function LandingClient({ initialData }: LandingClientProps) {
  const [sessions, setSessions] = useState(initialData.sessions);
  const [reviews, setReviews] = useState(initialData.reviews);
  const [settings, setSettings] = useState(initialData.settings);

  // Sync live prices, sessions, and reviews if edited in Admin in another tab
  useEffect(() => {
    async function refreshPublicData() {
      try {
        const res = await fetch("/api/public", { cache: "no-store" });
        if (!res.ok) return;
        const fresh = (await res.json()) as PublicSiteData;
        if (fresh.sessions) setSessions(fresh.sessions);
        if (fresh.reviews) setReviews(fresh.reviews);
        if (fresh.settings) setSettings(fresh.settings);
      } catch {
        // Ignore transient background refresh errors
      }
    }

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void refreshPublicData();
      }
    };
    window.addEventListener("focus", refreshPublicData);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("focus", refreshPublicData);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    initialData.sessions[0]?.id || "discovery"
  );
  const formContainerRef = useRef<HTMLDivElement | null>(null);

  function scrollToForm(sessionId?: string) {
    if (sessionId) {
      setSelectedSessionId(sessionId);
    }
    const el = formContainerRef.current;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      const firstInput = el.querySelector<HTMLInputElement>('input[name="name"]');
      if (firstInput) {
        setTimeout(() => firstInput.focus({ preventScroll: true }), 450);
      }
    }
  }

  function handleReviewAdded(newReview: Review) {
    setReviews((prev) => [newReview, ...prev]);
  }

  const lowestPaid = sessions.reduce(
    (min, s) => (s.price < min ? s.price : min),
    sessions[0]?.price ?? settings.discoveryCallPrice
  );
  const mobilePriceLabel =
    settings.discoveryCallPrice === 0
      ? "Free Intro / From " + settings.currencySymbol + lowestPaid
      : `Starting ${settings.currencySymbol}${lowestPaid}`;

  const reviewTopics = Array.from(
    new Set([
      ...sessions.map((s) => s.category),
      "Stress Management",
      "Life Coaching",
      "Emotional Healing",
      "1:1 Mentorship",
    ])
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        nextLiveBanner={settings.nextLiveBanner}
        onReserveClick={() => scrollToForm()}
      />

      <main className="flex-1">
        <HeroSection
          sessions={sessions}
          reviews={reviews}
          settings={settings}
          selectedSessionId={selectedSessionId}
          onSelectSessionId={setSelectedSessionId}
          formContainerRef={formContainerRef}
        />

        <EmpathyAndPillars />

        <BeforeAfterSection />

        <SessionsSection
          sessions={sessions}
          currencySymbol={settings.currencySymbol}
          selectedSessionId={selectedSessionId}
          onBookSession={(id) => scrollToForm(id)}
        />

        <AboutSahanaSection onReserveClick={() => scrollToForm()} />

        <ReviewsSection
          reviews={reviews}
          topics={reviewTopics}
          onReviewAdded={handleReviewAdded}
        />

        <FaqAndFooter onReserveClick={() => scrollToForm()} />
      </main>

      <StickyMobileCta
        onReserveClick={() => scrollToForm()}
        priceLabel={mobilePriceLabel}
      />
    </div>
  );
}
