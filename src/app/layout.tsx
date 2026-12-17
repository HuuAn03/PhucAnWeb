import type { Metadata } from "next";
import {
  Be_Vietnam_Pro,
  Bricolage_Grotesque,
  Fraunces,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  variable: "--font-bricolage",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PhucAnHouse — Nguồn hàng dụng cụ gia dụng sỉ cho đại lý",
    template: "%s | PhucAnHouse",
  },
  description:
    "Kho sỉ dụng cụ gia dụng PhucAnHouse: đồ bếp, lưu trữ thực phẩm, tổ chức nhà cửa và vệ sinh với giá sỉ minh bạch, quy cách đóng thùng rõ ràng.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${bricolageGrotesque.variable} ${fraunces.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-porcelain text-charcoal font-sans selection:bg-sage/20 selection:text-forest">
        {children}
      </body>
    </html>
  );
}
