import { siteUrl } from "@/lib/site";
import "@fontsource-variable/manrope";
import "@fontsource-variable/inter";
import "./globals.css";
const title = "Luga Gadgets | Phones, Laptops & Audio in Kampala";
const description = "Shop phones, laptops, audio and accessories in Uganda. Order on WhatsApp, with free delivery in Kampala.";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | Luga Gadgets" },
  description,
  openGraph: { title, description, siteName: "Luga Gadgets", locale: "en_UG", type: "website", images: ["/phones.jpg"] },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  icons: { icon: "/luga.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
