# Deploy AnonLink lên Cloudflare + D1 (không mất data)

Tài liệu này hướng dẫn set up **chuẩn**, theo đúng stack bạn đã dùng ở Evisa (`OpenNext` + `D1`).

> **Lưu ý tên “Pages”:** Cloudflare hiện khuyến nghị deploy Next.js bằng **Workers + OpenNext** (không còn `@cloudflare/next-on-pages`). Database vẫn là **D1**, domain custom gắn được như Pages. Đây là đường đúng năm 2026.

---

## Nguyên tắc an toàn (quan trọng)

1. **Local SQLite (`prisma/dev.db`) luôn được giữ** — không xóa, không ghi đè.
2. D1 là database **riêng trên Cloudflare**. Chỉ copy data khi **bạn** chạy lệnh import.
3. Chưa tạo D1 / chưa deploy cho đến khi bạn chủ động làm các bước bên dưới.
4. Mỗi bước có checkpoint: nếu lỗi thì dừng, local vẫn chạy bình thường bằng `npm run dev`.

Backup local đã có sẵn (ví dụ):

```text
backups/anon-link-backup-....json
```

Tạo backup mới bất cứ lúc nào:

```bash
cd C:\Users\ADMIN\anon-link
npm run db:backup
npm run db:backup-sql
```

---

## Kiến trúc sau khi lên Cloudflare

| Thành phần | Local (hiện tại) | Cloudflare |
|---|---|---|
| App | `next dev` | OpenNext Worker |
| DB | `prisma/dev.db` (SQLite file) | **D1** `anon-link-db` |
| Auth secret | `.env` / `.dev.vars` | `wrangler secret` |
| 👀 Presence | bảng `Presence` | cùng schema D1 |
| Realtime SSE | có | có (client tự reconnect nếu Worker timeout) |

Code đã dual-mode: `getDb()` dùng D1 trên CF, dùng file SQLite khi local.

---

## Checklist tổng

- [ ] B0. Backup local
- [ ] B1. Đăng nhập Cloudflare CLI
- [ ] B2. Tạo D1 + điền `database_id`
- [ ] B3. Apply schema lên D1 (remote)
- [ ] B4. (Tuỳ chọn) Import data local → D1
- [ ] B5. Set `AUTH_SECRET` production
- [ ] B6. Preview local bằng Workers runtime
- [ ] B7. Deploy
- [ ] B8. Gắn domain + kiểm tra tính năng

---

## B0 — Backup local (bắt buộc trước mọi thứ)

```bash
cd C:\Users\ADMIN\anon-link
npm run db:backup
npm run db:backup-sql
```

Xác nhận có file trong `backups/`. **Không xóa** `prisma/dev.db`.

---

## B1 — Đăng nhập Wrangler

```bash
npx wrangler login
```

Mở trình duyệt, chọn đúng account Cloudflare (nên dùng account đã có Evisa nếu muốn quản lý chung).

Kiểm tra:

```bash
npx wrangler whoami
```

---

## B2 — Tạo database D1

```bash
npm run d1:create
```

Hoặc:

```bash
npx wrangler d1 create anon-link-db
```

Output sẽ có dạng:

