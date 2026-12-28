import { NextResponse } from "next/server";
import { incrementRedirectHit, listRedirects } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const active = await listRedirects({ activeOnly: true });
    const map: Record<string, { targetUrl: string; statusCode: 301 | 302 }> = {};
    for (const r of active) {
      map[r.sourcePath] = {
        targetUrl: r.targetUrl,
        statusCode: r.statusCode,
      };
    }
    return NextResponse.json(
      { redirects: map },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      },
    );
  } catch (err) {
    console.error("[GET /api/internal/redirects] Error:", err);
    return NextResponse.json({ redirects: {} }, { status: 200 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { sourcePath?: string };
    if (body.sourcePath) {
      await incrementRedirectHit(body.sourcePath);
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
