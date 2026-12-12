import { NextResponse } from "next/server";
import { getProperties } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const properties = await getProperties();
  return NextResponse.json({ properties });
}
