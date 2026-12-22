"use client";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  AudioLines,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Laptop,
  Mail,
  Menu,
  Minus,
  Music2,
  Pause,
  Phone,
  Play,
  Plus,
  Search,
  ShoppingBag,
  Smartphone,
  Trash2,
  Truck,
  Video,
  Watch,
  X,
} from "lucide-react";
import { Store, Product, Variant, categories, policies } from "./catalog";
const navigation = {
  home: "Home",
  shop: "Shop",
  about: "About",
  contact: "Contact",
};
const path = (key: string) => (key === "home" ? "/" : "/" + key);
const methods = [
  "Kampala delivery",
  "Delivery outside Kampala",
  "Pickup",
];
const methodInfo = [
  "Free delivery in Kampala. You can pay on delivery.",
  "Delivery fees apply across the rest of Uganda. Payment on delivery is not available. Contact us to confirm the fee and payment arrangements.",
  "Contact us to arrange a pickup time and location.",
];
const slides: Record<string, { title: string[]; text: string }> = {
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
const label = (p: Product, v: Variant) =>
  [p.name, v.colour, v.size].filter(Boolean).join(" · ");
const keyOf = (p: Product, v: Variant) => {
  const i = p.variants.indexOf(v);
  return i === 0 ? p.id : `${p.id}-${i}`;
};
const priced = (p: Product) =>
  p.variants.find((v) => v.stock > 0)?.ugx ?? p.variants[0]?.ugx ?? 0;
const stocked = (p: Product) =>
  p.variants.reduce((a, v) => a + v.stock, 0);
function WhatsApp() {
  return (
    <svg width="29" height="29" viewBox="0 0 32 32" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M16 1a14.7 14.7 0 0 0-12.8 22L1 31l8.2-2.1A14.8 14.8 0 1 0 16 1Zm0 2.7A12.1 12.1 0 1 1 9.6 26l-4.8 1.2 1.3-4.7A12.1 12.1 0 0 1 16 3.7Z"
      />
      <path d="M10 8.7q1.5-.5 2 .6l1.5 3q.3.7-1.4 2.3 2 4 6 5.1l1.5-1.9q.3-.5 1.2 0l3.3 1.6q.6 3.8-4.2 4.3C14 23 8 17 8 12q0-2 2-3.3" />
    </svg>
  );
}
function Hero({
  products,
  money,
  open,
}: {
  products: Product[];
  money: (n: number) => string;
  open: (p: Product) => void;
}) {
  const [slide, setSlide] = useState(0),
    [paused, pause] = useState(false);
  const index = slide % products.length;
  const p = products[index];
  const Icon =
    p.category === "Phones"
      ? Smartphone
      : p.category === "PCs & Laptops"
        ? Laptop
        : p.category === "Wearables"
          ? Watch
          : AudioLines;
  const copy = slides[p.category] ?? slides.Accessories;
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setSlide(slide + 1), 12000);
    return () => clearTimeout(t);
  }, [slide, paused]);
  return (
    <section className="hero">
      <div className="stage">
        <div className="copy" key={p.id}>
          <div className="eyebrow">
            <Icon size={24} strokeWidth={2.7} />
            {p.name}
          </div>
          <h1>
            {copy.title[0]}
            <br />
            <span>{copy.title[1]}</span>
          </h1>
          <p>{copy.text}</p>
          <div className="buy">
            <button className="primary" onClick={() => open(p)}>
              Shop Now <ArrowRight size={20} />
            </button>
            <strong>{money(priced(p))}</strong>
          </div>
        </div>
        <div className="art">
          <div className="disc" />
          <div className="orbit" />
          <button key={index} onClick={() => open(p)}>
            <img alt={p.name} src={p.image} />
          </button>
        </div>
        {products.length > 1 && (
          <>
            <div className="dots">
              {products.map((s, i) => (
                <button
                  key={s.id}
                  aria-label={"Show " + s.name}
                  className={i === index ? "active" : ""}
                  onClick={() => setSlide(i)}
                />
              ))}
            </div>
            <div className="controls">
              <button
                aria-label={paused ? "Play" : "Pause"}
                onClick={() => pause(!paused)}
              >
                {paused ? <Play /> : <Pause />}
              </button>
              <button
                aria-label="Previous"
                onClick={() =>
                  setSlide((index + products.length - 1) % products.length)
                }
              >
                <ChevronLeft />
              </button>
              <button aria-label="Next" onClick={() => setSlide(slide + 1)}>
                <ChevronRight />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
export default function Shop({ store, page }: { store: Store; page: string }) {
  const products = store.products.filter((p) => !p.hidden);
  const options = products.flatMap((p) =>
    p.variants.map((v) => ({
      p,
      v,
      key: keyOf(p, v),
      name: label(p, v),
      price: v.ugx,
      limit: v.stock,
    })),
  );
  const [bag, cart] = useState<Record<string, number>>({}),
    [saved, save] = useState<string[]>([]),
    [currency, change] = useState("UGX"),
    [panel, show] = useState(""),
    [query, search] = useState(""),
    [category, filter] = useState("All"),
    [item, view] = useState<Product>(),
    [choice, pick] = useState<Variant>(),
    [method, setMethod] = useState(0),
    [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.luga || "{}");
      cart(data.bag || {});
      save(data.saved || []);
      change(data.currency || "UGX");
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      localStorage.luga = JSON.stringify({ bag, saved, currency });
  }, [bag, saved, currency, ready]);
  useEffect(() => {
    const clamp = (b: Record<string, number>) =>
      Object.fromEntries(
        options
          .filter((o) => b[o.key] > 0 && o.limit > 0)
          .map((o) => [o.key, Math.min(b[o.key], o.limit)]),
      );
    if (ready) cart((b) => clamp(b));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, store]);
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
  }, [panel]);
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
    ...inBag.map((o) => `${bag[o.key]} × ${o.name} — ${money(bag[o.key] * o.price)}`),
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
  function fav(p: Product) {
    const liked = saved.includes(p.id);
    return (
      <button
        className="favorite"
        aria-label={liked ? "Remove from wishlist" : "Save to wishlist"}
        onClick={() =>
          save(liked ? saved.filter((id) => id !== p.id) : [...saved, p.id])
        }
      >
        <Heart
          size={21}
          color={liked ? "#0767eb" : "currentColor"}
          fill={liked ? "#0767eb" : "none"}
        />
      </button>
    );
  }
  const brand = (
    <a className="brand" href="/">
      <img src="/luga.svg" alt="" />
      Luga&nbsp;<span>Gadgets</span>
    </a>
  );
  const links = Object.entries(navigation).map(([k, v]) => (
    <a key={k} className={page === k ? "current" : ""} href={path(k)}>
      {v}
    </a>
  ));
  const policyLinks = Object.entries(policies).map(([k, v]) => (
    <a key={k} href={path(k)}>
      {v}
    </a>
  ));
  const bagContent = count ? (
    <>
      <div>
        {inBag.map((o) => (
          <div className="line" key={o.key}>
            <img src={o.p.image} alt="" />
            <div>
              <b>{o.name}</b>
              <p>{money(o.price * bag[o.key])}</p>
              <div className="quantity">
                <button
                  aria-label="Decrease"
                  onClick={() =>
                    cart({ ...bag, [o.key]: bag[o.key] - 1 })
                  }
                >
                  <Minus />
                </button>
                {bag[o.key]}
                <button
                  aria-label="Increase"
                  disabled={bag[o.key] >= o.limit}
                  onClick={() => add(o.key, o.limit)}
                >
                  <Plus />
                </button>
              </div>
            </div>
            <button
              aria-label="Remove"
              onClick={() => cart({ ...bag, [o.key]: 0 })}
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
      <h3 className="row">
        Subtotal <span>{money(total)}</span>
      </h3>
      <label className="field">
        Delivery or pickup
        <select
          value={method}
          onChange={(e) => setMethod(Number(e.target.value))}
        >
          {methods.map((m, i) => (
            <option key={m} value={i}>
              {m}
            </option>
          ))}
        </select>
      </label>
      <p className="note">{methodInfo[method]}</p>
      <a className="primary green" href={order} target="_blank" rel="noreferrer">
        <WhatsApp />
        Order via WhatsApp
      </a>
      {email && (
        <a className="secondary" href={email}>
          <Mail size={18} /> Order by Email
        </a>
      )}
      <p className="note">
        Send your order request to confirm the final price and availability. No
        payment is taken here.
      </p>
    </>
  ) : (
    <div className="empty">
      <ShoppingBag size={46} />
      <h3>Your bag is empty</h3>
      <a href="/shop">Browse the shop →</a>
    </div>
  );
  const bagBody = (
    <>
      {bagContent}
      <button className="primary disabled" disabled>
        Checkout — Coming soon
      </button>
    </>
  );
  const home = page === "home";
  const featured = products.filter((p) => p.featured && stocked(p));
  const heroSlides = ["Audio", "Phones", "Wearables"]
    .map((c) => featured.find((p) => p.category === c))
    .filter(Boolean) as Product[];
  const listing = products.filter(
    (p) =>
      (page !== "wishlist" || saved.includes(p.id)) &&
      (category === "All" || category === p.category),
  );
  return (
    <>
      <div className="top">
        <div className="wrap row">
          <div>
            <Truck size={17} />
            Free delivery in Kampala{" "}
            <span>· Pay on delivery in Kampala only</span>
          </div>
          <label>
            {currency}
            <ChevronDown size={14} strokeWidth={3} />
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => change(e.target.value)}
            >
              <option>UGX</option>
              <option>USD</option>
            </select>
          </label>
        </div>
      </div>
      <header>
        <div className="wrap row">
          {brand}
          <nav>{links}</nav>
          <div className="tools">
            <button aria-label="Search" onClick={() => show("search")}>
              <Search />
            </button>
            <a aria-label="Wishlist" href="/wishlist">
              <Heart />
              {saved.length > 0 && <i>{saved.length}</i>}
            </a>
            <button aria-label="Shopping bag" onClick={() => show("bag")}>
              <ShoppingBag />
              <i>{count}</i>
            </button>
            <button aria-label="Menu" onClick={() => show("menu")}>
              <Menu />
            </button>
          </div>
        </div>
      </header>
      {home && heroSlides.length > 0 && (
        <Hero products={heroSlides} money={money} open={open} />
      )}
      {["home", "shop", "wishlist"].includes(page) ? (
        <main className="wrap listing">
          <div className="row">
            <h2>
              {home
                ? "Featured Gadgets"
                : page === "shop"
                  ? "Shop"
                  : "Wishlist"}
            </h2>
            {home && (
              <a href="/shop">
                View all <ArrowRight size={18} />
              </a>
            )}
          </div>
          {page === "shop" && (
            <div className="filters">
              {["All", ...categories].map((c) => (
                <button
                  key={c}
                  className={category === c ? "selected" : ""}
                  onClick={() => filter(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          <div className="grid">
            {(home ? (featured.length ? featured : products) : listing).map((p) => (
              <article key={p.id}>
                {fav(p)}
                <button className="photo" onClick={() => open(p)}>
                  <img src={p.image} alt={p.name} />
                </button>
                <small>
                  {p.category} · {stocked(p) ? stocked(p) + " in stock" : "Sold out"}
                </small>
                <h3>
                  <button onClick={() => open(p)}>{p.name}</button>
                </h3>
                <div className="row">
                  <b>{money(priced(p))}</b>
                  <button
                    className="add"
                    aria-label="Add to bag"
                    aria-disabled={!stocked(p)}
                    disabled={!stocked(p)}
                    onClick={() => {
                      const v = p.variants.find((x) => x.stock > 0);
                      if (v) add(keyOf(p, v), v.stock);
                    }}
                  >
                    <Plus />
                  </button>
                </div>
              </article>
            ))}
          </div>
          {!listing.length && page !== "home" && (
            <div className="empty">
              {page === "wishlist"
                ? "Your wishlist is empty."
                : "No products in this category."}
              <p>
                <a href="/shop">Browse all gadgets →</a>
              </p>
            </div>
          )}
        </main>
      ) : (
        <main className="document">
          <h1>
            {policies[page] ||
              (page === "cart"
                ? "Shopping Bag"
                : page === "about"
                  ? "About Luga Gadgets"
                  : "Contact Us")}
          </h1>
          {page === "cart" ? (
            bagBody
          ) : policies[page] ? (
            <p>{store.policies[page]}</p>
          ) : page === "about" ? (
            <div className="split">
              <div>
                <p>
                  We&rsquo;re a gadget shop for people who want technology that
                  fits their day. From a laptop for work to headphones for the
                  commute, we curate phones, PCs, audio gear, wearables and
                  accessories that work well together.
                </p>
                <p>
                  Not sure which model to pick? Tell us how you&rsquo;ll use it
                  and we&rsquo;ll help you compare options.
                </p>
                <a className="primary" href="/contact">
                  Contact Us <ArrowRight size={18} />
                </a>
              </div>
              <img className="feature" src="/pcs.jpg" alt="Luga Gadgets selection" />
            </div>
          ) : (
            <div className="split">
              <div>
                <p>Ask about a gadget, check availability or arrange an order.</p>
                <div className="contacts">
                  <a href="tel:+256775610125">
                    <Phone size={18} /> Call 077-56-10-125
                  </a>
                  {store.phone && (
                    <a href={contact} target="_blank" rel="noreferrer">
                      <WhatsApp /> WhatsApp
                    </a>
                  )}
                  {store.email && (
                    <a href={"mailto:" + store.email}>
                      <Mail size={18} /> {store.email}
                    </a>
                  )}
                  <a
                    href="https://www.tiktok.com/@lugagadgetsug"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Music2 size={18} /> TikTok
                  </a>
                  <a
                    href="https://www.instagram.com/luga_gadgets"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Camera size={18} /> Instagram
                  </a>
                  <a
                    href="https://www.youtube.com/@lugagadgets1508"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Video size={18} /> YouTube
                  </a>
                </div>
                <h3>Delivery &amp; pickup</h3>
                {methods.map((m, i) => (
                  <p className="method" key={m}>
                    <b>{m}:</b> {methodInfo[i]}
                  </p>
                ))}
              </div>
              <img
                className="feature"
                src="/phones.jpg"
                alt="Luga Gadgets selection"
              />
            </div>
          )}
        </main>
      )}
      <footer>
        <div className="wrap">
          <div>
            {brand}
            <p>Kampala, Uganda</p>
          </div>
          <div>
            <b>Explore</b>
            {links}
          </div>
          <div>
            <b>Shopping</b>
            <a href="/wishlist">Wishlist</a>
            <a href="/cart">Cart</a>
            <a href={contact}>WhatsApp</a>
            <a href="/admin">Admin</a>
          </div>
          <div>
            <b>Policies</b>
            {policyLinks}
          </div>
        </div>
        <div className="wrap disclaimer">
          Sample prices · USD 1 = UGX 3,700 (indicative). Confirm current prices
          with Luga Gadgets.
        </div>
      </footer>
      <a
        href={contact}
        className="floating"
        aria-label="WhatsApp"
        target="_blank"
        rel="noreferrer"
      >
        <WhatsApp />
      </a>
      {panel && (
        <div className="overlay" onClick={() => show("")}>
          <aside
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="row">
              <h2>
                {panel === "menu"
                  ? "Menu"
                  : panel === "search"
                    ? "Search"
                    : panel === "bag"
                      ? "Shopping Bag"
                      : "Product details"}
              </h2>
              <button aria-label="Close" onClick={() => show("")}>
                <X />
              </button>
            </div>
            {panel === "bag" ? (
              bagBody
            ) : panel === "menu" ? (
              <div className="menu">
                {links}
                <a href="/cart">Cart ({count})</a>
                <a href="/wishlist">Wishlist</a>
                <b>Policies</b>
                {policyLinks}
              </div>
            ) : panel === "search" ? (
              <>
                <input
                  autoFocus
                  type="search"
                  placeholder="Search gadgets…"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
                {products
                  .filter((p) =>
                    (p.name + " " + p.category)
                      .toLowerCase()
                      .includes(query.trim().toLowerCase()),
                  )
                  .map((p) => (
                    <button className="line" key={p.id} onClick={() => open(p)}>
                      <img src={p.image} alt="" />
                      <div>
                        {p.name}
                        <p>{money(priced(p))}</p>
                      </div>
                    </button>
                  ))}
                <p className="noresults">No gadgets found.</p>
              </>
            ) : (
              item &&
              choice && (
                <>
                  <div className="photo">
                    <img alt={item.name} src={item.image} />
                  </div>
                  <div className="row">
                    <h2>{item.name}</h2>
                    {fav(item)}
                  </div>
                  <p>{item.detail}</p>
                  {[...new Set(item.variants.map((v) => v.colour))].filter(
                    Boolean,
                  ).length > 0 && (
                    <div className="variants">
                      {[...new Set(item.variants.map((v) => v.colour))].map(
                        (c) => (
                          <button
                            key={c}
                            className={choice.colour === c ? "selected" : ""}
                            aria-pressed={choice.colour === c}
                            onClick={() =>
                              pick(
                                item.variants.find(
                                  (v) => v.colour === c && v.stock,
                                ) ||
                                  item.variants.find((v) => v.colour === c)!,
                              )
                            }
                          >
                            {c}
                          </button>
                        ),
                      )}
                    </div>
                  )}
                  {[...new Set(item.variants.map((v) => v.size))].filter(
                    Boolean,
                  ).length > 0 && (
                    <div className="variants">
                      {[...new Set(item.variants.map((v) => v.size))].map(
                        (s) => (
                          <button
                            key={s}
                            className={choice.size === s ? "selected" : ""}
                            aria-pressed={choice.size === s}
                            onClick={() =>
                              pick(
                                item.variants.find(
                                  (v) => v.size === s && v.stock,
                                ) || item.variants.find((v) => v.size === s)!,
                              )
                            }
                          >
                            {s}
                          </button>
                        ),
                      )}
                    </div>
                  )}
                  <p className={choice.stock ? "stock ok" : "stock out"}>
                    {choice.stock
                      ? choice.stock - (bag[keyOf(item, choice)] || 0) +
                        " available"
                      : "Out of stock"}
                  </p>
                  <dl className="specs">
                    {item.specs
                      .split("\n")
                      .filter(Boolean)
                      .map((line) => {
                        const i = line.indexOf(":");
                        return (
                          <div key={line}>
                            <dt>{line.slice(0, i)}</dt>
                            <dd>{line.slice(i + 1).trim()}</dd>
                          </div>
                        );
                      })}
                  </dl>
                  {item.category === "Phones" && (
                    <a className="blue" href="/warranty">
                      6-month phone warranty
                    </a>
                  )}
                  <a className="delivery-link" href="/contact">
                    <Truck size={17} /> Delivery &amp; pickup information{" "}
                    <ArrowRight size={15} />
                  </a>
                  <h3>{money(choice.ugx)}</h3>
                  <button
                    className="primary"
                    disabled={
                      !choice.stock ||
                      bag[keyOf(item, choice)] >= choice.stock
                    }
                    onClick={() => add(keyOf(item, choice), choice.stock)}
                  >
                    {!choice.stock
                      ? "Out of stock"
                      : bag[keyOf(item, choice)] >= choice.stock
                        ? "All stock in bag"
                        : "Add to Bag"}
                  </button>
                </>
              )
            )}
          </aside>
        </div>
      )}
    </>
  );
}
