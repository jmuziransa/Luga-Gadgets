"use client";
import type { HeroSlide, Product } from "@/app/catalog";
import { Input } from "@/components/ui/input";

const empty: HeroSlide = { id: "", title: "", accent: "", text: "" };
const fields = [["title", "Headline"], ["accent", "Headline (blue line)"], ["text", "Short text"]] as const;

export default function FrontPage({ products, value, onChange }: {
  products: Product[];
  value: HeroSlide[];
  onChange: (slides: HeroSlide[]) => void;
}) {
  const slides = [0, 1, 2].map((i) => value[i] ?? empty);
  const set = (i: number, patch: Partial<HeroSlide>) =>
    onChange(slides.map((s, j) => (i === j ? { ...s, ...patch } : s)));
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {slides.map((slide, i) => (
        <fieldset key={i} className="flex flex-col gap-2 rounded-lg border p-4">
          <legend className="px-1 text-sm font-medium">Slide {i + 1}</legend>
          <select aria-label={`Slide ${i + 1} product`} className="rounded-md border bg-background p-2 text-sm" value={slide.id} onChange={(e) => set(i, { id: e.target.value })}>
            <option value="">Automatic</option>
            {products.filter((p) => !p.hidden).map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          {fields.map(([key, label]) => (
            <Input key={key} aria-label={label} placeholder={label} value={slide[key]} onChange={(e) => set(i, { [key]: e.target.value })} />
          ))}
        </fieldset>
      ))}
    </div>
  );
}
