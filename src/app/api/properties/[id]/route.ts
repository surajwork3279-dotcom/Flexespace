import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getPropertyById, updateProperty } from "@/lib/store";
import type { PropertyData } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_IDS = new Set(["sector-44", "udyog-vihar", "residences"]);

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!ALLOWED_IDS.has(id)) {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }
  const property = await getPropertyById(id as PropertyData["id"]);
  if (!property) {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }
  return NextResponse.json({ property });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!ALLOWED_IDS.has(id)) {
    return NextResponse.json(
      { error: "Only the 3 existing properties can be edited." },
      { status: 404 },
    );
  }

  try {
    const payload = (await request.json()) as PropertyData;
    const saved = await updateProperty(id as PropertyData["id"], payload);
    if (!saved) {
      return NextResponse.json(
        { error: "Property not found." },
        { status: 404 },
      );
    }

    revalidatePath("/");
    revalidatePath("/coworking");
    revalidatePath("/coliving");
    revalidatePath("/sector-44");
    revalidatePath("/udyog-vihar");
    revalidatePath("/residences");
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
