import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const { id } = await context.params;
  const message = await db.message.findFirst({
    where: { id, userId: user.id },
  });

  if (!message) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const updated = await db.message.update({
    where: { id },
    data: { isRead: true },
  });

  return NextResponse.json({ ok: true, message: updated });
}
