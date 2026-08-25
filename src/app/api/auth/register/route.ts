import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  createSession,
  hashPassword,
  normalizeUsername,
} from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const username = normalizeUsername(String(body.username || ""));
    const password = String(body.password || "");
    const displayName = String(body.displayName || username).trim().slice(0, 40);
    const db = await getDb();

    if (username.length < 3 || username.length > 24) {
      return NextResponse.json(
        { error: "Username phải từ 3–24 ký tự (a-z, 0-9, ., _)." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Mật khẩu phải có ít nhất 6 ký tự." },
        { status: 400 }
      );
    }

    const existing = await db.user.findUnique({ where: { username } });
    if (existing) {
      return NextResponse.json(
        { error: "Username này đã được dùng." },
        { status: 409 }
      );
    }

    const user = await db.user.create({
      data: {
        username,
        displayName: displayName || username,
        passwordHash: await hashPassword(password),
      },
    });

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
    return NextResponse.json({ error: "Đăng ký thất bại." }, { status: 500 });
  }
}
