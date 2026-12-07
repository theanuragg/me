import "./globals.css";
import type { Metadata } from "next";

const SITE_URL = "https://" + "theaanuragg" + ".vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Anurag's Homepage",
    template: "%s",
  },
  description:
    "Anurag Singh writes deep technical teardowns on Solana performance, systems architecture, security research, payment boundaries, DevOps, and infrastructure.",
  applicationName: "Anurag's Homepage",
  authors: [{ name: "Anurag Singh", url: "/" }],
  creator: "Anurag Singh",
  publisher: "Anurag Singh",
  referrer: "strict-origin-when-cross-origin",
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Anurag's Homepage",
    title: "Anurag's Homepage",
    description:
      "Deep technical teardowns on security boundaries, Solana performance, systems architecture, and DevOps.",
    images: [
      {
        url: "/og/default-card.jpg",
        width: 1200,
        height: 628,
        alt: "Anurag's Homepage",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@theanuragg",
    creator: "@theanuragg",
    title: "Anurag's Homepage",
    description:
      "Deep technical teardowns on security boundaries, Solana performance, systems architecture, and DevOps.",
    images: ["/og/default-card.jpg"],
  },
  other: {
    "theme-color": "#ffffff",
    "og:site_name": "Anurag's Homepage",
  },
};

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const siteOverride = process.env.NEXT_PUBLIC_SITE_URL;
if (siteOverride) {
  metadata.metadataBase = new URL(siteOverride);
} else if (productionHost) {
  metadata.metadataBase = new URL("https://" + productionHost);
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}