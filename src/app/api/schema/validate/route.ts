import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { validateSchemaEntities } from "@/lib/seo/schema-validator";
import type { PageSchemaEntity } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await requirePermission("schema:read");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as { entities?: PageSchemaEntity[] };
    const entities = Array.isArray(body.entities) ? body.entities : [];
    const result = validateSchemaEntities(entities);
    return NextResponse.json({ ok: true, ...result });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid validation request payload." },
      { status: 400 },
    );
  }
}
