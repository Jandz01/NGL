import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AnonLink — Tin nhắn ẩn danh",
  description:
    "Nhận tin nhắn ẩn danh kèm thông tin thiết bị, nguồn truy cập và vị trí gần đúng theo thời gian thực.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
