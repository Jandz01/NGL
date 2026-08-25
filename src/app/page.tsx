import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export default async function HomePage() {
  const user = await getCurrentUser();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 py-8">
      <header className="mb-12 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff4fd8] to-[#7c5cff] text-lg font-black">
            A
          </div>
          <div>
            <div className="text-lg font-extrabold tracking-tight">AnonLink</div>
            <div className="text-xs text-[var(--muted)]">Tin nhắn ẩn danh + tracking</div>
          </div>
        </div>
        <div className="flex gap-2">
          {user ? (
            <Link href="/dashboard" className="btn btn-primary">
              Vào hộp thư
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

      <section className="grid gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-center">
        <div>
          <div className="badge mb-4">Kiểu NGL · Realtime · Device Spy</div>
          <h1 className="mb-4 text-4xl font-black leading-tight md:text-5xl">
            Ai đang để ý bạn?
            <span className="block bg-gradient-to-r from-[#ff4fd8] to-[#7c5cff] bg-clip-text text-transparent">
              Biết khi họ nhắn.
            </span>
          </h1>
          <p className="mb-8 max-w-xl text-base leading-relaxed text-[var(--muted)]">
            Tạo link ẩn danh, đăng lên Instagram / Facebook / Threads. Mỗi tin nhắn lưu kèm
            thời gian realtime, thiết bị, phiên bản hệ điều hành, loại mạng, nguồn nền tảng
            và vị trí gần đúng.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href={user ? "/dashboard" : "/register"} className="btn btn-primary">
              {user ? "Mở dashboard" : "Tạo link miễn phí"}
            </Link>
            <a href="#features" className="btn btn-ghost">
              Xem tính năng
            </a>
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-sm font-semibold">Preview tin nhắn</div>
            <span className="badge badge-live">
              <span className="pulse-dot" /> Live
            </span>
          </div>
          <div className="space-y-3">
            {[
              {
                text: "Hôm nay bạn dễ thương quá 😳",
                meta: "Instagram · iPhone · 4G · TP.HCM",
              },
              {
                text: "Tớ theo dõi story của cậu lâu rồi...",
                meta: "Threads · Android 14 · Wi‑Fi · Hà Nội",
              },
              {
                text: "Có muốn đi cà phê không?",
                meta: "Facebook · Windows · Ethernet · Đà Nẵng",
              },
            ].map((item) => (
              <div
                key={item.text}
                className="rounded-2xl border border-white/5 bg-black/30 p-4"
              >
                <div className="mb-2 text-sm leading-relaxed">{item.text}</div>
                <div className="text-xs text-[var(--muted)]">{item.meta}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="mt-16 grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Realtime inbox",
            desc: "Tin mới hiện ngay trên dashboard, có đồng hồ thời gian thực.",
          },
          {
            title: "Device & network spy",
            desc: "OS, phiên bản, trình duyệt, loại máy, mạng 4G/Wi‑Fi/Ethernet.",
          },
          {
            title: "Nguồn IG / FB / Threads",
            desc: "Tự nhận diện nền tảng người ấy mở link — không lấy được @username tự động.",
          },
        ].map((f) => (
          <div key={f.title} className="card p-5">
            <h3 className="mb-2 text-lg font-bold">{f.title}</h3>
            <p className="text-sm leading-relaxed text-[var(--muted)]">{f.desc}</p>
          </div>
        ))}
      </section>

      <footer className="mt-auto pt-16 text-center text-xs text-[var(--muted)]">
        AnonLink · Lưu ý: Instagram/Facebook/Threads không gửi @username khi bấm link.
        App ghi nhận nền tảng + thiết bị + vị trí gần đúng.
      </footer>
    </main>
  );
}
