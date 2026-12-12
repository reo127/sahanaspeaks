import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getSiteSettings, updateSiteSettings } from "@/lib/db";

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json(
      { settings },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/settings failed:", err);
    return NextResponse.json({ error: "Failed to load settings" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const patch: Record<string, unknown> = {};

    if (typeof body.currencySymbol === "string" && body.currencySymbol.trim()) {
      patch.currencySymbol = body.currencySymbol.trim().slice(0, 6);
    }
    if (typeof body.heroOfferBadge === "string") {
      patch.heroOfferBadge = body.heroOfferBadge.trim().slice(0, 120);
    }
    if (typeof body.nextLiveBanner === "string") {
      patch.nextLiveBanner = body.nextLiveBanner.trim().slice(0, 160);
    }
    if (body.discoveryCallPrice !== undefined) {
      const p = Number(body.discoveryCallPrice);
      if (Number.isFinite(p) && p >= 0) {
        patch.discoveryCallPrice = Math.round(p);
      }
    }
    if (typeof body.discoveryCallLabel === "string" && body.discoveryCallLabel.trim()) {
      patch.discoveryCallLabel = body.discoveryCallLabel.trim().slice(0, 80);
    }
    if (typeof body.whatsappNumber === "string") {
      patch.whatsappNumber = body.whatsappNumber.trim().slice(0, 25);
    }

    const settings = await updateSiteSettings(patch);
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("PATCH /api/settings failed:", err);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
