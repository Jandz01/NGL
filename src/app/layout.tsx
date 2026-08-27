import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AnonLink",
  description: "Nhận tin nhắn ẩn danh kèm thông tin thiết bị và nguồn truy cập.",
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
