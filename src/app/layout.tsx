import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  Noto_Sans_Devanagari,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { LanguageProvider } from "@/components/LanguageProvider";
import { BRAND } from "@/lib/constants";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-noto-devanagari",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${BRAND.name} | ${BRAND.marathiName}`,
    template: `%s | ${BRAND.name}`,
  },
  description: `${BRAND.marathiName} — ${BRAND.description}. Explore animal feed catalogues for Cow, Horses, Goats, Sheep, Hens, and Buffaloes. Contact: ${BRAND.phones.join(", ")}.`,
  keywords: [
    "LALITA PASHU KHADYA BHANDAR",
    "ललिता पशु खाद्य भांडार",
    "पशुखाद्य",
    "पेंड",
    "भुसा",
    "चुनी",
    "animal feed",
    "cattle feed",
    "cow feed",
    "buffalo feed",
    "goat feed",
    "sheep feed",
    "horse feed",
    "poultry feed",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: BRAND.name,
    title: `${BRAND.name} | ${BRAND.marathiName}`,
    description: BRAND.description,
    images: [
      {
        url: "/images/countryside-hero.jpg",
        width: 1200,
        height: 675,
        alt: `${BRAND.name} — lush green countryside pasture`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} | ${BRAND.marathiName}`,
    description: BRAND.description,
    images: ["/images/countryside-hero.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#132a1c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable} ${notoDevanagari.variable}`}
    >
      <body className="min-h-screen bg-ivory-100 text-ink antialiased selection:bg-forest-800 selection:text-ivory-50">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
