import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const appTitle = "智健導航 | Hong Kong AI Healthcare & Insurance Guide";
const appDescription =
  "A Hong Kong-focused healthcare and insurance navigation assistant for safe care routing, coverage education, and human escalation. It does not replace doctors, insurers, or licensed advisers.";

export const metadata: Metadata = {
  title: {
    default: appTitle,
    template: `%s | ${appTitle}`,
  },
  description: appDescription,
  applicationName: "智健導航",
  category: "healthcare education",
  keywords: [
    "Hong Kong healthcare",
    "AI healthcare guide",
    "insurance navigation",
    "care routing",
    "VHIS education",
    "香港醫療導航",
    "保險教育",
  ],
  openGraph: {
    title: appTitle,
    description: appDescription,
    locale: "zh_HK",
    alternateLocale: ["en_HK"],
    siteName: "智健導航",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: appTitle,
    description: appDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant-HK" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
