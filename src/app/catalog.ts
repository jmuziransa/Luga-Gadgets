export const policies: Record<string, string> = {
  warranty: "Warranty Policy",
  shipping: "Shipping Policy",
  returns: "Returns & Refunds",
  privacy: "Privacy Policy",
  terms: "Terms & Conditions",
};
export const categories = [
  "Phones",
  "PCs & Laptops",
  "Audio",
  "Wearables",
  "Accessories",
];
export type Variant = {
  colour: string;
  size: string;
  ugx: number;
  stock: number;
};
export type Product = {
  id: string;
  name: string;
  category: string;
  detail: string;
  specs: string;
  image: string;
  featured: boolean;
  hidden: boolean;
  publishAt?: string;
  warranty?: number;
  discount?: number;
  variants: Variant[];
};
export type Store = {
  phone: string;
  email: string;
  categories: string[];
  policies: Record<string, string>;
  policyTitles?: Record<string, string>;
  callPhone?: string;
  rate?: number;
  phoneCategories?: string[];
  warranties?: Record<string, number>;
  shareImage?: string;
  hero?: HeroSlide[];
  products: Product[];
};
const product = (
  id: string,
  name: string,
  category: string,
  detail: string,
  specs: string,
  featured: boolean,
  variants: [string, string, number, number][],
): Product => ({
  id,
  name,
  category,
  detail,
  specs,
  featured,
  hidden: false,
  image: `/${id}.webp`,
  variants: variants.map(([colour, size, ugx, stock]) => ({
    colour,
    size,
    ugx,
    stock,
  })),
});
export const initial: Store = {
  ...settingsOf(null),
  phone: "256779238211",
  email: "lugagadgets@gmail.com",
  categories: [...categories],
  policies: {
    warranty:
      "Our warranty lasts six months from the date of purchase and applies to phones only. PCs, audio products and accessories are not covered.\n\nTo request support, contact Luga Gadgets with proof of purchase, your phone model and a description of the issue.",
    shipping:
      "Delivery is free in Kampala. Pay on delivery is available in Kampala only.\n\nFor locations outside Kampala, please confirm delivery availability, fees and timing with us on WhatsApp before ordering.",
    returns:
      "Contact us on WhatsApp if you received an incorrect or faulty item. Include your proof of purchase and a description of the issue. Please confirm the return arrangements with our team before sending an item back.",
    privacy:
      "Your shopping bag and wishlist are stored in your browser. When you order via WhatsApp, the products and total are included in a draft message. We use the information you send to respond to your request and arrange your purchase.",
    terms:
      "All prices are listed in Ugandan shillings. Other currencies are estimates. Sending an order request does not complete a purchase. Please confirm stock, final price, payment and delivery with Luga Gadgets via WhatsApp.",
  } as Record<string, string>,
  products: [
    product(
      "phones",
      "iPhone 16 Pro",
      "Phones",
      "6.3-inch Super Retina XDR display, A18 Pro chip and a 48 MP camera system.",
      `Display: 6.3″ Super Retina XDR OLED
Refresh rate: Up to 120 Hz
Chip: Apple A18 Pro
Rear cameras: 48 MP Fusion, 48 MP ultra wide, 12 MP telephoto
Optical zoom: 5× telephoto
Connector: USB-C
Water resistance: IP68`,
      true,
      [
        ["Desert Titanium", "128 GB", 3696300, 4],
        ["Desert Titanium", "256 GB", 4066300, 2],
        ["Black Titanium", "128 GB", 3696300, 0],
        ["Black Titanium", "256 GB", 4066300, 3],
      ],
    ),
    product(
      "pcs",
      "MacBook Pro 14″",
      "PCs & Laptops",
      "M4 chip, 16 GB unified memory and 512 GB SSD storage, with a Liquid Retina XDR display.",
      `Display: 14.2″ Liquid Retina XDR
Resolution: 3024 × 1964
Chip: Apple M4
Memory: 16 GB
Storage: 512 GB SSD
Ports: Thunderbolt 4, HDMI, SDXC, MagSafe 3`,
      true,
      [["", "", 5916300, 5]],
    ),
    product(
      "audio",
      "Sony WH-1000XM5",
      "Audio",
      "Wireless over-ear headphones with active noise cancellation, multipoint connection and up to 30 hours of battery life.",
      `Design: Closed-back, over-ear
Driver: 30 mm
Noise control: Active noise cancellation and ambient sound
Connectivity: Bluetooth 5.2, 3.5 mm wired
Battery: Up to 30 hours with ANC
Weight: Approx. 250 g`,
      true,
      [
        ["Black", "", 1294963, 3],
        ["Silver", "", 1294963, 0],
      ],
    ),
    product(
      "watch",
      "Apple Watch Ultra 2",
      "Wearables",
      "49 mm titanium case, precision dual-frequency GPS and an orange band for everyday adventures.",
      `Case: 49 mm titanium
Display: Always-On Retina OLED
Processor: Apple S9 SiP
Positioning: Dual-frequency GPS
Water resistance: 100 m
Battery: Up to 36 hours of normal use`,
      true,
      [["", "", 2956300, 5]],
    ),
    product(
      "accessories",
      "DualSense Controller",
      "Accessories",
      "Wireless controller with haptic feedback and adaptive triggers for PS5. Also compatible with PC.",
      `Feedback: Haptic vibration and adaptive triggers
Connection: Bluetooth and USB-C
Audio: Built-in microphone, 3.5 mm jack
Compatibility: PS5, PC (features vary by game)`,
      false,
      [["", "", 258963, 5]],
    ),
    product(
      "buds",
      "AirPods Pro 2",
      "Audio",
      "In-ear wireless earbuds with active noise cancellation, adaptive audio and a USB-C charging case.",
      `Chip: Apple H2
Noise control: ANC, transparency and adaptive audio
Connectivity: Bluetooth 5.3
Case: MagSafe with USB-C
Playback: Up to 6 hours per charge`,
      true,
      [["", "", 921300, 5]],
    ),
    product(
      "mouse",
      "Logitech MX Master 3S",
      "Accessories",
      "Ergonomic wireless mouse with quiet clicks, an 8,000 DPI optical sensor and fast magnetic scrolling.",
      `Sensor: Darkfield high precision
Sensitivity: 200–8,000 DPI
Buttons: 7
Connectivity: Bluetooth LE, Logi Bolt
Charging: USB-C`,
      false,
      [["", "", 369963, 5]],
    ),
    product(
      "galaxy",
      "Samsung Galaxy S24",
      "Phones",
      "Compact 6.2-inch AMOLED display, 50 MP wide camera and all-day performance.",
      `Display: 6.2″ Dynamic AMOLED 2X
Refresh rate: Up to 120 Hz
Cameras: 50 MP main, 12 MP ultra wide, 10 MP telephoto
Battery: 4,000 mAh typical
Water resistance: IP68`,
      false,
      [
        ["Cobalt Violet", "128 GB", 2959963, 2],
        ["Onyx Black", "128 GB", 2959963, 4],
        ["Onyx Black", "256 GB", 3181963, 1],
      ],
    ),
  ],
};
export function slugifyCategory(name: string) {
  return (
    name
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "category"
  );
}