```text
[[d1_databases]]
binding = "DB"
database_name = "anon-link-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

**Bạn làm tay:** mở `wrangler.jsonc`, thay:

```jsonc
"database_id": "REPLACE_WITH_D1_DATABASE_ID"
```

bằng `database_id` vừa tạo.

> Chưa có `database_id` thật thì **đừng** chạy deploy / execute remote.

---

## B3 — Tạo bảng trên D1 (schema)

### 3.1 Thử local D1 trước (an toàn)

```bash
npm run d1:schema:local
```

### 3.2 Apply lên D1 remote (production DB)

```bash
npm run d1:schema:remote
```

Lệnh này chỉ tạo bảng trống trên Cloudflare, **không đụng** `prisma/dev.db`.

---

## B4 — Import data local sang D1 (tuỳ chọn)

Chỉ làm khi muốn mang user/tin nhắn/visits local lên cloud.

```bash
npm run db:backup-sql
```

Sẽ tạo `backups/import-....sql`. Rồi:

```bash
npx wrangler d1 execute anon-link-db --remote --file=backups/import-YYYY....sql
```

Kiểm tra số row:

```bash
npx wrangler d1 execute anon-link-db --remote --command="SELECT COUNT(*) AS users FROM User; SELECT COUNT(*) AS messages FROM Message; SELECT COUNT(*) AS visits FROM Visit;"
```

Nếu import sai: có thể xóa bảng trên D1 rồi apply schema lại — **local vẫn còn**.

---

## B5 — Secret production

Tạo secret mạnh (khác local):

```bash
npx wrangler secret put AUTH_SECRET
```

Dán 1 chuỗi dài ≥ 32 ký tự. Enter.

(Các biến public khác có thể thêm vào `wrangler.jsonc` → `vars` sau.)

---

## B6 — Preview bằng runtime Workers (trước khi public)

```bash
npm run cf:preview
```

Mở URL local Wrangler in ra. Test:

1. Đăng ký / đăng nhập
2. Mở `/u/username` → có visit + ISP
3. Dashboard có toast 👀 + mắt đang xem
4. Gửi tin → inbox realtime

Nếu fail ở bước này: **chưa deploy**. Local `npm run dev` vẫn dùng được.

---

## B7 — Deploy

Khi preview OK:

```bash
npm run cf:deploy
```

Sẽ ra URL dạng:

```text
https://anon-link.<subdomain>.workers.dev
```

---

## B8 — Domain + kiểm tra cuối

Trong Cloudflare Dashboard → Workers & Pages → `anon-link` → Settings → Domains:

- Gắn domain (vd `link.yourdomain.com`)
- Bật HTTPS

Checklist tính năng sau deploy:

| Tính năng | Kỳ vọng |
|---|---|
| Đăng ký / login | Cookie session hoạt động (HTTPS) |
| Gửi tin ẩn danh | Lưu vào D1 |
| Tracking ISP (VNPT…) | Có trên tin/visit mới |
| Nguồn IG/FB/Chrome/Safari | Có |
| 👀 đang xem | Có (bảng Presence trên D1) |
| Toast khi mở link | Có trên dashboard đang mở |
| Data local | Vẫn nằm trong `prisma/dev.db` + `backups/` |

---

## Dev hàng ngày sau khi đã có Cloudflare

| Việc | Lệnh |
|---|---|
| Code local nhanh (SQLite file) | `npm run dev` |
| Test đúng runtime CF | `npm run cf:preview` |
| Deploy | `npm run cf:deploy` |
| Backup local | `npm run db:backup` |
| Xem D1 remote | `npx wrangler d1 execute anon-link-db --remote --command="SELECT * FROM User LIMIT 5;"` |

> `npm run dev` **luôn** dùng `prisma/dev.db`. Không dùng D1 trống trong lúc code thường ngày.  
> Chỉ khi muốn ép Next dev + D1 local: `set USE_D1_LOCAL=1` rồi chạy `npm run d1:schema:local` trước.

---

## Những thứ KHÔNG làm trừ khi bạn yêu cầu

- Không xóa `prisma/dev.db`
- Không `DROP` D1 production nếu chưa backup
- Không đổi `AUTH_SECRET` production khi đang có user (sẽ logout hết session)
- Không migrate schema D1 bằng `prisma migrate deploy` trực tiếp (D1 dùng SQL trong `prisma/d1-migrations/`)

Khi schema Prisma đổi sau này:

1. `npm run db:migrate` (local)
2. Viết file SQL mới trong `prisma/d1-migrations/`
3. `npx wrangler d1 execute anon-link-db --remote --file=...`

---

## Troubleshooting nhanh

### `REPLACE_WITH_D1_DATABASE_ID`
Chưa điền `database_id` ở B2.

### Prisma / adapter lỗi trên CF
Chạy lại:

```bash
npx prisma generate
npm run cf:build
```

### SSE bị ngắt
Bình thường với Worker timeout; dashboard EventSource sẽ reconnect. Presence/eyes vẫn cập nhật qua heartbeat 15s.

### ISP hiện `null` trên localhost CF preview
IP local/private. Trên domain public sẽ ra VNPT/Viettel/FPT đúng hơn.

---

## Trạng thái repo hiện tại

Đã chuẩn bị sẵn trong code (chưa deploy):

- `wrangler.jsonc` — Worker + binding D1
- `open-next.config.ts`
- `prisma/d1-migrations/0001_init.sql`
- `getDb()` dual local/D1
- Presence lưu DB (không phụ thuộc RAM isolate)
- Scripts backup JSON + SQL
- `npm run cf:preview` / `cf:deploy`

**Bước tiếp theo của bạn:** chạy **B0 → B1 → B2** rồi nhắn lại `database_id` (hoặc bảo mình điền giúp) trước khi làm B3–B7.
