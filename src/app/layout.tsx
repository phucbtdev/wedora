import type { Metadata } from "next";
import { Allura, Be_Vietnam_Pro, Charm, Cormorant_Garamond, Cormorant_SC, Cormorant_Upright, Dancing_Script, Fraunces, Great_Vibes, Josefin_Sans, Libre_Bodoni, Lora, Noto_Serif_Display, Philosopher, Pinyon_Script, Raleway, Playfair_Display, Playfair_Display_SC, Prata, Spectral, Style_Script, Yeseva_One, Viaoda_Libre } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600"], variable: "--font-be-vietnam" });
const yeseva = Yeseva_One({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-yeseva-one", preload: false });
const cormorant = Cormorant_Garamond({ subsets: ["latin", "vietnamese"], weight: ["500", "600"], style: ["normal", "italic"], variable: "--font-cormorant-garamond", preload: false });
const lora = Lora({ subsets: ["latin", "vietnamese"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-lora-serif", preload: false });
const dancing = Dancing_Script({ subsets: ["latin", "vietnamese"], weight: "700", variable: "--font-dancing-script", preload: false });
const playfair = Playfair_Display({ subsets: ["latin", "vietnamese"], weight: "400", style: ["normal", "italic"], variable: "--font-playfair-display", preload: false });
const greatVibes = Great_Vibes({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-great-vibes-script", preload: false });
const josefin = Josefin_Sans({ subsets: ["latin", "vietnamese"], weight: "600", variable: "--font-josefin-sans", preload: false });
const prata = Prata({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-prata-serif", preload: false });
const styleScript = Style_Script({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-style-script-face", preload: false });
const pinyon = Pinyon_Script({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-pinyon-script", preload: false });
const upright = Cormorant_Upright({ subsets: ["latin", "vietnamese"], weight: "600", variable: "--font-cormorant-upright", preload: false });
const allura = Allura({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-allura-script", preload: false });
const bodoni = Libre_Bodoni({ subsets: ["latin", "vietnamese"], weight: "400", style: "italic", variable: "--font-libre-bodoni", preload: false });
const playfairSc = Playfair_Display_SC({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-playfair-display-sc", preload: false });
const spectral = Spectral({ subsets: ["latin", "vietnamese"], weight: "300", variable: "--font-spectral-light", preload: false });
const fraunces = Fraunces({ subsets: ["latin", "vietnamese"], weight: "300", variable: "--font-fraunces-light", preload: false });
const philosopher = Philosopher({ subsets: ["latin", "vietnamese"], weight: "700", variable: "--font-philosopher-bold", preload: false });
const cormorantSc = Cormorant_SC({ subsets: ["latin", "vietnamese"], weight: "600", variable: "--font-cormorant-sc-semi", preload: false });
const raleway = Raleway({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-raleway-regular", preload: false });
const viaoda = Viaoda_Libre({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-viaoda-libre", preload: false });
const serifDisplay = Noto_Serif_Display({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-noto-serif-display", preload: false });
const charm = Charm({ subsets: ["latin", "vietnamese"], weight: "700", variable: "--font-charm-brush", preload: false });

export const metadata: Metadata = {
  // Zalo và Messenger cần địa chỉ ảnh đầy đủ. Không đặt SITE_URL thì Next.js tự lấy theo Vercel.
  ...(process.env.SITE_URL ? { metadataBase: new URL(process.env.SITE_URL) } : {}),
  title: { default: "Wedora, thiệp cưới online cho hai gia đình", template: "%s | Wedora" },
  description: "Chọn mẫu, điền thông tin nhà trai và nhà gái, gửi link thiệp cưới cho khách qua Zalo.",
  openGraph: { locale: "vi_VN", type: "website", siteName: "Wedora" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={`${beVietnam.variable} ${yeseva.variable} ${cormorant.variable} ${lora.variable} ${dancing.variable} ${playfair.variable} ${greatVibes.variable} ${josefin.variable} ${prata.variable} ${styleScript.variable} ${pinyon.variable} ${upright.variable} ${allura.variable} ${viaoda.variable} ${serifDisplay.variable} ${charm.variable} ${bodoni.variable} ${playfairSc.variable} ${spectral.variable} ${fraunces.variable} ${philosopher.variable} ${cormorantSc.variable} ${raleway.variable}`}>
      <body>{children}</body>
    </html>
  );
}
