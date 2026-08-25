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

## Deploy Cloudflare + D1

Hướng dẫn đầy đủ, có backup, **không mất data local**: xem [`docs/DEPLOY-CLOUDFLARE.md`](docs/DEPLOY-CLOUDFLARE.md).

Tóm tắt:

```bash
npm run db:backup          # backup JSON
npm run d1:create          # tạo D1 (điền database_id vào wrangler.jsonc)
npm run d1:schema:remote   # tạo bảng trên D1
npm run cf:preview         # test runtime Workers
npm run cf:deploy          # deploy khi đã OK
```
