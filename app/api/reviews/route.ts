import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createReview, listReviews } from "@/lib/db";

function sanitizeImageUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  // Allow client-compressed base64 images up to ~1.5 MB string length or http(s) URLs
  if (
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed) &&
    trimmed.length <= 1_600_000
  ) {
    return trimmed;
  }
  if (/^https?:\/\/.+/i.test(trimmed) && trimmed.length <= 500) {
    return trimmed;
  }
  return null;
}

export async function GET() {
  try {
    const reviews = await listReviews();
    return NextResponse.json(
      { reviews },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/reviews failed:", err);
    return NextResponse.json({ error: "Failed to load reviews" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const authed = await isAdminAuthenticated();

    // Honeypot check for public review uploads
    if (!authed && typeof body._gotcha === "string" && body._gotcha.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const roleOrCity =
      typeof body.roleOrCity === "string" ? body.roleOrCity.trim() : "";
    const topic =
      typeof body.topic === "string" ? body.topic.trim() : "Stress Management";
    const quote = typeof body.quote === "string" ? body.quote.trim() : "";
    const rawRating = Number(body.rating ?? 5);
    const rating = Math.min(5, Math.max(1, Math.round(Number.isFinite(rawRating) ? rawRating : 5)));

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json(
        { error: "Please enter your name (2–80 characters)." },
        { status: 400 }
      );
    }
    if (quote.length < 10 || quote.length > 1000) {
      return NextResponse.json(
        { error: "Please write a review between 10 and 1,000 characters." },
        { status: 400 }
      );
    }

    const imageUrl = sanitizeImageUrl(body.imageUrl);
    if (typeof body.imageUrl === "string" && body.imageUrl.trim() && !imageUrl) {
      return NextResponse.json(
        { error: "Uploaded image must be a valid PNG/JPG/WebP under 1.2 MB." },
        { status: 400 }
      );
    }

    const review = await createReview({
      name,
      roleOrCity: roleOrCity.slice(0, 80) || "Verified Attendee",
      topic: topic.slice(0, 60) || "Stress Management",
      rating,
      quote,
      beforeState:
        typeof body.beforeState === "string"
          ? body.beforeState.trim().slice(0, 120)
          : "",
      afterState:
        typeof body.afterState === "string"
          ? body.afterState.trim().slice(0, 120)
          : "",
      imageUrl,
      verified: authed ? Boolean(body.verified ?? true) : true,
      featured: authed ? Boolean(body.featured ?? false) : false,
    });

    return NextResponse.json({ ok: true, review }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reviews failed:", err);
    return NextResponse.json(
      { error: "Could not save review. Please try again." },
      { status: 500 }
    );
  }
}
