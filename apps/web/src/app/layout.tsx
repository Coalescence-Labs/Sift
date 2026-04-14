import type { Metadata } from "next";
import { Commissioner } from "next/font/google";
import "./globals.css";

const commissioner = Commissioner({
  variable: "--font-commissioner",
  subsets: ["latin"],
  display: "swap",
  axes: ["slnt", "FLAR"],
});

export const metadata: Metadata = {
  title: "Sift | Find your next home in SF",
  description: "AI-assisted home discovery across official and curated listing feeds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={commissioner.variable}>
      <body>{children}</body>
    </html>
  );
}
