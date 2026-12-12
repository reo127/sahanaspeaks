import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteSession, updateSession } from "@/lib/db";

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

    if (typeof body.title === "string" && body.title.trim()) {
      patch.title = body.title.trim();
    }
    if (typeof body.subtitle === "string") {
      patch.subtitle = body.subtitle.trim();
    }
    if (typeof body.description === "string") {
      patch.description = body.description.trim();
    }
    if (typeof body.category === "string") {
      patch.category = body.category.trim();
    }
    if (typeof body.duration === "string") {
      patch.duration = body.duration.trim();
    }
    if (typeof body.format === "string") {
      patch.format = body.format.trim();
    }
    if (body.price !== undefined) {
      const p = Number(body.price);
      if (!Number.isFinite(p) || p < 0) {
        return NextResponse.json({ error: "Invalid price" }, { status: 400 });
      }
      patch.price = Math.round(p);
    }
    if (body.originalPrice !== undefined) {
      if (body.originalPrice === null || body.originalPrice === "") {
        patch.originalPrice = null;
      } else {
        const op = Number(body.originalPrice);
        patch.originalPrice = Number.isFinite(op) && op >= 0 ? Math.round(op) : null;
      }
    }
    if (typeof body.badge === "string") {
      patch.badge = body.badge.trim();
    }
    if (typeof body.nextDate === "string") {
      patch.nextDate = body.nextDate.trim();
    }
    if (typeof body.meetingLink === "string") {
      patch.meetingLink = body.meetingLink.trim().slice(0, 300);
    }
    if (Array.isArray(body.highlights)) {
      patch.highlights = body.highlights.filter(
        (h): h is string => typeof h === "string" && h.trim().length > 0
      );
    }
    if (typeof body.featured === "boolean") {
      patch.featured = body.featured;
    }
    if (typeof body.active === "boolean") {
      patch.active = body.active;
    }

    const updated = await updateSession(id, patch);
    if (!updated) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }
    return NextResponse.json({ session: updated });
  } catch (err) {
    console.error("PATCH /api/sessions/[id] failed:", err);
    return NextResponse.json({ error: "Failed to update session" }, { status: 500 });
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
    const deleted = await deleteSession(id);
    if (!deleted) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/sessions/[id] failed:", err);
    return NextResponse.json({ error: "Failed to delete session" }, { status: 500 });
  }
}
