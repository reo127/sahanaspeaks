import { NextResponse } from "next/server";
import { getPublicSiteData } from "@/lib/db";

export async function GET() {
  try {
    const data = await getPublicSiteData();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("GET /api/public failed:", err);
    return NextResponse.json(
      { error: "Unable to load site data" },
      { status: 500 }
    );
  }
}