export function isSafeImageUrl(url: string) {
  return /^(https:\/\/[^\s]+|\/(?!\/)[\w.~%\-/]+)$/.test(url);
}

// Repairs older or malformed stored content so every consumer can rely on the
// full Store shape (in particular, stores saved before categories were
// editable do not have a `categories` field yet).
export type HeroSlide = { id: string; title: string; accent: string; text: string; active?: boolean };

export const validDate = (value: unknown) =>
  typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : undefined;

// Picks a product for each automatic slide: a new category first, best sellers first.
export function resolveHero(slides: HeroSlide[] | undefined, products: Product[], orders: string[]) {
  const blank: HeroSlide = { id: "", title: "", accent: "", text: "" };
  const list = slides?.length ? slides : [blank, blank, blank];
  const sales = (p: Product) => orders.filter((o) => o.includes(p.name)).length;
  const ranked = products
    .filter((p) => p.variants.some((v) => v.stock > 0))
    .sort((a, b) => sales(b) - sales(a) || Number(b.featured) - Number(a.featured));
  const active = list.filter((s) => s.active !== false);
  const chosen = new Set(active.map((s) => s.id));
  const used = new Set<string>();
  return active.flatMap((slide) => {
    let product = products.find((p) => p.id === slide.id);
    const automatic = !product;
    if (!product) {
      const covered = new Set(products.filter((p) => used.has(p.id) || chosen.has(p.id)).map((p) => p.category));
      const free = ranked.filter((p) => !used.has(p.id) && !chosen.has(p.id));
      product = free.find((p) => !covered.has(p.category)) ?? free[0];
    }
    if (!product || (automatic && used.has(product.id))) return [];
    used.add(product.id);
    // A headline written for an unavailable product would not suit its stand-in.
    return [{ ...(slide.id && automatic ? blank : slide), id: product.id }];
  });
}

export function normalizeStore(value: unknown): Store {
  const titles = (value as Partial<Store> | null)?.policyTitles;
  const content = normalizeContent(value);
  // Saved stores may still point at the old sample photos with white boxes.
  content.products = content.products.map((p) => ({ ...p, image: p.image.replace(/^\/(phones|pcs|audio|accessories|watch|buds|galaxy|mouse)\.jpg$/, "/$1.webp") }));
  return { ...content, policyTitles: titles, hero: (value as Partial<Store> | null)?.hero, ...settingsOf(value) };
}

