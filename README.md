# AnonLink — Tin nhắn ẩn danh (kiểu NGL)

Web app Next.js để nhận tin nhắn ẩn danh kèm tracking:

- Thời gian realtime (SSE)
- Lưu trữ tin nhắn + lượt mở link
- Thiết bị, OS + phiên bản, trình duyệt
- Loại mạng (4G / Wi‑Fi / Ethernet nếu trình duyệt hỗ trợ)
- Nguồn mở link: Instagram / Facebook / Threads / TikTok / ...
- Vị trí gần đúng theo IP (và GPS nếu người gửi cho phép)
- Fingerprint để nhận biết cùng một thiết bị gửi nhiều tin

> **Lưu ý quan trọng:** Instagram / Facebook / Threads **không** gửi `@username` khi ai đó bấm link. App chỉ nhận diện được **nền tảng**, không lấy được tên tài khoản MXH trừ khi họ tự nhập hoặc đăng nhập OAuth.

## Chạy local

```bash
cd anon-link
npm install
npx prisma migrate dev
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000)

1. Đăng ký tài khoản → nhận link `/u/username`
2. Chia sẻ link lên story IG/FB/Threads
3. Vào **Dashboard** xem tin + chi tiết tracking realtime

## Biến môi trường

File `.env`:

```
DATABASE_URL="file:./dev.db"
AUTH_SECRET="doi-thanh-chuoi-bi-mat-dai"
```

## Online (đã deploy)

- App: https://anon-link.evisasaigon.workers.dev
- DB: Cloudflare D1 `anon-link-db` (trống, sẵn sàng đăng ký mới)

## Deploy Cloudflare + D1

Hướng dẫn đầy đủ: [`docs/DEPLOY-CLOUDFLARE.md`](docs/DEPLOY-CLOUDFLARE.md)

```bash
npm run db:backup
npm run cf:deploy
```

> Runtime production dùng **D1 SQL thuần** (nhẹ, fit Cloudflare Free 3MB). Local vẫn dùng SQLite file qua `better-sqlite3`.
