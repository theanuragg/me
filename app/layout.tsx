import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://anurag.me"),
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
