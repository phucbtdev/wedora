import type { Metadata } from "next";
import { Be_Vietnam_Pro, Charm, Chonburi, Cormorant_Garamond, Dancing_Script, Great_Vibes, Grenze_Gotisch, Josefin_Sans, Lora, Pacifico, Philosopher, Playfair_Display, Prata, Sansita_Swashed, Style_Script, Yeseva_One } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600"], variable: "--font-be-vietnam" });
const yeseva = Yeseva_One({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-yeseva-one" });
const cormorant = Cormorant_Garamond({ subsets: ["latin", "vietnamese"], weight: ["500", "600"], style: ["normal", "italic"], variable: "--font-cormorant-garamond", preload: false });
const lora = Lora({ subsets: ["latin", "vietnamese"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-lora-serif", preload: false });
const philosopher = Philosopher({ subsets: ["latin", "vietnamese"], weight: "700", variable: "--font-philosopher-sans", preload: false });
const dancing = Dancing_Script({ subsets: ["latin", "vietnamese"], weight: "700", variable: "--font-dancing-script", preload: false });
const playfair = Playfair_Display({ subsets: ["latin", "vietnamese"], weight: "400", style: ["normal", "italic"], variable: "--font-playfair-display", preload: false });
const greatVibes = Great_Vibes({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-great-vibes-script", preload: false });
const grenze = Grenze_Gotisch({ subsets: ["latin", "vietnamese"], weight: "500", variable: "--font-grenze-gotisch", preload: false });
const josefin = Josefin_Sans({ subsets: ["latin", "vietnamese"], weight: "600", variable: "--font-josefin-sans", preload: false });
const chonburi = Chonburi({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-chonburi-display", preload: false });
const pacifico = Pacifico({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-pacifico-script", preload: false });
const prata = Prata({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-prata-serif", preload: false });
const styleScript = Style_Script({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-style-script-face", preload: false });
const charm = Charm({ subsets: ["latin", "vietnamese"], weight: "700", variable: "--font-charm-brush", preload: false });
const sansita = Sansita_Swashed({ subsets: ["latin", "vietnamese"], weight: "600", variable: "--font-sansita-swashed", preload: false });

export const metadata: Metadata = {
  // Zalo và Messenger cần địa chỉ ảnh đầy đủ. Không đặt SITE_URL thì Next.js tự lấy theo Vercel.
  ...(process.env.SITE_URL ? { metadataBase: new URL(process.env.SITE_URL) } : {}),
  title: { default: "Wedora, thiệp cưới online cho hai gia đình", template: "%s | Wedora" },
  description: "Chọn mẫu, điền thông tin nhà trai và nhà gái, gửi link thiệp cưới cho khách qua Zalo.",
  openGraph: { locale: "vi_VN", type: "website", siteName: "Wedora" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={`${beVietnam.variable} ${yeseva.variable} ${cormorant.variable} ${lora.variable} ${philosopher.variable} ${dancing.variable} ${playfair.variable} ${greatVibes.variable} ${grenze.variable} ${josefin.variable} ${chonburi.variable} ${pacifico.variable} ${prata.variable} ${styleScript.variable} ${charm.variable} ${sansita.variable}`}>
      <body>{children}</body>
    </html>
  );
}
