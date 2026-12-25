"use client";
import { isLive } from "@/app/catalog";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteCategory,
  saveCategory,
  type ActionResult,
} from "@/app/admin/actions";
import { slugifyCategory, type Product } from "@/app/catalog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const money = (n: number) => "UGX " + n.toLocaleString("en-US");

export default function CategoryProducts({
  category,
  products,
}: {
  category: string;
  products: Product[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"All" | "Live" | "Hidden" | "Featured">(
    "All",
  );
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(category);
  const [result, setResult] = useState<ActionResult | null>(null);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !(p.name + " " + p.detail).toLowerCase().includes(q))
        return false;
      if (filter === "Live" && !isLive(p)) return false;
      if (filter === "Hidden" && !p.hidden) return false;
      if (filter === "Featured" && !p.featured) return false;
      return true;
    });
  }, [products, query, filter]);

  function rename(e: React.FormEvent) {
    e.preventDefault();
    const next = name.trim();
    if (!next || next === category) {
      setEditing(false);
      return;
    }
    start(async () => {
      try {
        const outcome = await saveCategory({ name: next, originalName: category });
        setResult(outcome);
        if (outcome.ok) {
          setEditing(false);
          router.push(`/admin/store/category/${slugifyCategory(next)}`);
          router.refresh();
        }
      } catch {
        setResult({ ok: false, message: "Something went wrong. Please try again." });
      }
    });
  }

  function remove() {
    if (!confirm(`Delete the “${category}” category?`)) return;
    start(async () => {
      try {
        const outcome = await deleteCategory(category);
        setResult(outcome);
        if (outcome.ok) {
          router.push("/admin/store");
          router.refresh();
        }
      } catch {
        setResult({ ok: false, message: "Something went wrong. Please try again." });
      }
    });
  }

  const filters = ["All", "Live", "Hidden", "Featured"] as const;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="outline" size="icon" asChild>
            <Link href="/admin/store" aria-label="Back to categories">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          {editing ? (
            <form onSubmit={rename} className="flex flex-wrap items-center gap-2">
              <Input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={40}
                aria-label="Category name"
                className="w-48"
              />
              <Button type="submit" size="sm" disabled={pending || !name.trim()}>
                <Check className="size-3.5" /> Save
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditing(false);
                  setName(category);
                }}
              >
                Cancel
              </Button>
            </form>
          ) : (
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-xl font-extrabold tracking-tight text-ink">
                  {category}
                </h2>
                <Badge variant="neutral">
                  {products.length} product{products.length === 1 ? "" : "s"}
                </Badge>
              </div>
              <p className="text-[12.5px] font-medium text-muted">
                Products added here are automatically filed under {category}.
              </p>
            </div>
          )}
        </div>
        {!editing && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setEditing(true);
                setName(category);
              }}
            >
              <Pencil className="size-3.5" /> Rename
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-bad hover:text-bad"
              disabled={pending}
              onClick={remove}
            >
              <Trash2 className="size-3.5" /> Delete
            </Button>
            <Button asChild>
              <Link
                href={`/admin/store/product/new?category=${encodeURIComponent(category)}`}
              >
                <Plus className="size-4" /> Add product
              </Link>
            </Button>
          </div>
        )}
      </div>

      {result && (
        <div
          role="status"
          className={
            "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[13px] font-semibold " +
            (result.ok
              ? "border-good/20 bg-good/10 text-good"
              : "border-bad/20 bg-bad/10 text-bad")
          }
        >
          <span>{result.message}</span>
          <button
            aria-label="Dismiss message"
            onClick={() => setResult(null)}
            className="cursor-pointer opacity-70 hover:opacity-100"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      <Card>
        <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-48 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${category}…`}
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-1 rounded-xl bg-canvas p-1">
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={
                    "cursor-pointer rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-colors " +
                    (filter === f
                      ? "bg-white text-ink shadow-sm"
                      : "text-muted hover:text-ink")
                  }
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {shown.length ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {shown.map((product) => {
                const stock = product.variants.reduce((a, v) => a + v.stock, 0);
                const prices = product.variants.map((v) => v.ugx);
                const low = Math.min(...prices);
                const high = Math.max(...prices);
                const priceLabel =
                  low === high ? money(low) : `${money(low)} – ${money(high)}`;
                return (
                  <Link
                    key={product.id}
                    href={`/admin/store/product/${encodeURIComponent(product.id)}`}
                    className="group flex gap-3 rounded-2xl border border-line bg-white p-3 transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-[0_8px_24px_rgba(16,26,46,0.08)]"
                  >
                    <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-canvas">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt=""
                          className="size-full object-contain p-2"
                        />
                      ) : (
                        <span className="text-[11px] font-semibold text-muted">
                          No image
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <b className="line-clamp-2 text-[13.5px] font-bold leading-snug text-ink">
                          {product.name}
                        </b>
                        {!product.hidden && !isLive(product) && <Badge variant="neutral">Scheduled</Badge>}
                        {product.hidden && (
                          <EyeOff className="mt-0.5 size-3.5 shrink-0 text-muted" />
                        )}
                      </div>
                      <p className="mt-1 truncate text-[12px] font-semibold text-brand">
                        {priceLabel}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1">
                        <Badge variant={stock > 0 ? "success" : "danger"}>
                          {stock > 0 ? `${stock} in stock` : "Sold out"}
                        </Badge>
                        {product.featured && (
                          <Badge variant="violet">
                            <Star className="size-3" /> Featured
                          </Badge>
                        )}
                        {product.hidden && (
                          <Badge variant="neutral">Hidden</Badge>
                        )}
                        {product.variants.length > 1 && (
                          <Badge variant="outline">
                            {product.variants.length} options
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 py-14 text-center">
              <p className="text-[13.5px] font-semibold text-muted">
                {products.length
                  ? "No products match this view."
                  : `No products in ${category} yet.`}
              </p>
              <Button asChild>
                <Link
                  href={`/admin/store/product/new?category=${encodeURIComponent(category)}`}
                >
                  <Plus className="size-4" /> Add a product to {category}
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
