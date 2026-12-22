"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Product, Store, Variant } from "@/app/catalog";
import { keyOf, methods, stocked } from "./helpers";

type Panel = "" | "menu" | "search" | "bag" | "product";

type Option = {
  p: Product;
  v: Variant;
  key: string;
  name: string;
  price: number;
  limit: number;
};

type StoreValue = {
  store: Store;
  products: Product[];
  categories: string[];
  options: Option[];
  bag: Record<string, number>;
  cart: (b: Record<string, number> | ((b: Record<string, number>) => Record<string, number>)) => void;
  saved: string[];
  save: (ids: string[]) => void;
  currency: string;
  change: (c: string) => void;
  panel: Panel;
  show: (p: Panel) => void;
  query: string;
  search: (q: string) => void;
  category: string;
  filter: (c: string) => void;
  item?: Product;
  choice?: Variant;
  pick: (v: Variant) => void;
  method: number;
  setMethod: (m: number) => void;
  money: (n: number) => string;
  inBag: Option[];
  count: number;
  total: number;
  orderText: string;
  order: string;
  email: string;
  contact: string;
  whatsapp: (text: string) => string;
  open: (p: Product) => void;
  add: (key: string, limit: number) => void;
  featured: Product[];
};

const StoreCtx = createContext<StoreValue | null>(null);

// Holds every piece of shared storefront state (bag, wishlist, currency,
// drawers, product picker) so pages and components stay in sync across
// client-side navigations.
export function StoreProvider({
  store,
  children,
}: {
  store: Store;
  children: ReactNode;
}) {
  const products = store.products.filter((p) => !p.hidden);
  const categories = store.categories;
  const options = products.flatMap((p) =>
    p.variants.map((v) => ({
      p,
      v,
      key: keyOf(p, v),
      name: [p.name, v.colour, v.size].filter(Boolean).join(" · "),
      price: v.ugx,
      limit: v.stock,
    })),
  );
  const [bag, cart] = useState<Record<string, number>>({}),
    [saved, save] = useState<string[]>([]),
    [currency, change] = useState("UGX"),
    [panel, show] = useState<Panel>(""),
    [query, search] = useState(""),
    [category, filter] = useState("All"),
    [item, view] = useState<Product>(),
    [choice, pick] = useState<Variant>(),
    [method, setMethod] = useState(0),
    [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.luga || "{}");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      cart(data.bag || {});
      // eslint-disable-next-line react-hooks/set-state-in-effect
      save(data.saved || []);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      change(data.currency || "UGX");
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready)
      localStorage.luga = JSON.stringify({ bag, saved, currency });
  }, [bag, saved, currency, ready]);

  // Keeps bag quantities within the stock the catalog currently reports
  // (drops sold-out items and trims over-quantities after admin changes).
  useEffect(() => {
    const clamp = (b: Record<string, number>) =>
      Object.fromEntries(
        options
          .filter((o) => b[o.key] > 0 && o.limit > 0)
          .map((o) => [o.key, Math.min(b[o.key], o.limit)]),
      );
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (ready) cart((b) => clamp(b));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, store]);

  const money = (n: number) =>
    currency === "UGX"
      ? "UGX " + n.toLocaleString("en-US")
      : "USD " +
        (n / 3700).toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
  const inBag = options.filter((o) => bag[o.key] > 0);
  const count = inBag.reduce((a, o) => a + bag[o.key], 0);
  const total = inBag.reduce((a, o) => a + o.price * bag[o.key], 0);
  const whatsapp = (text: string) =>
    "https://wa.me/" + store.phone + "?text=" + encodeURIComponent(text);
  const contact = whatsapp("Hello Luga Gadgets! I have a question.");
  const orderText = [
    "Hello Luga Gadgets,",
    "I'd like to order:",
    ...inBag.map(
      (o) => `${bag[o.key]} × ${o.name} — ${money(bag[o.key] * o.price)}`,
    ),
    "Subtotal: " + money(total),
    "Order method: " + methods[method],
    "Please confirm availability, final price, payment and " +
      (method === 2 ? "pickup details" : "delivery fees") +
      ".",
  ].join("\n");
  const order = whatsapp(orderText);
  const email =
    store.email &&
    "mailto:" +
      store.email +
      "?subject=" +
      encodeURIComponent("Order inquiry") +
      "&body=" +
      encodeURIComponent(orderText);

  function open(p: Product) {
    view(p);
    pick(p.variants.find((v) => v.stock > 0) || p.variants[0]);
    show("product");
  }
  function add(key: string, limit: number) {
    if (limit <= 0 || (bag[key] || 0) >= limit) return;
    cart({ ...bag, [key]: (bag[key] || 0) + 1 });
    show("bag");
  }

  const activeCategory =
    category === "All" || categories.includes(category) ? category : "All";
  const featured = products.filter((p) => p.featured && stocked(p));

  return (
    <StoreCtx.Provider
      value={{
        store,
        products,
        categories,
        options,
        bag,
        cart,
        saved,
        save,
        currency,
        change,
        panel,
        show,
        query,
        search,
        category: activeCategory,
        filter,
        item,
        choice,
        pick,
        method,
        setMethod,
        money,
        inBag,
        count,
        total,
        orderText,
        order,
        email,
        contact,
        whatsapp,
        open,
        add,
        featured,
      }}
    >
      {children}
    </StoreCtx.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore must be used within <StoreProvider>");
  return ctx;
}
