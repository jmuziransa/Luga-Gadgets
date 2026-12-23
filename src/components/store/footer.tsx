"use client";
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
          <p>Kampala, Uganda</p>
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
          <Link href="/admin">Admin</Link>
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
        Sample prices · USD 1 = UGX 3,700 (indicative). Confirm current prices
        with Luga Gadgets.
      </div>
    </footer>
  );
}

export function FloatingWhatsApp() {
  const { contact } = useStore();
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
