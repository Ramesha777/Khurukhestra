import type { Metadata } from "next";
import { Barlow_Condensed, Outfit } from "next/font/google";
import { SiteFrame } from "@/components/layout/site-frame";
import { NoticeProvider } from "@/components/notice-popup";
import { Toaster } from "@/components/ui/sonner";
import { site } from "@/lib/site";
import { readSiteCms } from "@/lib/site-cms";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: "%s · Khurukshetra",
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "Khurukshetra",
    "Nepal esports",
    "PUBG Mobile tournament",
    "Free Fire tournament",
    "Valorant Nepal",
    "eFootball",
    "Tekken",
  ],
  openGraph: {
    type: "website",
    locale: "en_NP",
    siteName: site.name,
    title: site.title,
    description: site.description,
    url: site.url,
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const contact = await readSiteCms();
  return (
    <html lang="en" className={`dark ${outfit.variable} ${display.variable}`}>
      <body className="min-h-screen antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[70] focus:rounded-lg focus:bg-red-600 focus:px-3 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <NoticeProvider>
          <SiteFrame contact={contact}>{children}</SiteFrame>
          <Toaster />
        </NoticeProvider>
      </body>
    </html>
  );
}
