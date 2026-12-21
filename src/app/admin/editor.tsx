"use client";
import { useState, useTransition } from "react";
import { type Store, type Product, policies, categories } from "../catalog";
import { login, logout, save } from "./actions";
export default function Editor({ store }: { store: Store | null }) {
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  return (
    <main className="admin">
      <a className="brand" href="/">
        <img src="/luga.svg" alt="" />
        Luga&nbsp;<span>Gadgets</span>
      </a>
      {store ? (
        <Form store={store} />
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const value = new FormData(e.currentTarget).get("password");
            start(async () => {
              if (!(await login(String(value))))
                setError("Incorrect admin password.");
            });
          }}
        >
          <h1>Admin sign in</h1>
          <label>
            Password
            <input type="password" name="password" required />
          </label>
          <p>{error}</p>
          <button className="primary" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      )}
    </main>
  );
}
const empty = (): Product => ({
  id: crypto.randomUUID(),
  name: "",
  category: categories[0],
  detail: "",
  specs: "",
  image: "",
  featured: false,
  hidden: false,
  variants: [{ colour: "", size: "", ugx: 0, stock: 0 }],
});
function Form({ store }: { store: Store }) {
  const [draft, set] = useState(store),
    [tab, choose] = useState("Policies"),
    [message, notify] = useState("");
  const [pending, start] = useTransition();
  function patch(change: Partial<Store>) {
    set({ ...draft, ...change });
    notify("Unpublished changes");
  }
  return (
    <>
      <div className="row">
        <h1>Store admin</h1>
        <button onClick={() => logout()}>Sign out</button>
      </div>
      <div className="filters">
        {["Policies", "Products", "Settings"].map((t) => (
          <button
            key={t}
            className={tab === t ? "selected" : ""}
            onClick={() => choose(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Policies" ? (
        Object.entries(policies).map(([id, title]) => (
          <label key={id}>
            {title}
            <textarea
              rows={6}
              value={draft.policies[id]}
              onChange={(e) =>
                patch({ policies: { ...draft.policies, [id]: e.target.value } })
              }
            />
          </label>
        ))
      ) : tab === "Settings" ? (
        <>
          <label>
            WhatsApp number with country code
            <input
              placeholder="256…"
              value={draft.phone}
              onChange={(e) =>
                patch({ phone: e.target.value.replace(/[\s+-]/g, "") })
              }
            />
            <small>
              Leave blank to open the WhatsApp recipient picker instead of a
              direct chat.
            </small>
          </label>
          <label>
            Order email address
            <input
              type="email"
              placeholder="orders@example.com"
              value={draft.email}
              onChange={(e) => patch({ email: e.target.value.trim() })}
            />
            <small>
              Used for the “Order by Email” button in the shopping bag. Leave
              blank to hide it.
            </small>
          </label>
        </>
      ) : (
        <>
          <button
            className="primary"
            onClick={() => patch({ products: [empty(), ...draft.products] })}
          >
            Add product
          </button>
          {draft.products.map((p, i) => {
            function change<T extends keyof Product>(
              key: T,
              value: Product[T],
            ) {
              patch({
                products: draft.products.map((v, index) =>
                  index === i ? { ...v, [key]: value } : v,
                ),
              });
            }
            function changeVariant(
              n: number,
              key: string,
              value: string | number,
            ) {
              change(
                "variants",
                p.variants.map((v, index) =>
                  index === n ? { ...v, [key]: value } : v,
                ),
              );
            }
            return (
              <details key={p.id} open={!p.name || undefined}>
                <summary>
                  {p.name || "New product"}{" "}
                  <small>
                    · {p.hidden ? "Hidden" : p.featured ? "Featured" : "Published"}
                  </small>
                </summary>
                <label>
                  Name
                  <input
                    value={p.name}
                    onChange={(e) => change("name", e.target.value)}
                  />
                </label>
                <label>
                  Category
                  <select
                    value={p.category}
                    onChange={(e) => change("category", e.target.value)}
                  >
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Image URL (/name.jpg or https://…)
                  <input
                    value={p.image}
                    onChange={(e) => change("image", e.target.value)}
                  />
                </label>
                <label>
                  Description
                  <textarea
                    rows={3}
                    value={p.detail}
                    onChange={(e) => change("detail", e.target.value)}
                  />
                </label>
                <label>
                  Specifications
                  <textarea
                    rows={6}
                    placeholder={"Display: 6.3 inches\nBattery: 5000 mAh"}
                    value={p.specs}
                    onChange={(e) => change("specs", e.target.value)}
                  />
                  <small>
                    One specification per line, in the format “Name: Value”.
                  </small>
                </label>
                <div className="checks">
                  <label>
                    <input
                      type="checkbox"
                      checked={p.featured}
                      onChange={(e) => change("featured", e.target.checked)}
                    />
                    Featured on the home page
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={p.hidden}
                      onChange={(e) => change("hidden", e.target.checked)}
                    />
                    Hidden from the shop
                  </label>
                </div>
                <div className="box">
                  <h3>Options &amp; stock</h3>
                  <small>
                    One row per combination. Leave colour and size blank for a
                    single standard model. Zero stock marks an option
                    unavailable.
                  </small>
                  {p.variants.map((v, n) => (
                    <div className="variant" key={n}>
                      <label>
                        Colour
                        <input
                          value={v.colour}
                          placeholder="Black"
                          onChange={(e) =>
                            changeVariant(n, "colour", e.target.value)
                          }
                        />
                      </label>
                      <label>
                        Size / storage
                        <input
                          value={v.size}
                          placeholder="128 GB"
                          onChange={(e) => changeVariant(n, "size", e.target.value)}
                        />
                      </label>
                      <label>
                        Price (UGX)
                        <input
                          type="number"
                          min={1}
                          value={v.ugx || ""}
                          onChange={(e) =>
                            changeVariant(n, "ugx", e.target.valueAsNumber)
                          }
                        />
                      </label>
                      <label>
                        Stock
                        <input
                          type="number"
                          min={0}
                          value={v.stock}
                          onChange={(e) =>
                            changeVariant(n, "stock", e.target.valueAsNumber)
                          }
                        />
                      </label>
                      <button
                        type="button"
                        aria-label="Remove option"
                        disabled={p.variants.length === 1}
                        onClick={() =>
                          change(
                            "variants",
                            p.variants.filter((x) => x !== v),
                          )
                        }
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="add-option"
                    onClick={() =>
                      change("variants", [
                        ...p.variants,
                        {
                          ...p.variants[0],
                          colour: "",
                          size: "",
                          stock: 0,
                        },
                      ])
                    }
                  >
                    Add option
                  </button>
                </div>
                <button
                  className="danger"
                  onClick={() => {
                    if (confirm("Remove this product?"))
                      patch({
                        products: draft.products.filter((v) => v !== p),
                      });
                  }}
                >
                  Remove product
                </button>
              </details>
            );
          })}
        </>
      )}
      <div className="publish row">
        <span role="status">{message}</span>
        <button
          disabled={pending}
          className="primary"
          onClick={() =>
            start(async () => {
              try {
                notify(await save(draft));
              } catch {
                notify("Unable to publish. Please try again.");
              }
            })
          }
        >
          {pending ? "Saving…" : "Publish changes"}
        </button>
      </div>
    </>
  );
}
