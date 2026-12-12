import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteReview, updateReview } from "@/lib/db";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const patch: Record<string, unknown> = {};

    if (typeof body.name === "string" && body.name.trim()) {
      patch.name = body.name.trim().slice(0, 80);
    }
    if (typeof body.roleOrCity === "string") {
      patch.roleOrCity = body.roleOrCity.trim().slice(0, 80);
    }
    if (typeof body.topic === "string" && body.topic.trim()) {
      patch.topic = body.topic.trim().slice(0, 60);
    }
    if (body.rating !== undefined) {
      const n = Number(body.rating);
      if (Number.isFinite(n)) {
        patch.rating = Math.min(5, Math.max(1, Math.round(n)));
      }
    }
    if (typeof body.quote === "string" && body.quote.trim()) {
      patch.quote = body.quote.trim().slice(0, 1000);
    }
    if (typeof body.beforeState === "string") {
      patch.beforeState = body.beforeState.trim().slice(0, 120);
    }
    if (typeof body.afterState === "string") {
      patch.afterState = body.afterState.trim().slice(0, 120);
    }
    if (body.imageUrl === null || body.imageUrl === "") {
      patch.imageUrl = null;
    } else if (typeof body.imageUrl === "string") {
      const trimmed = body.imageUrl.trim();
      if (
        (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed) &&
          trimmed.length <= 1_600_000) ||
        /^https?:\/\/.+/i.test(trimmed)
      ) {
        patch.imageUrl = trimmed;
      }
    }
    if (typeof body.verified === "boolean") {
      patch.verified = body.verified;
    }
    if (typeof body.featured === "boolean") {
      patch.featured = body.featured;
    }

    const updated = await updateReview(id, patch);
    if (!updated) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }
    return NextResponse.json({ review: updated });
  } catch (err) {
    console.error("PATCH /api/reviews/[id] failed:", err);
    return NextResponse.json({ error: "Failed to update review" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const deleted = await deleteReview(id);
    if (!deleted) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/reviews/[id] failed:", err);
    return NextResponse.json({ error: "Failed to delete review" }, { status: 500 });
  }
}
