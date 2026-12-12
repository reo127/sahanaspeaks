"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  Camera,
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  Quote,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { compressImageToDataUrl } from "@/lib/image-upload";
import type { Review } from "@/lib/types";
import { Reveal } from "./Reveal";

interface ReviewsSectionProps {
  reviews: Review[];
  topics: string[];
  onReviewAdded: (review: Review) => void;
}

export function ReviewsSection({
  reviews,
  topics,
  onReviewAdded,
}: ReviewsSectionProps) {
  const [filterTopic, setFilterTopic] = useState("All");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const formId = useId();

  // Review Upload Modal State
  const [name, setName] = useState("");
  const [roleOrCity, setRoleOrCity] = useState("");
  const [topic, setTopic] = useState(topics[0] || "Stress Management");
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState("");
  const [beforeState, setBeforeState] = useState("");
  const [afterState, setAfterState] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Fallback click-outside dismiss for Safari/browsers lacking closedby
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) dialog.close();
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      return () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }
  }, []);

  function openModal() {
    setError("");
    setSuccessMsg("");
    dialogRef.current?.showModal();
  }

  function closeModal() {
    dialogRef.current?.close();
  }

  async function handleImagePick(file: File | undefined) {
    if (!file) return;
    setError("");
    setUploadingImg(true);
    try {
      const compressed = await compressImageToDataUrl(file, 720, 0.82);
      setImageUrl(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process image.");
    } finally {
      setUploadingImg(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (quote.trim().length < 10) {
      setError("Please share at least a short sentence about your experience.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          roleOrCity: roleOrCity.trim(),
          topic,
          rating,
          quote: quote.trim(),
          beforeState: beforeState.trim(),
          afterState: afterState.trim(),
          imageUrl,
          _gotcha: honeypot,
        }),
      });
      const data = (await res.json()) as { review?: Review; error?: string };
      if (!res.ok || !data.review) {
        setError(data.error || "Could not publish review.");
        setSubmitting(false);
        return;
      }

      onReviewAdded(data.review);
      setName("");
      setRoleOrCity("");
      setQuote("");
      setBeforeState("");
      setAfterState("");
      setImageUrl(null);
      setRating(5);
      setSuccessMsg("Thank you! Your story is now live on the page.");
      setSubmitting(false);
      setTimeout(() => {
        closeModal();
        setSuccessMsg("");
      }, 1200);
    } catch {
      setError("Network error while saving review.");
      setSubmitting(false);
    }
  }

  const allTopics = ["All", ...Array.from(new Set(reviews.map((r) => r.topic)))];
  const visibleReviews =
    filterTopic === "All"
      ? reviews
      : reviews.filter((r) => r.topic === filterTopic);

  const avg =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "5.0";

  return (
    <section
      id="reviews"
      className="py-16 sm:py-24 bg-gradient-to-b from-white via-[#fdfbf7] to-[#fcebf0]/35 border-t border-[#084449]/8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#c60e46]">
              <Sparkles className="w-4 h-4 text-[#dca11d]" aria-hidden="true" />
              Real Stories &amp; Transformations
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#084449]">
              What Clients Say After Attending Sahana Speaks
            </h2>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center gap-1 text-[#dca11d]">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className="w-5 h-5 fill-[#dca11d]" aria-hidden="true" />
                ))}
              </div>
              <span className="text-sm font-bold text-[#084449]">
                {avg} out of 5.0
              </span>
              <span className="text-sm text-[#4d5e61]">
                based on {reviews.length} attendee reviews
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={openModal}
            className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-full bg-[#084449] hover:bg-[#c60e46] text-white font-bold text-sm px-6 py-3.5 shadow-[0_12px_26px_-10px_rgba(8,68,73,0.45)] hover:-translate-y-0.5 transition-all cursor-pointer shrink-0"
          >
            <MessageSquarePlus className="w-4 h-4 text-[#f4d27a]" aria-hidden="true" />
            Upload Your Review
          </button>
        </Reveal>

        {/* Topic Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {allTopics.map((t) => {
            const active = filterTopic === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setFilterTopic(t)}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-[#c60e46] text-white shadow-xs"
                    : "bg-white text-[#4d5e61] border border-[#084449]/15 hover:border-[#084449]"
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleReviews.map((rev, idx) => (
            <Reveal key={rev.id} delayMs={Math.min(idx * 60, 240)}>
              <article className="group h-full flex flex-col justify-between rounded-3xl bg-white border border-[#084449]/12 p-6 sm:p-7 shadow-[0_12px_32px_-22px_rgba(8,68,73,0.22)] hover:-translate-y-1.5 hover:border-[#dca11d]/55 hover:shadow-[0_24px_46px_-22px_rgba(8,68,73,0.28)] transition-all duration-300">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-0.5 text-[#dca11d]"
                      aria-label={`${rev.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < rev.rating ? "fill-[#dca11d]" : "text-[#084449]/15"
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#eaf4f4] text-[#084449]">
                      {rev.topic}
                    </span>
                  </div>

                  {rev.imageUrl && (
                    <div className="rounded-2xl overflow-hidden border border-[#084449]/10 bg-[#fdfbf7] aspect-[16/10]">
                      <img
                        src={rev.imageUrl}
                        alt={`Shared photo by ${rev.name}`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}

                  <div className="relative">
                    <Quote
                      className="w-6 h-6 text-[#fcebf0] fill-[#fcebf0] absolute -top-1 -left-1"
                      aria-hidden="true"
                    />
                    <p className="relative text-sm sm:text-[15px] leading-relaxed text-[#172527]">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                  </div>

                  {(rev.beforeState || rev.afterState) && (
                    <div className="rounded-2xl bg-[#fdfbf7] border border-[#084449]/10 p-3 space-y-1.5 text-xs">
                      {rev.beforeState && (
                        <div className="text-[#4d5e61]">
                          <span className="font-bold text-[#c60e46]">Before: </span>
                          {rev.beforeState}
                        </div>
                      )}
                      {rev.afterState && (
                        <div className="text-[#084449]">
                          <span className="font-bold text-[#084449]">After: </span>
                          {rev.afterState}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-[#084449]/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#084449] to-[#c60e46] text-white font-serif font-bold flex items-center justify-center shrink-0">
                      {rev.name.slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#084449]">{rev.name}</p>
                      <p className="text-xs text-[#4d5e61]">{rev.roleOrCity}</p>
                    </div>
                  </div>
                  {rev.verified && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#084449]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#dca11d]" aria-hidden="true" />
                      Verified
                    </span>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Native Accessible <dialog> for Public Review Upload */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-auto w-[min(94vw,560px)] rounded-3xl bg-white p-0 text-[#172527] shadow-2xl border border-[#dca11d]/40"
      >
        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-[#084449]/10 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#c60e46]">
                Sahana Speaks Community
              </span>
              <h1 id={titleId} className="font-serif text-2xl font-bold text-[#084449]">
                Share Your Session Experience
              </h1>
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close review modal"
              className="w-9 h-9 rounded-full bg-[#fdfbf7] hover:bg-[#fcebf0] text-[#084449] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="_gotcha"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              aria-hidden="true"
              className="hidden"
            />

            {/* Star Rating Picker */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-2">
                Your Rating
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    aria-label={`Rate ${n} stars`}
                    className="p-1.5 rounded-lg hover:bg-[#fef6df] transition-transform hover:scale-110 cursor-pointer"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        n <= rating
                          ? "text-[#dca11d] fill-[#dca11d]"
                          : "text-[#084449]/20"
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm font-semibold text-[#084449]">
                  {rating}/5
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor={`${formId}-name`}
                  className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1"
                >
                  Your Name *
                </label>
                <input
                  id={`${formId}-name`}
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Priya Verma"
                  className="w-full min-h-[46px] rounded-xl border border-[#084449]/20 px-3.5 py-2 text-base focus:border-[#c60e46] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor={`${formId}-role`}
                  className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1"
                >
                  City or Role
                </label>
                <input
                  id={`${formId}-role`}
                  type="text"
                  value={roleOrCity}
                  onChange={(e) => setRoleOrCity(e.target.value)}
                  placeholder="e.g., Designer, Delhi"
                  className="w-full min-h-[46px] rounded-xl border border-[#084449]/20 px-3.5 py-2 text-base focus:border-[#c60e46] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor={`${formId}-topic`}
                className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1"
              >
                Session Attended
              </label>
              <select
                id={`${formId}-topic`}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full min-h-[46px] rounded-xl border border-[#084449]/20 px-3.5 py-2 text-sm bg-white focus:border-[#c60e46] focus:outline-none"
              >
                {topics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={`${formId}-quote`}
                className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1"
              >
                Your Review *
              </label>
              <textarea
                id={`${formId}-quote`}
                required
                rows={3}
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="How did the session help you feel clearer, calmer, or more confident?"
                className="w-full rounded-xl border border-[#084449]/20 px-3.5 py-2.5 text-base focus:border-[#c60e46] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor={`${formId}-before`}
                  className="block text-xs font-bold uppercase tracking-wider text-[#c60e46] mb-1"
                >
                  Before (Optional)
                </label>
                <input
                  id={`${formId}-before`}
                  type="text"
                  value={beforeState}
                  onChange={(e) => setBeforeState(e.target.value)}
                  placeholder="e.g., Constant overthinking"
                  className="w-full min-h-[44px] rounded-xl border border-[#084449]/20 px-3 py-2 text-sm focus:border-[#c60e46] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor={`${formId}-after`}
                  className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1"
                >
                  After (Optional)
                </label>
                <input
                  id={`${formId}-after`}
                  type="text"
                  value={afterState}
                  onChange={(e) => setAfterState(e.target.value)}
                  placeholder="e.g., Peaceful sleep & focus"
                  className="w-full min-h-[44px] rounded-xl border border-[#084449]/20 px-3 py-2 text-sm focus:border-[#c60e46] focus:outline-none"
                />
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-[#084449] mb-1.5">
                Upload a Photo or Screenshot (Optional)
              </span>
              {imageUrl ? (
                <div className="relative rounded-2xl overflow-hidden border border-[#084449]/15 bg-[#fdfbf7]">
                  <img
                    src={imageUrl}
                    alt="Uploaded review preview"
                    className="w-full max-h-48 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImageUrl(null)}
                    className="absolute top-2 right-2 px-3 py-1.5 rounded-full bg-white/95 text-[#c60e46] text-xs font-bold shadow flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#084449]/25 bg-[#fdfbf7] hover:bg-[#eaf4f4]/50 px-4 py-4 text-sm font-semibold text-[#084449] cursor-pointer transition-colors">
                  {uploadingImg ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Optimizing image...
                    </>
                  ) : (
                    <>
                      <Camera className="w-4 h-4 text-[#c60e46]" />
                      <span>Choose Photo (PNG, JPG, WebP)</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handleImagePick(e.target.files?.[0])}
                    className="sr-only"
                  />
                </label>
              )}
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-[#fcebf0] border border-[#c60e46]/30 px-3.5 py-2 text-sm font-medium text-[#a50a39]"
              >
                {error}
              </p>
            )}

            {successMsg && (
              <p
                role="status"
                className="rounded-xl bg-[#eaf4f4] border border-[#084449]/25 px-3.5 py-2 text-sm font-semibold text-[#084449]"
              >
                {successMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || uploadingImg}
              className="btn-shimmer w-full min-h-[48px] rounded-full bg-[#c60e46] hover:bg-[#a50a39] text-white font-bold text-sm sm:text-base py-3 flex items-center justify-center gap-2 transition-colors disabled:opacity-65 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Publishing Review...
                </>
              ) : (
                "Publish My Review"
              )}
            </button>
          </form>
        </div>
      </dialog>
    </section>
  );
}
