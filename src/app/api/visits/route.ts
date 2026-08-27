import { NextResponse } from "next/server";
import { recordVisit } from "@/lib/record-visit";
import type { ClientHints } from "@/lib/tracking";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const username = String(body.username || "");
    const hints = (body.hints || {}) as ClientHints;

    const result = await recordVisit(username, req.headers, hints);
    if (!result.ok) {
      const status = result.error === "not_found" ? 404 : 400;
      return NextResponse.json({ error: result.error }, { status });
    }

    // skipped: bot | duplicate → không tạo visit mới → dashboard không toast spam
    return NextResponse.json({
      ok: true,
      created: result.created === true,
      skipped: "skipped" in result ? result.skipped : undefined,
      id: "visit" in result && result.visit ? result.visit.id : undefined,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Track visit failed" }, { status: 500 });
  }
}
