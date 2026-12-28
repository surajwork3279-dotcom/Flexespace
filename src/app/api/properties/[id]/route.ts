import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import {
  createRevision,
  getPropertyById,
  recordAuditLog,
  updateProperty,
} from "@/lib/store";
import type { PropertyData } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_IDS = new Set(["sector-32", "udyog-vihar", "residences"]);

function normalizePropertyId(rawId: string): PropertyData["id"] | null {
  if (rawId === "sector-44") return "sector-32";
  if (ALLOWED_IDS.has(rawId)) return rawId as PropertyData["id"];
  return null;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const normalized = normalizePropertyId(id);
  if (!normalized) {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }
  const property = await getPropertyById(normalized);
  if (!property) {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }
  return NextResponse.json({ property });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requirePermission("properties:write");
  if (auth.errorResponse || !auth.user) return auth.errorResponse!;

  const { id } = await context.params;
  const normalized = normalizePropertyId(id);
  if (!normalized) {
    return NextResponse.json(
      { error: "Only the 3 existing properties can be edited." },
      { status: 404 },
    );
  }

  try {
    const previous = await getPropertyById(normalized);
    const payload = (await request.json()) as PropertyData;
    const saved = await updateProperty(normalized, payload);
    if (!saved) {
      return NextResponse.json(
        { error: "Property not found." },
        { status: 404 },
      );
    }

    if (previous) {
      await createRevision({
        entityType: "property",
        entityId: saved.id,
        snapshot: saved,
        changeSummary: `Updated property "${saved.name}"`,
        actor: auth.user,
      });
    }
    await recordAuditLog({
      user: auth.user,
      action: "update_property",
      entityType: "property",
      entityId: saved.id,
      details: { name: saved.name },
    });

    revalidatePath("/");
    revalidatePath("/coworking");
    revalidatePath("/coworking/sector-32");
    revalidatePath("/coworking/udyog-vihar");
    revalidatePath("/coliving");
    revalidatePath("/coliving/sushant-lok-phase1");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, property: saved });
  } catch (err) {
    console.error(`[PUT /api/properties/${id}] Failed to save property:`, err);
    return NextResponse.json(
      { error: "Failed to save property updates." },
      { status: 500 },
    );
  }
}
