import type { Metadata } from "next";
import { Be_Vietnam_Pro, Cormorant_Garamond, Lora, Yeseva_One } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600"], variable: "--font-be-vietnam" });
const yeseva = Yeseva_One({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-yeseva-one" });
const cormorant = Cormorant_Garamond({ subsets: ["latin", "vietnamese"], weight: ["500", "600"], style: ["normal", "italic"], variable: "--font-cormorant-garamond", preload: false });
const lora = Lora({ subsets: ["latin", "vietnamese"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-lora-serif", preload: false });

export const metadata: Metadata = {
  // Zalo và Messenger cần địa chỉ ảnh đầy đủ. Không đặt SITE_URL thì Next.js tự lấy theo Vercel.
  ...(process.env.SITE_URL ? { metadataBase: new URL(process.env.SITE_URL) } : {}),
  title: { default: "Wedora, thiệp cưới online cho hai gia đình", template: "%s | Wedora" },
  description: "Chọn mẫu, điền thông tin nhà trai và nhà gái, gửi link thiệp cưới cho khách qua Zalo.",
  openGraph: { locale: "vi_VN", type: "website", siteName: "Wedora" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={`${beVietnam.variable} ${yeseva.variable} ${cormorant.variable} ${lora.variable}`}>
      <body>{children}</body>
    </html>
  );
}
