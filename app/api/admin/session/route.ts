import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { isMongoConfigured } from "@/lib/db";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json(
    {
      authenticated,
      dbMode: isMongoConfigured() ? "mongodb" : "local-fallback",
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
