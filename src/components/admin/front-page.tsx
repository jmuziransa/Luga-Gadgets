"use client";
import type { HeroSlide, Product } from "@/app/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const empty: HeroSlide = { id: "", title: "", accent: "", text: "", active: true };
const fields = [["title", "Headline"], ["accent", "Headline (blue line)"], ["text", "Short text"]] as const;

export default function FrontPage({ products, value, onChange }: {
  products: Product[];
  value: HeroSlide[];
  onChange: (slides: HeroSlide[]) => void;
}) {
  const slides = value.length ? value : [empty, empty, empty];
  const set = (i: number, patch: Partial<HeroSlide>) =>
    onChange(slides.map((s, j) => (i === j ? { ...s, ...patch } : s)));
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {slides.map((slide, i) => (
          <div key={i} className="flex min-w-0 flex-col gap-2 rounded-xl border border-line bg-white p-4">
            <div className="flex items-center justify-between text-sm font-semibold">
              Slide {i + 1}
              <label className="flex items-center gap-1.5 font-medium">
                <input type="checkbox" checked={slide.active !== false} onChange={(e) => set(i, { active: e.target.checked })} />
                Active
              </label>
            </div>
            <select aria-label={`Slide ${i + 1} product`} className="w-full min-w-0 rounded-md border bg-background p-2 text-sm" value={slide.id} onChange={(e) => set(i, { id: e.target.value })}>
              <option value="">Automatic</option>
              {products.filter((p) => !p.hidden).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            {fields.map(([key, label]) => (
              <Input maxLength={key === "text" ? 160 : 40} key={key} aria-label={label} placeholder={label} value={slide[key]} onChange={(e) => set(i, { [key]: e.target.value })} />
            ))}
            {slides.length > 1 && (
              <Button type="button" variant="outline" size="sm" onClick={() => onChange(slides.filter((_, j) => j !== i))}>Remove slide</Button>
            )}
          </div>
        ))}
      </div>
      {slides.length < 5 && (
        <Button type="button" variant="outline" className="self-start" onClick={() => onChange([...slides, empty])}>Add slide</Button>
      )}
    </div>
  );
}
