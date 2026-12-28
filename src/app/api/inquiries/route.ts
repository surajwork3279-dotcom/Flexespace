import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { createInquiry, listInquiries } from "@/lib/store";
import type { InquirySource } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requirePermission("inquiries:read");
  if (auth.errorResponse) return auth.errorResponse;

  const inquiries = await listInquiries();
  return NextResponse.json({ ok: true, inquiries });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      source?: string;
      name?: string;
      email?: string;
      phone?: string;
      notes?: string;
    };

    const source: InquirySource =
      body.source === "careers" ? "careers" : "partner";
    const name = (body.name || "").trim();
    const email = (body.email || "").trim();
    const phone = (body.phone || "").trim();
    const notes = (body.notes || "").trim();

    if (!name) {
      return NextResponse.json(
        { ok: false, error: "Please enter your name." },
        { status: 400 },
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 },
      );
    }
    if (!phone || phone.replace(/\D/g, "").length < 7) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid phone number." },
        { status: 400 },
      );
    }

    const saved = await createInquiry({
      source,
      name,
      email,
      phone,
      notes,
    });

    return NextResponse.json(
      { ok: true, id: saved.id, inquiry: saved },
      { status: 201 },
    );
  } catch (err) {
    console.error("[POST /api/inquiries] Failed to save inquiry:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to submit your inquiry right now." },
      { status: 500 },
    );
  }
}
