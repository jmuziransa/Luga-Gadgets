import { readStore } from "@/app/data";
import { siteUrl } from "@/lib/site";
import "@fontsource-variable/manrope";
import "@fontsource-variable/inter";
import "./globals.css";
const title = "Luga Gadgets | Phones, Laptops & Audio in Kampala";
const description = "Shop phones, laptops, audio and accessories in Uganda. Order on WhatsApp, with free delivery in Kampala.";

export async function generateMetadata() {
  const share = (await readStore()).shareImage;
  const image = share ? `/share-image?v=${encodeURIComponent(share.slice(-12))}` : "/og.jpg?v=2";
  return {
  metadataBase: new URL(await siteUrl()),
  title: { default: title, template: "%s | Luga Gadgets" },
  description,
  openGraph: { title, description, siteName: "Luga Gadgets", locale: "en_UG", type: "website", images: [{ url: image, width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image" as const },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  };
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><a href="#main" className="skip">Skip to content</a>
        <div id="main" tabIndex={-1}>{children}</div></body>
    </html>
  );
}
