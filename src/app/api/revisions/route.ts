import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { listRevisions } from "@/lib/store";
import type { RevisionEntityType } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_ENTITY_TYPES = new Set<RevisionEntityType>([
  "page",
  "blog",
  "property",
  "settings",
  "redirect",
]);

export async function GET(request: Request) {
  const auth = await requirePermission("revisions:read");
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const rawType = searchParams.get("entityType") as RevisionEntityType | null;
  const entityType =
    rawType && ALLOWED_ENTITY_TYPES.has(rawType) ? rawType : undefined;
  const entityId = searchParams.get("entityId") || undefined;
  const limit = Number(searchParams.get("limit") || 100);

  const revisions = await listRevisions({
    entityType,
    entityId,
    limit: Number.isNaN(limit) ? 100 : limit,
  });

  return NextResponse.json({ ok: true, revisions });
}
