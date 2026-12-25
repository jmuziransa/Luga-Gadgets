"use client";
import { setPhoneCategory } from "@/app/admin/actions";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  FolderPlus,
  Package,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteCategory,
  saveCategory,
  type ActionResult,
} from "@/app/admin/actions";
import { slugifyCategory, type Store } from "@/app/catalog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function CategoriesPanel({ store }: { store: Store }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [result, setResult] = useState<ActionResult | null>(null);

  function run(action: () => Promise<ActionResult>, after?: () => void) {
    start(async () => {
      try {
        const outcome = await action();
        setResult(outcome);
        if (outcome.ok) {
          after?.();
          router.refresh();
        }
      } catch {
        setResult({ ok: false, message: "Something went wrong. Please try again." });
      }
    });
  }

  function addCategory(e: React.FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    run(
      () => saveCategory({ name }),
      () => setNewName(""),
    );
  }

  function renameCategory(originalName: string) {
    const name = editName.trim();
    if (!name || name === originalName) {
      setEditing(null);
      return;
    }
    run(
      () => saveCategory({ name, originalName }),
      () => setEditing(null),
    );
  }

  function removeCategory(name: string) {
    if (!confirm(`Delete the “${name}” category?`)) return;
    run(() => deleteCategory(name));
  }

  return (
    <div className="flex flex-col gap-4">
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
            className="cursor-pointer text-current opacity-70 hover:opacity-100"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Categories</CardTitle>
            <CardDescription>
              Organise the catalog. Click a category to view its products or add
              new ones directly inside it.
            </CardDescription>
          </div>
          <form onSubmit={addCategory} className="flex w-full gap-2 sm:w-auto">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New category name"
              maxLength={40}
              aria-label="New category name"
              className="sm:w-56"
            />
            <Button type="submit" disabled={pending || !newName.trim()}>
              <FolderPlus className="size-4" /> Add
            </Button>
          </form>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {store.categories.map((category) => {
              const products = store.products.filter(
                (p) => p.category === category,
              );
              const live = products.filter((p) => !p.hidden);
              const units = products.reduce(
                (sum, p) => sum + p.variants.reduce((a, v) => a + v.stock, 0),
                0,
              );
              const previews = products.slice(0, 3);
              const isEditing = editing === category;
              return (
                <div
                  key={category}
                  className="group flex flex-col rounded-2xl border border-line bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-[0_8px_24px_rgba(16,26,46,0.08)]"
                >
                  <label className="mb-2 flex items-center gap-2 text-[12px] font-semibold text-muted">
                    <input type="checkbox" checked={!!store.phoneCategories?.includes(category)} disabled={pending} onChange={(e) => run(() => setPhoneCategory(category, e.target.checked))} />
                    Phones (6-month warranty)
                  </label>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/admin/store/category/${slugifyCategory(category)}`}
                      className="min-w-0 flex-1"
                    >
                      <div className="mb-3 flex items-center gap-2">
                        <span className="flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
                          <Package className="size-4" />
                        </span>
                        <span className="min-w-0">
                          <b className="block truncate text-[14px] font-bold text-ink">
                            {category}
                          </b>
                          <span className="text-[11.5px] font-semibold text-muted">
                            {products.length} product
                            {products.length === 1 ? "" : "s"} · {units} in stock
                          </span>
                        </span>
                      </div>
                      <div className="flex h-16 items-center gap-2 rounded-xl bg-canvas px-3">
                        {previews.length ? (
                          previews.map((p) => (
                            <span
                              key={p.id}
                              className="flex size-11 items-center justify-center overflow-hidden rounded-lg bg-white"
                            >
                              {p.image ? (
                                <img
                                  src={p.image}
                                  alt=""
                                  className="size-full object-contain p-1"
                                />
                              ) : (
                                <Package className="size-4 text-muted" />
                              )}
                            </span>
                          ))
                        ) : (
                          <span className="text-[12px] font-medium text-muted">
                            No products yet — open to add one
                          </span>
                        )}
                      </div>
                    </Link>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        aria-label={`Rename ${category}`}
                        disabled={pending}
                        onClick={() => {
                          setEditing(isEditing ? null : category);
                          setEditName(category);
                        }}
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 hover:text-bad"
                        aria-label={`Delete ${category}`}
                        disabled={pending}
                        onClick={() => removeCategory(category)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>

                  {isEditing ? (
                    <form
                      className="mt-3 flex gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        renameCategory(category);
                      }}
                    >
                      <Input
                        autoFocus
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        maxLength={40}
                        aria-label={`New name for ${category}`}
                        className="h-8"
                      />
                      <Button
                        type="submit"
                        size="icon"
                        className="size-8"
                        aria-label="Save category name"
                        disabled={pending || !editName.trim()}
                      >
                        <Check className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="size-8"
                        aria-label="Cancel rename"
                        onClick={() => setEditing(null)}
                      >
                        <X className="size-3.5" />
                      </Button>
                    </form>
                  ) : (
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        {live.length < products.length && (
                          <Badge variant="neutral">
                            {products.length - live.length} hidden
                          </Badge>
                        )}
                        {units === 0 && products.length > 0 && (
                          <Badge variant="danger">Out of stock</Badge>
                        )}
                      </div>
                      <Link
                        href={`/admin/store/category/${slugifyCategory(category)}`}
                        className="inline-flex items-center gap-1 text-[12px] font-bold text-brand hover:underline"
                      >
                        Open <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}

            <Link
              href="/admin/store/product/new"
              className="flex min-h-[148px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-canvas/50 p-4 text-center transition-colors hover:border-brand/40 hover:bg-brand/5"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-white text-brand shadow-sm">
                <Plus className="size-4" />
              </span>
              <span className="text-[13px] font-bold text-ink">
                Add a product
              </span>
              <span className="text-[11.5px] font-medium text-muted">
                Pick its category in the product editor
              </span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
