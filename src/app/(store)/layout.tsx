import { readPublicStore } from "@/app/data";
import { StoreProvider } from "@/components/store/context";
import { Header, TopBar } from "@/components/store/chrome";
import { FloatingWhatsApp, Footer } from "@/components/store/footer";
import Track from "@/components/store/track";
import Drawers from "@/components/store/drawers";

export const dynamic = "force-dynamic";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = await readPublicStore();
  return (
    <div className="storefront">
      <StoreProvider store={store}>
        <TopBar />
        <Header />
        {children}
        <Footer />
        <FloatingWhatsApp />
        <Drawers />
        <Track />
      </StoreProvider>
    </div>
  );
}
