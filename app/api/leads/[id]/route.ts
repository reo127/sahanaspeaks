import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteLead, updateLead, type LeadStatus } from "@/lib/db";

const VALID_STATUSES: LeadStatus[] = ["new", "contacted", "enrolled", "archived"];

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
    const body = (await request.json()) as { status?: string; notes?: string };
    const patch: { status?: LeadStatus; notes?: string } = {};

    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status as LeadStatus)) {
        return NextResponse.json({ error: "Invalid status" }, { status: 400 });
      }
      patch.status = body.status as LeadStatus;
    }
    if (typeof body.notes === "string") {
      patch.notes = body.notes.slice(0, 1000);
    }

    const updated = await updateLead(id, patch);
    if (!updated) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }
    return NextResponse.json({ lead: updated });
  } catch (err) {
    console.error("PATCH /api/leads/[id] failed:", err);
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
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
    const deleted = await deleteLead(id);
    if (!deleted) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/leads/[id] failed:", err);
    return NextResponse.json({ error: "Failed to delete lead" }, { status: 500 });
  }
}
