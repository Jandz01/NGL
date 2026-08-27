import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { Eye, Link2, Shield, MessageSquare } from "@/components/Icons";

export default async function HomePage() {
  const user = await getCurrentUser();

  return (
    <main className="shell min-h-dvh py-8">
      <header className="mb-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent)] text-sm font-bold text-white">
            A
          </div>
          <div>
            <div className="text-base font-semibold tracking-tight">AnonLink</div>
            <div className="text-xs text-[var(--color-muted)]">Tin nhắn ẩn danh</div>
          </div>
        </div>
        <div className="flex gap-2">
          {user ? (
            <Link href="/dashboard" className="btn btn-primary">
              Hộp thư
            </Link>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost">
                Đăng nhập
              </Link>
              <Link href="/register" className="btn btn-primary">
                Tạo link
              </Link>
            </>
          )}
        </div>
      </header>

      <section className="mx-auto max-w-2xl text-center">
        <div className="badge badge-accent mb-5">Ẩn danh · Realtime · Device clues</div>
        <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-5xl">
          Ai đang để ý bạn?
        </h1>
        <p className="mx-auto mb-8 max-w-xl text-[var(--color-muted)]">
          Tạo một link, đăng story. Mỗi lần ai đó mở link — dù chưa gửi tin — bạn đều
          thấy thiết bị, nguồn và nhà mạng.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href={user ? "/dashboard" : "/register"} className="btn btn-primary">
            {user ? "Mở hộp thư" : "Tạo link miễn phí"}
          </Link>
          {!user && (
            <Link href="/login" className="btn btn-ghost">
              Đã có tài khoản
            </Link>
          )}
        </div>
      </section>

      <section className="mt-16 grid gap-4 md:grid-cols-3">
        {[
          {
            icon: Link2,
            title: "Một link duy nhất",
            desc: "Chia sẻ lên IG / FB / Threads. Ai mở cũng được ghi nhận.",
          },
          {
            icon: Eye,
            title: "Theo dõi khi mở",
            desc: "Không cần gửi tin. Vào link là có visit + mắt đang xem.",
          },
          {
            icon: Shield,
            title: "Clues rõ ràng",
            desc: "ISP, thiết bị, trình duyệt, nền tảng — gọn trong dashboard.",
          },
        ].map((item) => (
          <div key={item.title} className="card p-5">
            <item.icon className="mb-3 h-5 w-5 text-[var(--color-accent)]" aria-hidden />
            <h2 className="mb-1 text-base font-semibold">{item.title}</h2>
            <p className="text-sm text-[var(--color-muted)]">{item.desc}</p>
          </div>
        ))}
      </section>

      <section className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <MessageSquare className="h-4 w-4 text-[var(--color-accent)]" aria-hidden />
            Preview inbox
          </div>
          <span className="badge badge-live">Live</span>
        </div>
        <div className="divide-y divide-[var(--color-border)]">
          {[
            { text: "Hôm nay bạn dễ thương quá", meta: "Instagram · VNPT · iPhone" },
            { text: "Tớ theo dõi story lâu rồi…", meta: "Threads · Viettel · Android" },
          ].map((row) => (
            <div key={row.text} className="px-5 py-4 text-left">
              <div className="mb-1 text-sm">{row.text}</div>
              <div className="text-xs text-[var(--color-muted)]">{row.meta}</div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
