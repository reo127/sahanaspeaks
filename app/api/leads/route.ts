import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createLead, isMongoConfigured, listLeads } from "@/lib/db";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const leads = await listLeads();
    return NextResponse.json(
      {
        leads,
        dbMode: isMongoConfigured() ? "mongodb" : "local-fallback",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/leads failed:", err);
    return NextResponse.json({ error: "Failed to fetch leads" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    // Honeypot anti-spam check
    if (typeof body._gotcha === "string" && body._gotcha.trim().length > 0) {
      return NextResponse.json({ ok: true, id: "ignored" }, { status: 201 });
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const topic = typeof body.topic === "string" ? body.topic.trim() : "General Session Inquiry";

    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (phone.replace(/\D/g, "").length < 7 || phone.length > 25) {
      return NextResponse.json(
        { error: "Please enter a valid phone or WhatsApp number." },
        { status: 400 }
      );
    }

    const utmSource = typeof body.utmSource === "string" ? body.utmSource.trim() : "";
    const utmMedium = typeof body.utmMedium === "string" ? body.utmMedium.trim() : "";
    const utmCampaign = typeof body.utmCampaign === "string" ? body.utmCampaign.trim() : "";
    const computedSource =
      utmSource ||
      (typeof body.source === "string" && body.source.trim()) ||
      "Direct Website";

    const lead = await createLead({
      name,
      email,
      phone,
      topic: topic || "Stress & Overthinking Reset",
      sessionId: typeof body.sessionId === "string" ? body.sessionId : null,
      preferredTime:
        typeof body.preferredTime === "string" ? body.preferredTime.trim() : "",
      challenge:
        typeof body.challenge === "string" ? body.challenge.trim().slice(0, 600) : "",
      source: computedSource,
      utmSource,
      utmMedium,
      utmCampaign,
      notes: "",
    });

    return NextResponse.json({ ok: true, lead }, { status: 201 });
  } catch (err) {
    console.error("POST /api/leads failed:", err);
    return NextResponse.json(
      { error: "Could not submit your request. Please try again." },
      { status: 500 }
    );
  }
}
