"use client";
import type { Product } from "@/app/catalog";
import { Mail, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "./context";
import { methods, methodInfo } from "./helpers";
import { keyOf } from "./helpers";
import { WhatsApp } from "./icons";
import { captureLead } from "@/lib/actions";

// The shopping bag: line items, totals and the WhatsApp / email order links.
// Used by both the bag drawer and the /cart page.
export default function CartBody() {
  const { open, pick, inBag, bag, cart, money, total, method, setMethod, order, email } =
    useStore();
  const items = inBag.map((o) => `${bag[o.key]} × ${o.name}`).join("\n");
  const totalText = money(total);
  function view(p: Product, key: string) {
    open(p);
    const variant = p.variants.find((v) => keyOf(p, v) === key);
    if (variant) pick(variant);
  }

  if (!inBag.length)
    return (
      <div className="empty">
        <ShoppingBag size={46} />
        <h3>Your bag is empty</h3>
        <a href="/shop">Browse the shop →</a>
      </div>
    );
  return (
    <>
      <div>
        {inBag.map((o) => (
          <div className="line" key={o.key}>
            <button className="peek" aria-label={`View ${o.name}`} onClick={() => view(o.p, o.key)}>
              <img src={o.p.image} alt="" />
            </button>
            <div>
              <button className="peek" onClick={() => view(o.p, o.key)}>
                <b>{o.name}</b>
              </button>
              <p>{money(o.price * bag[o.key])}</p>
              <div className="quantity">
                <button
                  aria-label="Decrease"
                  onClick={() => cart({ ...bag, [o.key]: bag[o.key] - 1 })}
                >
                  <Minus />
                </button>
                {bag[o.key]}
                <button
                  aria-label="Increase"
                  disabled={bag[o.key] >= o.limit}
                  onClick={() => cart({ ...bag, [o.key]: bag[o.key] + 1 })}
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
        Subtotal <span>{totalText}</span>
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
      <a
        className="primary green"
        href={order}
        target="_blank"
        rel="noreferrer"
        onClick={() =>
          captureLead({ kind: "whatsapp", items, total: totalText })
        }
      >
        <WhatsApp />
        Order via WhatsApp
      </a>
      {email && (
        <a
          className="secondary"
          href={email}
          onClick={() => captureLead({ kind: "email", items, total: totalText })}
        >
          <Mail size={18} /> Order by Email
        </a>
      )}
      <p className="note">
        Send your order request to confirm the final price and availability. No
        payment is taken here.
      </p>
    </>
  );
}
