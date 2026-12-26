"use client";
import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
  Clock,
  X,
} from "lucide-react";
import {
  deleteProduct,
  saveProduct,
  uploadProductImage,
} from "@/app/admin/actions";
import { prepareImage } from "@/lib/background";
import SpecFields from "./spec-fields";
import { slugifyCategory, type Product } from "@/app/catalog";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

function localTime(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function ProductEditor({
  product: initial,
  categories,
  isNew,
  phoneCategories = ["Phones"],
}: {
  product: Product;
  categories: string[];
  phoneCategories?: string[];
  isNew: boolean;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [product, setProduct] = useState(initial);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null,
  );
  const [uploading, setUploading] = useState(false);
  const [cut, setCut] = useState(true);
  const [scheduling, setScheduling] = useState(false);
  const [pending, start] = useTransition();
  const originalId = isNew ? undefined : initial.id;

  function set<K extends keyof Product>(key: K, value: Product[K]) {
    setProduct((p) => ({ ...p, [key]: value }));
    setMessage(null);
  }

  function setVariant(
    index: number,
    key: "colour" | "size" | "ugx" | "stock",
    value: string | number,
  ) {
    set(
      "variants",
      product.variants.map((v, i) =>
        i === index ? { ...v, [key]: value } : v,
      ),
    );
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setMessage(null);
    try {
      const form = new FormData();
      const ready = await prepareImage(file, cut);
      form.append("file", ready.file);
      const result = await uploadProductImage(form);
      if (result.ok) {
        set("image", result.url);
        setMessage({ ok: true, text: ready.removed ? "Uploaded, background removed. Save to keep it." : "Uploaded. Save to keep it." });
      } else {
        setMessage({ ok: false, text: result.message });
      }
    } catch {
      setMessage({ ok: false, text: "Upload failed. Use a JPG, PNG or WebP photo (iPhone HEIC is not supported)." });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      try {
        const outcome = await saveProduct(product, originalId);
        setMessage({ ok: outcome.ok, text: outcome.message });
        if (outcome.ok) {
          router.push(
            `/admin/store/category/${slugifyCategory(product.category)}`,
          );
          router.refresh();
        }
      } catch {
        setMessage({
          ok: false,
          text: "Unable to save the product. Please try again.",
        });
      }
    });
  }

  function remove() {
    if (!originalId) return;
    if (!confirm(`Delete “${product.name || "this product"}”?`)) return;
    start(async () => {
      try {
        const outcome = await deleteProduct(originalId);
        if (outcome.ok) {
          router.push(
            `/admin/store/category/${slugifyCategory(product.category)}`,
          );
          router.refresh();
        } else {
          setMessage({ ok: false, text: outcome.message });
        }
      } catch {
        setMessage({ ok: false, text: "Unable to delete the product." });
      }
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="outline" size="icon" asChild>
            <Link
              href={`/admin/store/category/${slugifyCategory(product.category)}`}
              aria-label="Back to category"
            >
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div className="min-w-0">
            <h2 className="truncate text-xl font-extrabold tracking-tight text-ink">
              {isNew ? "Add product" : product.name || "Edit product"}
            </h2>
            <p className="text-[12.5px] font-medium text-muted">
              {isNew
                ? `New product in ${product.category}`
                : `Editing product in ${product.category}`}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isNew && (
            <Button
              type="button"
              variant="outline"
              className="text-bad hover:text-bad"
              disabled={pending}
              onClick={remove}
            >
              <Trash2 className="size-4" /> Delete
            </Button>
          )}
          <Button type="button" variant="outline" onClick={() => setScheduling(!scheduling)}>
            <Clock className="size-4" /> {product.publishAt ? "Scheduled" : "Schedule"}
          </Button>
          <Button type="submit" disabled={pending || uploading}>
            <Save className="size-4" />
            {pending ? "Saving…" : "Save product"}
          </Button>
        </div>
      </div>

      {scheduling && (
        <label className="flex flex-wrap items-center gap-2 text-sm">
          Release on
          <input type="datetime-local" className="rounded-md border bg-white p-2" value={localTime(product.publishAt)} onChange={(e) => {
            const publishAt = e.target.value ? new Date(e.target.value).toISOString() : undefined;
            setProduct((p) => ({ ...p, publishAt, hidden: publishAt ? false : p.hidden }));
          }} />
          Then press Save product. Clear the date to release now.
        </label>
      )}

      {message && (
        <div
          role="status"
          className={
            "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[13px] font-semibold " +
            (message.ok
              ? "border-good/20 bg-good/10 text-good"
              : "border-bad/20 bg-bad/10 text-bad")
          }
        >
          <span className="flex items-center gap-1.5">
            {message.ok && <Check className="size-4" />}
            {message.text}
          </span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage(null)}
            className="cursor-pointer opacity-70 hover:opacity-100"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="flex flex-col gap-4 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Product details</CardTitle>
              <CardDescription>
                The name, category and description shown on the storefront.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Label>
                  Product name
                  <Input
                    value={product.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="iPhone 16 Pro"
                    maxLength={120}
                    required
                  />
                </Label>
                <Label>
                  Category
                  <Select
                    value={product.category}
                    onValueChange={(value) => set("category", value)}
                  >
                    <SelectTrigger className="h-9 rounded-xl px-3 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c} value={c} className="text-sm">
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Label>
              </div>
              <Label>
                Description
                <Textarea
                  rows={3}
                  value={product.detail}
                  onChange={(e) => set("detail", e.target.value)}
                  placeholder="Short description shown in the product drawer."
                  maxLength={2000}
                  required
                />
              </Label>
              <SpecFields phone={phoneCategories.includes(product.category)} key={product.category} category={product.category} value={product.specs} onChange={(specs) => set("specs", specs)} />
              <Label>
                Discount (% off)
                <Input type="number" min={0} max={90} placeholder="No discount" value={product.discount ?? ""} onChange={(e) => set("discount", e.target.value === "" ? undefined : Math.min(90, Math.max(0, Math.round(Number(e.target.value)))))} />
                <small>Shows “% OFF” and crosses out the old price. Applies to every option. Empty means no discount.</small>
              </Label>
              <Label>
                Warranty in months
                <Input type="number" min={0} max={120} placeholder="Same as category" value={product.warranty ?? ""} onChange={(e) => set("warranty", e.target.value === "" ? undefined : Number(e.target.value))} />
                <small>Empty uses the category warranty. 0 means no warranty.</small>
              </Label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between gap-3">
              <div>
                <CardTitle>Options &amp; stock</CardTitle>
                <CardDescription>
                  One row per combination. Leave colour and size blank for a
                  single standard model.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  set("variants", [
                    ...product.variants,
                    {
                      ...product.variants[product.variants.length - 1],
                      colour: "",
                      size: "",
                      stock: 0,
                    },
                  ])
                }
              >
                <Plus className="size-3.5" /> Add option
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="hidden grid-cols-[1fr_1fr_1fr_0.8fr_auto] gap-2 px-1 text-[11px] font-bold uppercase tracking-wider text-muted md:grid">
                <span>Colour</span>
                <span>Size / storage</span>
                <span>Price (UGX)</span>
                <span>Stock</span>
                <span className="w-9" />
              </div>
              {product.variants.map((v, i) => (
                <div
                  key={i}
                  className="grid grid-cols-2 items-end gap-2 rounded-xl border border-line p-3 md:grid-cols-[1fr_1fr_1fr_0.8fr_auto] md:border-0 md:p-0"
                >
                  <Label className="text-[11.5px] text-muted md:text-transparent">
                    Colour
                    <Input
                      value={v.colour}
                      placeholder="Black"
                      onChange={(e) => setVariant(i, "colour", e.target.value)}
                    />
                  </Label>
                  <Label className="text-[11.5px] text-muted md:text-transparent">
                    Size / storage
                    <Input
                      value={v.size}
                      placeholder="128 GB"
                      onChange={(e) => setVariant(i, "size", e.target.value)}
                    />
                  </Label>
                  <Label className="text-[11.5px] text-muted md:text-transparent">
                    Price (UGX)
                    <Input
                      type="number"
                      min={1}
                      step={1}
                      value={v.ugx || ""}
                      onChange={(e) =>
                        setVariant(
                          i,
                          "ugx",
                          Number.isNaN(e.target.valueAsNumber)
                            ? 0
                            : e.target.valueAsNumber,
                        )
                      }
                    />
                  </Label>
                  <Label className="text-[11.5px] text-muted md:text-transparent">
                    Stock
                    <Input
                      type="number"
                      min={0}
                      step={1}
                      value={v.stock}
                      onChange={(e) =>
                        setVariant(
                          i,
                          "stock",
                          Number.isNaN(e.target.valueAsNumber)
                            ? 0
                            : e.target.valueAsNumber,
                        )
                      }
                    />
                  </Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove option"
                    disabled={product.variants.length === 1}
                    onClick={() =>
                      set(
                        "variants",
                        product.variants.filter((_, index) => index !== i),
                      )
                    }
                    className="hover:text-bad"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Product image</CardTitle>
              <CardDescription>
                Paste an image link or upload a file. Uploads are stored with
                your store data.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-dashed border-line bg-canvas">
                {product.image ? (
                  <img
                    src={product.image}
                    alt="Product preview"
                    className="size-full object-contain p-4"
                  />
                ) : (
                  <span className="flex flex-col items-center gap-2 text-[12px] font-semibold text-muted">
                    <ImagePlus className="size-6" /> Image preview
                  </span>
                )}
              </div>
              <Label>
                Image URL
                <Input
                  value={product.image}
                  onChange={(e) => set("image", e.target.value)}
                  placeholder="/phones.jpg or https://…"
                />
              </Label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={cut} onChange={(e) => setCut(e.target.checked)} />
                Remove plain backgrounds from uploads
              </label>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                className="hidden"
                onChange={(e) => void upload(e.target.files?.[0])}
              />
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                >
                  {uploading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Upload className="size-4" />
                  )}
                  {uploading ? "Uploading…" : "Upload image"}
                </Button>
                {product.image && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => set("image", "")}
                  >
                    Remove
                  </Button>
                )}
              </div>
              <p className="text-[11.5px] leading-relaxed text-muted">
                JPG, PNG, WebP, GIF or AVIF, up to 5 MB. For the cleanest
                storefront look, use a product shot on a plain background.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Visibility</CardTitle>
              <CardDescription>
                Control where this product appears on the storefront.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[13px] font-bold text-ink">
                    Featured on home page
                  </p>
                  <p className="text-[11.5px] font-medium text-muted">
                    Eligible for the home hero and featured row.
                  </p>
                </div>
                <Switch
                  aria-label="Featured on home page"
                  checked={product.featured}
                  onCheckedChange={(checked) => set("featured", checked)}
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[13px] font-bold text-ink">
                    Hidden from the shop
                  </p>
                  <p className="text-[11.5px] font-medium text-muted">
                    Keep the product saved but hide it from customers.
                  </p>
                </div>
                <Switch
                  aria-label="Hidden from the shop"
                  checked={product.hidden}
                  onCheckedChange={(checked) => set("hidden", checked)}
                />
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <Badge variant={product.hidden ? "neutral" : "success"}>
                  {product.hidden ? "Hidden" : "Live"}
                </Badge>
                {product.featured && (
                  <Badge variant="violet">
                    <Star className="size-3" /> Featured
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
