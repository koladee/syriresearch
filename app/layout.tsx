import type { Metadata } from "next";
import "./globals.css";
import { RootShell } from "@/components/root-shell";
import { getSeoBaseUrl } from "@/lib/seo";

const metadataBase = new URL(getSeoBaseUrl());

export const metadata: Metadata = {
  title: "SYRI Research",
  description:
    "SYRI Research Center supports patient intake, clinical study participation, and coordinated research operations.",
  metadataBase,
  openGraph: {
    type: "website",
    siteName: "SYRI Research Center",
    title: "SYRI Research",
    description:
      "SYRI Research Center supports patient intake, clinical study participation, and coordinated research operations.",
    images: [
      {
        url: "/SRCLogoNew.png",
        width: 1200,
        height: 1200,
        alt: "SYRI Research Center logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SYRI Research",
    description:
      "SYRI Research Center supports patient intake, clinical study participation, and coordinated research operations.",
    images: ["/SRCLogoNew.png"],
  },
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body><RootShell>{children}</RootShell></body>
    </html>
  );
}
