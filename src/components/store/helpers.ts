import { salePrice, type Product, type Variant } from "@/app/catalog";

export const navigation = {
  home: "Home",
  shop: "Shop",
  about: "About",
  contact: "Contact",
};

export const path = (key: string) => (key === "home" ? "/" : "/" + key);

export const methods = [
  "Kampala delivery",
  "Delivery outside Kampala",
  "Pickup",
];

export const methodInfo = [
  "Free delivery in Kampala. You can pay on delivery.",
  "Delivery fees apply across the rest of Uganda. Payment on delivery is not available. Contact us to confirm the fee and payment arrangements.",
  "Contact us to arrange a pickup time and location.",
];

export const slides: Record<string, { title: string[]; text: string }> = {
  Audio: {
    title: ["Feel Every", "Beat."],
    text: "Wireless noise-canceling headphones",
  },
  Phones: {
    title: ["Capture", "More."],
    text: "Pro performance. Stunning detail.",
  },
  Wearables: {
    title: ["Go Even", "Further."],
    text: "Precision tracking for every adventure",
  },
  "PCs & Laptops": {
    title: ["Power Your", "Day."],
    text: "Serious performance in a portable frame.",
  },
  Accessories: {
    title: ["Upgrade Your", "Setup."],
    text: "Accessories that complete your kit.",
  },
};

export const label = (p: Product, v: Variant) =>
  [p.name, v.colour, v.size].filter(Boolean).join(" · ");

export const keyOf = (p: Product, v: Variant) => {
  const i = p.variants.indexOf(v);
  return i === 0 ? p.id : `${p.id}-${i}`;
};

// Price before any discount, then the price actually charged.
export const listed = (p: Product) =>
  p.variants.find((v) => v.stock > 0)?.ugx ?? p.variants[0]?.ugx ?? 0;
export const priced = (p: Product) => salePrice(p, listed(p));

export const stocked = (p: Product) =>
  p.variants.reduce((a, v) => a + v.stock, 0);

// Lets phones download a smaller copy through the Next.js image optimiser.
export const responsive = (src: string, sizes: string) =>
  src.startsWith("/")
    ? { sizes, srcSet: [256, 384, 640, 1080].map((w) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75 ${w}w`).join(", ") }
    : {};
