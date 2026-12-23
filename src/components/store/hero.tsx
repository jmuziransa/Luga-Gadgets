"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  AudioLines,
  ChevronLeft,
  ChevronRight,
  Laptop,
  Package,
  Pause,
  Play,
  Smartphone,
  Watch,
  type LucideIcon,
} from "lucide-react";
import type { Product } from "@/app/catalog";
import { useStore } from "./context";
import { priced, slides, stocked } from "./helpers";

const categoryIcons: Record<string, LucideIcon> = {
  Phones: Smartphone,
  "PCs & Laptops": Laptop,
  Audio: AudioLines,
  Wearables: Watch,
};

export default function Hero() {
  const { featured, products, money, open, store } = useStore();
  const pool = featured.length
    ? featured
    : products.filter((p) => stocked(p) > 0);
  const picks: Product[] = [];
  for (const category of ["Audio", "Phones", "Wearables"]) {
    const match = pool.find(
      (p) => p.category === category && !picks.includes(p),
    );
    if (match) picks.push(match);
  }
  for (const product of pool) {
    if (picks.length >= 3) break;
    if (!picks.includes(product)) picks.push(product);
  }
  const chosen = (store.hero ?? []).flatMap((s) => products.filter((p) => p.id === s.id && !p.hidden));
  const shown = chosen.length ? [...new Set(chosen)] : picks;
  if (!shown.length) return null;

  return <HeroStage products={shown} money={money} open={open} />;
}

function HeroStage({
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
  const index = slide % products.length;
  const p = products[index];
  const Icon = categoryIcons[p.category] ?? Package;
  const { store } = useStore();
  const custom = store.hero?.find((s) => s.id === p.id);
  const base = slides[p.category] ?? {
    title: [p.category, "Collection."],
    text: p.detail || "Explore the latest from Luga Gadgets.",
  };
  const copy = {
    title: [custom?.title || base.title[0], custom?.accent || base.title[1]],
    text: custom?.text || base.text,
  };
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setSlide(slide + 1), 12000);
    return () => clearTimeout(t);
  }, [slide, paused]);
  return (
    <section className="hero">
      <div className="stage">
        <motion.div
          className="copy"
          key={p.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <div className="eyebrow">
            <Icon size={24} strokeWidth={2.7} />
            {p.name}
          </div>
          <h1>
            {copy.title[0]}
            <br />
            <span>{copy.title[1]}</span>
          </h1>
          <p>{copy.text}</p>
          <div className="buy">
            <button className="primary" onClick={() => open(p)}>
              Shop Now <ArrowRight size={20} />
            </button>
            <strong>{money(priced(p))}</strong>
          </div>
        </motion.div>
        {/* Fade-in only — .art is centered with a CSS transform, so Motion
            must not touch the element's transform. */}
        <motion.div
          className="art"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
        >
          <div className="disc" />
          <div className="orbit" />
          <button key={index} onClick={() => open(p)}>
            <img alt={p.name} src={p.image} fetchPriority="high" />
          </button>
        </motion.div>
        {products.length > 1 && (
          <>
            <div className="dots">
              {products.map((s, i) => (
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
                  setSlide((index + products.length - 1) % products.length)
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
