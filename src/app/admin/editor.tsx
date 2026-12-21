"use client";
import { useState, useTransition } from "react";
import { type Store, policies, categories } from "../catalog";
import { login, logout, save } from "./actions";
export default function Editor({ store }: { store: Store | null }) {
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  return (
    <main className="admin">
      <a className="brand" href="/">
        <img src="/logo.png" alt="" />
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
      ) : (
        <>
          <button
            className="primary"
            onClick={() =>
              patch({
                products: [
                  {
                    id: crypto.randomUUID(),
                    name: "",
                    description: "",
                    image: "",
                    price: 0,
                    category: "Phones",
                  },
                  ...draft.products,
                ],
              })
            }
          >
            Add product
          </button>
          {draft.products.map((p, i) => {
            function change(key: string, value: string | number) {
              patch({
                products: draft.products.map((v, index) =>
                  index === i ? { ...v, [key]: value } : v,
                ),
              });
            }
            return (
              <details key={p.id} open={!p.name || undefined}>
                <summary>{p.name || "New product"}</summary>
                {(["name", "price", "description", "image"] as const).map(
                  (k) => (
                    <label key={k}>
                      {k === "price"
                        ? "Price (UGX)"
                        : k === "image"
                          ? "Image URL (https://…)"
                          : k}
                      <input
                        type={k === "price" ? "number" : "text"}
                        value={p[k]}
                        onChange={(e) =>
                          change(
                            k,
                            k === "price"
                              ? Number(e.target.value)
                              : e.target.value,
                          )
                        }
                      />
                    </label>
                  ),
                )}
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
                <button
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
