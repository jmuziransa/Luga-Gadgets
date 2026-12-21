"use client";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  AudioLines,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Laptop,
  Menu,
  Minus,
  Pause,
  Play,
  Plus,
  Search,
  ShoppingBag,
  Smartphone,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { Store, Product, categories, policies } from "./catalog";
const navigation = {
  home: "Home",
  shop: "Shop",
  about: "About",
  contact: "Contact",
};
const path = (key: string) => (key === "home" ? "/" : "/" + key);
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
  const slides = products.slice(0, 3);
  const index = slide % slides.length;
  const p = slides[index];
  const Icon =
    p.category === "Phones"
      ? Smartphone
      : p.category === "PCs"
        ? Laptop
        : AudioLines;
  const copy =
    p.category === "Audio"
      ? ["Feel Every", "Beat."]
      : p.category === "Phones"
        ? ["Capture", "More."]
        : ["Power Your", "Day."];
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
            {copy[0]}
            <br />
            <span>{copy[1]}</span>
          </h1>
          <p>{p.description}</p>
          <div className="buy">
            <button className="primary" onClick={() => open(p)}>
              Shop Now <ArrowRight size={20} />
            </button>
            <strong>{money(p.price)}</strong>
          </div>
        </div>
        <div className="art">
          <div className="disc" />
          <div className="orbit" />
          <button key={index} onClick={() => open(p)}>
            <img alt={p.name} src={p.image} />
          </button>
        </div>
        {slides.length > 1 && (
          <>
            <div className="dots">
              {slides.map((s, i) => (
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
                  setSlide((index + slides.length - 1) % slides.length)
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
  const { products } = store;
  const [bag, cart] = useState<Record<string, number>>({}),
    [saved, save] = useState<string[]>([]),
    [currency, change] = useState("UGX"),
    [panel, show] = useState(""),
    [query, search] = useState(""),
    [category, filter] = useState("All"),
    [item, view] = useState<Product>(),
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
    if (ready) localStorage.luga = JSON.stringify({ bag, saved, currency });
  }, [bag, saved, currency, ready]);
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
    currency +
    " " +
    (currency === "UGX" ? n : Math.round(n / 3700)).toLocaleString("en-US");
  const inBag = products.filter((p) => bag[p.id] > 0);
  const count = inBag.reduce((a, p) => a + bag[p.id], 0);
  const total = inBag.reduce((a, p) => a + p.price * bag[p.id], 0);
  const whatsapp = (text: string) =>
    "https://wa.me/" + store.phone + "?text=" + encodeURIComponent(text);
  const contact = whatsapp("Hello Luga Gadgets! I have a question.");
  const order = whatsapp(
    [
      "Hello Luga Gadgets! I would like to order:",
      ...inBag.map(
        (p) => `${bag[p.id]} × ${p.name} — ${money(bag[p.id] * p.price)}`,
      ),
      "Total: " + money(total),
    ].join("\n"),
  );
  function open(p: Product) {
    view(p);
    show("product");
  }
  function add(p: Product) {
    cart({ ...bag, [p.id]: (bag[p.id] || 0) + 1 });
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
      <img src="/logo.png" alt="" />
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
        {inBag.map((p) => (
          <div className="line" key={p.id}>
            <img src={p.image} alt="" />
            <div>
              <b>{p.name}</b>
              <p>{money(p.price * bag[p.id])}</p>
              <div className="quantity">
                <button
                  aria-label="Decrease"
                  onClick={() => cart({ ...bag, [p.id]: bag[p.id] - 1 })}
                >
                  <Minus />
                </button>
                {bag[p.id]}
                <button
                  aria-label="Increase"
                  onClick={() => cart({ ...bag, [p.id]: bag[p.id] + 1 })}
                >
                  <Plus />
                </button>
              </div>
            </div>
            <button
              aria-label="Remove"
              onClick={() => cart({ ...bag, [p.id]: 0 })}
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
      <h3 className="row">
        Total <span>{money(total)}</span>
      </h3>
      <a
        className="primary green"
        href={order}
        target="_blank"
        rel="noreferrer"
      >
        <WhatsApp />
        Order via WhatsApp
      </a>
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
      {home && <Hero products={products} money={money} open={open} />}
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
            {listing.slice(0, home ? 4 : undefined).map((p) => (
              <article key={p.id}>
                {fav(p)}
                <button className="photo" onClick={() => open(p)}>
                  <img src={p.image} alt={p.name} />
                </button>
                <small>{p.category}</small>
                <h3>
                  <button onClick={() => open(p)}>{p.name}</button>
                </h3>
                <div className="row">
                  <b>{money(p.price)}</b>
                  <button
                    className="add"
                    aria-label="Add to bag"
                    onClick={() => add(p)}
                  >
                    <Plus />
                  </button>
                </div>
              </article>
            ))}
          </div>
          {!listing.length && (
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
            <>
              <p>
                Luga Gadgets is a Kampala gadget shop for phones, PCs, audio and
                accessories. Browse online and order directly with our team on
                WhatsApp.
              </p>
              <p>
                Delivery is free within Kampala, where you can also pay on
                delivery.
              </p>
              <a className="primary" href="/shop">
                Shop Now <ArrowRight />
              </a>
            </>
          ) : (
            <>
              <p>
                Need help choosing a gadget or placing an order? Talk to our
                team in Kampala, Uganda.
              </p>
              <a className="primary green" href={contact}>
                <WhatsApp />
                Chat on WhatsApp {store.phone && "+" + store.phone}
              </a>
            </>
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
          </div>
          <div>
            <b>Policies</b>
            {policyLinks}
          </div>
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
                        <p>{money(p.price)}</p>
                      </div>
                    </button>
                  ))}
                <p className="noresults">No gadgets found.</p>
              </>
            ) : (
              item && (
                <>
                  <div className="photo">
                    <img alt={item.name} src={item.image} />
                  </div>
                  <div className="row">
                    <h2>{item.name}</h2>
                    {fav(item)}
                  </div>
                  <p>{item.description}</p>
                  {item.category === "Phones" && (
                    <a className="blue" href="/warranty">
                      6-month phone warranty
                    </a>
                  )}
                  <h3>{money(item.price)}</h3>
                  <button className="primary" onClick={() => add(item)}>
                    Add to Bag <ShoppingBag size={20} />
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
