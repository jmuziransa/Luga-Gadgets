import "@fontsource-variable/manrope";
import "@fontsource-variable/inter";
import "./globals.css";
export const metadata = {
  title: "Luga Gadgets — Shop Phones, PCs, Audio & Accessories",
  description: "Shop gadgets in Uganda with free delivery in Kampala.",
  icons: { icon: "/logo.png" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
