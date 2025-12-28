import { Inter } from "next/font/google";
import Providers from "@/components/Providers";
import { getSettingsServer } from "@/lib/firebase-server";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Dinamik metadata - Firebase'den ayarları çeker
export async function generateMetadata() {
  const settings = await getSettingsServer();
  const seo = settings.seo || {};

  return {
    title: seo.siteTitle || "Can Balaman | Full Stack Developer & Gamer",
    description: seo.siteDescription || "Kişisel portfolyo web sitesi. Projelerimi, oynadığım oyunları ve izlediğim filmleri keşfedin.",
    keywords: seo.keywords?.split(',').map(k => k.trim()) || ["developer", "portfolio", "web development"],
    authors: [{ name: "Can Balaman" }],
    manifest: "/manifest.json",
    icons: seo.favicon ? { icon: seo.favicon } : undefined,
    openGraph: {
      title: seo.siteTitle || "Can Balaman | Full Stack Developer & Gamer",
      description: seo.siteDescription || "Kişisel portfolyo web sitesi.",
      type: "website",
      images: seo.ogImage ? [{ url: seo.ogImage, width: 1200, height: 630 }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: seo.siteTitle || "Can Balaman | Full Stack Developer & Gamer",
      description: seo.siteDescription || "Kişisel portfolyo web sitesi.",
      images: seo.ogImage ? [seo.ogImage] : undefined,
    },
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body className={inter.variable}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
