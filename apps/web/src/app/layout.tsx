import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Transport Exchange: Find trucks and loads across India",
    template: "%s · Transport Exchange",
  },
  description:
    "Find a truck for your goods anywhere in India. Compare transporters and prices, and contact them directly. Free for customers, agencies and drivers.",
};

export const viewport: Viewport = {
  themeColor: "#1f4fd1",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={inter.variable}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
