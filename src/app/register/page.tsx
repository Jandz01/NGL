"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, displayName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng ký thất bại");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Không kết nối được server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
      <Link href="/" className="mb-8 text-sm text-[var(--muted)]">
        ← Về trang chủ
      </Link>
      <div className="card p-6">
        <h1 className="mb-1 text-2xl font-black">Tạo link ẩn danh</h1>
        <p className="mb-6 text-sm text-[var(--muted)]">
          Link của bạn sẽ là{" "}
          <span className="font-semibold text-white">
            /u/{username || "username"}
          </span>
        </p>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm text-[var(--muted)]">Username link</label>
            <input
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="vd: sonnguyen"
              required
              minLength={3}
              maxLength={24}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-[var(--muted)]">Tên hiển thị</label>
            <input
              className="input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="vd: Sơn"
              maxLength={40}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-[var(--muted)]">Mật khẩu</label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          {error && <p className="text-sm text-rose-300">{error}</p>}
          <button className="btn btn-primary w-full" disabled={loading}>
            {loading ? "Đang tạo..." : "Tạo tài khoản"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-[var(--muted)]">
          Đã có tài khoản?{" "}
          <Link href="/login" className="font-semibold text-white">
            Đăng nhập
          </Link>
        </p>
      </div>
    </main>
  );
}
