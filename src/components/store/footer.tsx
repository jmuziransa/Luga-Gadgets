"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { policies } from "@/app/catalog";
import { useStore } from "./context";
import { navigation, path } from "./helpers";
import { WhatsApp } from "./icons";

export function Footer() {
  const { contact, store } = useStore();
  return (
    <footer>
      <div className="wrap">
        <div>
          <Link className="brand" href="/">
            <img src="/luga.svg" alt="" />
            Luga&nbsp;<span>Gadgets</span>
          </Link>
          <p>Phones, laptops, audio and accessories in Kampala, Uganda.</p>
          {store.categories.filter((c) => (store.warranties?.[c] ?? 0) > 0).map((c) => (
            <p key={c}>{store.warranties?.[c]}-month warranty on {c}.</p>
          ))}
          {store.callPhone && <a href={`tel:+${store.callPhone}`}>Calls: +{store.callPhone}</a>}
          {store.email && <a href={`mailto:${store.email}`}>{store.email}</a>}
        </div>
        <div>
          <b>Explore</b>
          {Object.entries(navigation).map(([key, text]) => (
            <Link key={key} href={path(key)}>
              {text}
            </Link>
          ))}
        </div>
        <div>
          <b>Shopping</b>
          <Link href="/wishlist">Wishlist</Link>
          <Link href="/cart">Cart</Link>
          <a href={contact}>WhatsApp</a>
        </div>
        <div>
          <b>Policies</b>
          {Object.entries(policies).map(([key, title]) => (
            <Link key={key} href={path(key)}>
              {store.policyTitles?.[key] || title}
            </Link>
          ))}
        </div>
      </div>
      <div className="wrap disclaimer">
        © {new Date().getFullYear()} Luga Gadgets. USD prices are estimates at USD 1 = UGX {(store.rate || 3700).toLocaleString("en-US")}.
      </div>
    </footer>
  );
}

export function FloatingWhatsApp() {
  const path = usePathname();
  const { contact } = useStore();
  if (path === "/cart" || path.startsWith("/product/")) return null;
  return (
    <a
      href={contact}
      className="floating"
      aria-label="WhatsApp"
      target="_blank"
      rel="noreferrer"
    >
      <WhatsApp />
    </a>
  );
}
