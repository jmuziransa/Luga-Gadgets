"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
} from "lucide-react";
import { policies } from "@/app/catalog";
import { useStore } from "./context";
import { navigation, path, priced } from "./helpers";
import ProductDetail from "./product-detail";
import CartBody from "./cart-body";

// The slide-over drawers: shopping bag, mobile menu, search and product
// details, all sharing one overlay.
export default function Drawers() {
  const {
    store,
    products,
    panel,
    show,
    query,
    search,
    count,
    item,
    choice,
    money,
    open,
  } = useStore();

  useEffect(() => {
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") show("");
    }
    document.body.style.overflow = panel ? "hidden" : "";
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", close);
    };
  }, [panel, show]);

  // Move focus into the drawer, keep it there, and give it back on close.
  useEffect(() => {
    if (!panel) return;
    const opener = document.activeElement as HTMLElement | null;
    const box = document.querySelector<HTMLElement>('.overlay aside')!;
    const items = () => [...box.querySelectorAll<HTMLElement>("a[href],button:not(:disabled),input,select")];
    (box.querySelector("input") ?? items()[0])?.focus();
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const list = items(), edge = e.shiftKey ? list[0] : list.at(-1);
      if (document.activeElement === edge) {
        e.preventDefault();
        (e.shiftKey ? list.at(-1) : list[0])?.focus();
      }
    };
    window.addEventListener("keydown", trap);
    return () => {
      window.removeEventListener("keydown", trap);
      opener?.focus();
    };
  }, [panel, show]);

  const pathname = usePathname();
  const isOpen = !!panel;
  useEffect(() => show(""), [pathname, show]);
  useEffect(() => {
    if (!isOpen) return;
    history.pushState({ ...history.state, drawer: true }, "");
    const back = () => show("");
    window.addEventListener("popstate", back);
    return () => {
      window.removeEventListener("popstate", back);
      if (history.state?.drawer) history.back();
    };
  }, [isOpen, show]);

  if (!panel) return null;

  const q = query.trim().toLowerCase();
  const found = q ? products.filter((p) => `${p.name} ${p.category} ${p.specs}`.toLowerCase().includes(q)) : [];

  return (
    <div className="overlay" onClick={() => show("")}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={panel === "product" ? "Product details" : panel}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="row">
          <h2>
            {panel === "menu"
              ? "Menu"
              : panel === "search"
                ? "Search"
                : panel === "bag"
                  ? "Cart"
                  : "Product details"}
          </h2>
          <button aria-label="Close" onClick={() => show("")}>
            <X />
          </button>
        </div>
        {panel === "bag" ? (
          <>
            <CartBody />
            <button className="primary disabled" disabled>
              Checkout — Coming soon
            </button>
          </>
        ) : panel === "menu" ? (
          <div className="menu" onClick={(e) => (e.target as HTMLElement).closest("a")?.getAttribute("href") === pathname && show("")}>
            {Object.entries(navigation).map(([k, v]) => (
              <Link key={k} href={path(k)}>
                {v}
              </Link>
            ))}
            <Link href="/cart">Cart ({count})</Link>
            <Link href="/wishlist">Wishlist</Link>
            <b>Policies</b>
            {Object.entries(policies).map(([k, v]) => (
              <Link key={k} href={path(k)}>
                {store.policyTitles?.[k] || v}
              </Link>
            ))}
          </div>
        ) : panel === "search" ? (
          <>
            <input
              type="search"
              placeholder="Search gadgets…"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            {found.length ? (
              found.map((p) => (
                  <button
                    className="line"
                    key={p.id}
                    onClick={() => open(p)}
                  >
                    <img src={p.image} alt="" />
                    <div>
                      {p.name}
                      <p>{money(priced(p))}</p>
                    </div>
                  </button>
                ))
            ) : (
              <p className="noresults">{q ? "No gadgets found." : "Type to search."}</p>
            )}
          </>
        ) : (
          item && <ProductDetail key={item.id} item={item} initial={choice} />
        )}
      </aside>
    </div>
  );
}
