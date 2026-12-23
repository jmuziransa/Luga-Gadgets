"use client";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, Truck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "./context";
import { navigation, path } from "./helpers";

export function TopBar() {
  const { currency, change } = useStore();
  return (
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
  );
}

export function Header() {
  const { count, show } = useStore();
  const pathname = usePathname();
  return (
    <header>
      <div className="wrap row">
        <Link className="brand" href="/">
          <img src="/luga.svg" alt="" />
          Luga&nbsp;<span>Gadgets</span>
        </Link>
        <nav>
          {Object.entries(navigation).map(([key, text]) => (
            <Link
              key={key}
              className={pathname === path(key) ? "current" : ""}
              href={path(key)}
            >
              {text}
            </Link>
          ))}
        </nav>
        <div className="tools">
          <button aria-label="Search" onClick={() => show("search")}>
            <Search />
          </button>
          <Link aria-label="Wishlist" href="/wishlist">
            <Heart />
          </Link>
          <button aria-label="Shopping bag" onClick={() => show("bag")}>
            <ShoppingBag />
            {count > 0 && <i>{count}</i>}
          </button>
          <button aria-label="Menu" onClick={() => show("menu")}>
            <Menu />
          </button>
        </div>
      </div>
    </header>
  );
}
