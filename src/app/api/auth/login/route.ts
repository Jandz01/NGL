import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  createSession,
  normalizeUsername,
  verifyPassword,
} from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const username = normalizeUsername(String(body.username || ""));
    const password = String(body.password || "");
    const db = await getDb();

    const user = await db.user.findUnique({ where: { username } });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json(
        { error: "Sai username hoặc mật khẩu." },
        { status: 401 }
      );
    }

    await createSession(user.id, user.username);

    return NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Đăng nhập thất bại." }, { status: 500 });
  }
}
