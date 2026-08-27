import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const { searchParams } = new URL(req.url);
  const since = searchParams.get("since");
  const limit = Math.min(Number(searchParams.get("limit") || 100), 200);

  const messages = await db.message.findMany({
    where: {
      userId: user.id,
      ...(since
        ? {
            createdAt: {
              gt: new Date(since),
            },
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  const unreadCount = await db.message.count({
    where: { userId: user.id, isRead: false },
  });

  return NextResponse.json({
    messages: messages.map((m) => ({
      ...m,
      createdAt:
        m.createdAt instanceof Date
          ? m.createdAt.toISOString()
          : new Date(m.createdAt).toISOString(),
    })),
    unreadCount,
    serverTime: new Date().toISOString(),
  });
}
