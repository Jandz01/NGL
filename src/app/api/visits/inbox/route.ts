import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const visits = await db.visit.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  // Ép ISO string để client luôn parse được thời gian
  return NextResponse.json({
    visits: visits.map((v) => ({
      ...v,
      createdAt:
        v.createdAt instanceof Date
          ? v.createdAt.toISOString()
          : new Date(v.createdAt).toISOString(),
    })),
  });
}
