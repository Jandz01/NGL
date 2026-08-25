import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const displayName = String(body.displayName || user.displayName)
    .trim()
    .slice(0, 40);
  const prompt = String(body.prompt || user.prompt).trim().slice(0, 120);
  const db = await getDb();

  const updated = await db.user.update({
    where: { id: user.id },
    data: { displayName, prompt },
    select: {
      id: true,
      username: true,
      displayName: true,
      prompt: true,
    },
  });

  return NextResponse.json({ ok: true, user: updated });
}