function normalizeContent(value: unknown): Store {
  const raw =
    value && typeof value === "object" ? (value as Partial<Store>) : {};
  const seen = new Set<string>();
  const custom = (Array.isArray(raw.categories) ? raw.categories : [])
    .filter((c): c is string => typeof c === "string")
    .map((c) => c.trim())
    .filter((c) => {
      const key = c.toLowerCase();
      if (!c || c.length > 40 || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 60);
  const categoryList = custom.length ? custom : [...categories];
  const rawProducts = Array.isArray(raw.products) ? raw.products : [];
  const products: Product[] = rawProducts
    .filter((p): p is Product => !!p && typeof p === "object")
    .map((p) => ({
      id:
        typeof p.id === "string" && p.id.trim()
          ? p.id
          : crypto.randomUUID(),
      name: typeof p.name === "string" ? p.name : "",
      category:
        typeof p.category === "string" && categoryList.includes(p.category)
          ? p.category
          : categoryList[0],
      detail: typeof p.detail === "string" ? p.detail : "",
      specs: typeof p.specs === "string" ? p.specs : "",
      image: typeof p.image === "string" ? p.image : "",
      featured: !!p.featured,
      hidden: !!p.hidden,
      warranty: months(p.warranty),
      discount: discountOf(p.discount),
      publishAt: validDate(p.publishAt),
      variants: Array.isArray(p.variants) && p.variants.length
        ? p.variants.map((v) => ({
            colour: typeof v?.colour === "string" ? v.colour : "",
            size: typeof v?.size === "string" ? v.size : "",
            ugx: Number.isFinite(Number(v?.ugx)) ? Number(v.ugx) : 0,
            stock: Number.isFinite(Number(v?.stock)) ? Number(v.stock) : 0,
          }))
        : [{ colour: "", size: "", ugx: 0, stock: 0 }],
    }));
  const rawPolicies =
    raw.policies && typeof raw.policies === "object" ? raw.policies : {};
  return {
    phone: typeof raw.phone === "string" ? raw.phone : initial.phone,
    email: typeof raw.email === "string" ? raw.email : initial.email,
    categories: categoryList,
    policies: Object.fromEntries(
      Object.keys(initial.policies).map((key) => [
        key,
        typeof rawPolicies[key] === "string"
          ? rawPolicies[key]
          : initial.policies[key],
      ]),
    ),
    products: products.length ? products : initial.products,
  };
}

export const isLive = (p: Product) =>
  !p.hidden && !(p.publishAt && Date.parse(p.publishAt) > Date.now());

// Matches "Phones", "Smartphones" or "Mobiles", so renaming keeps phone features.
export const isPhone = (category: string) =>
  /phone|mobile/i.test(category) && !/head|ear|micro|accessor/i.test(category);

export function settingsOf(value: unknown) {
  const v = (value ?? {}) as Partial<Store>;
  const phones = Array.isArray(v.phoneCategories) ? v.phoneCategories.map(String) : ["Phones"];
  return {
    warranties: Object.fromEntries(
      v.warranties ? Object.entries(v.warranties).map(([c, m]) => [c, months(m) ?? 0]) : phones.map((c) => [c, 6]),
    ) as Record<string, number>,
    shareImage: String(v.shareImage ?? "").startsWith("/api/uploads/") ? String(v.shareImage) : "",
    callPhone: String(v.callPhone ?? "256775610125").replace(/\D/g, "").slice(0, 15),
    rate: Number(v.rate) >= 100 && Number(v.rate) <= 100000 ? Number(v.rate) : 3700,
    phoneCategories: phones,
  };
}

// Whole months from 0 to 120; undefined means "not set".
export function months(value: unknown) {
  if (value === undefined || value === null || value === "" || !Number.isFinite(Number(value))) return undefined;
  return Math.min(120, Math.max(0, Math.round(Number(value))));
}

export const warrantyFor = (store: Store, p: Product) => p.warranty ?? store.warranties?.[p.category] ?? 0;

// Percentage off, 1 to 90. Anything else means no discount.
export function discountOf(value: unknown) {
  const n = Math.round(Number(value));
  return n >= 1 && n <= 90 ? n : undefined;
}

// What the shopper pays, rounded to the nearest UGX 100 when discounted.
export const salePrice = (p: { discount?: number }, ugx: number) =>
  p.discount ? Math.round((ugx * (100 - p.discount)) / 10000) * 100 : ugx;
