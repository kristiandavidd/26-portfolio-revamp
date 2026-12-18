import type { Metadata } from "next";
import {
  Barlow,
  Fjalla_One,
  Share_Tech_Mono,
} from "next/font/google";
import { getGeneralSettings } from "@repo/db";
import "./globals.css";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const fjallaOne = Fjalla_One({
  variable: "--font-fjalla-one",
  subsets: ["latin"],
  weight: "400",
});

const shareTechMono = Share_Tech_Mono({
  variable: "--font-share-tech-mono",
  subsets: ["latin"],
  weight: "400",
});

export async function generateMetadata(): Promise<Metadata> {
  const general = await getGeneralSettings().catch(() => null);

  return {
    title: "Content panel · Kristian David",
    description: "Manage the portfolio, assets and messages.",
    robots: { index: false, follow: false },
    icons: { icon: general?.favicons.manage ?? "/favicon.ico" },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${barlow.variable} ${fjallaOne.variable} ${shareTechMono.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
