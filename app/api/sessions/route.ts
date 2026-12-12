import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createSession, listAllSessions } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const includeInactive = url.searchParams.get("all") === "true";
    const sessions = await listAllSessions();

    if (includeInactive) {
      const authed = await isAdminAuthenticated();
      if (!authed) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      return NextResponse.json(
        { sessions },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { sessions: sessions.filter((s) => s.active) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/sessions failed:", err);
    return NextResponse.json({ error: "Failed to load sessions" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const price = Math.max(0, Number(body.price ?? 0) || 0);
    const originalPrice =
      body.originalPrice !== null && body.originalPrice !== undefined && body.originalPrice !== ""
        ? Math.max(0, Number(body.originalPrice) || 0)
        : null;

    const existing = await listAllSessions();
    const session = await createSession({
      slug: title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, ""),
      title,
      subtitle:
        typeof body.subtitle === "string" ? body.subtitle.trim() : "Live Guided Session",
      description:
        typeof body.description === "string" ? body.description.trim() : "",
      category:
        typeof body.category === "string" ? body.category.trim() : "Life Coaching",
      duration:
        typeof body.duration === "string" ? body.duration.trim() : "90 Mins Live",
      format:
        typeof body.format === "string" ? body.format.trim() : "Interactive Zoom Session",
      price,
      originalPrice,
      badge: typeof body.badge === "string" ? body.badge.trim() : "",
      highlights: Array.isArray(body.highlights)
        ? body.highlights.filter((h): h is string => typeof h === "string" && h.trim().length > 0)
        : [],
      nextDate:
        typeof body.nextDate === "string" ? body.nextDate.trim() : "Upcoming Cohort",
      meetingLink:
        typeof body.meetingLink === "string" ? body.meetingLink.trim().slice(0, 300) : "",
      featured: Boolean(body.featured ?? false),
      active: body.active !== undefined ? Boolean(body.active) : true,
      order: existing.length + 1,
    });

    return NextResponse.json({ session }, { status: 201 });
  } catch (err) {
    console.error("POST /api/sessions failed:", err);
    return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
  }
}
