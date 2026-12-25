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
import type { HeroSlide, Product } from "@/app/catalog";
import { useStore } from "./context";
import { priced, slides , responsive } from "./helpers";

const categoryIcons: Record<string, LucideIcon> = {
  Phones: Smartphone,
  "PCs & Laptops": Laptop,
  Audio: AudioLines,
  Wearables: Watch,
};

// Sizes the picture so that its corners stay inside the blue circle.
function fitInCircle(img: HTMLImageElement | null) {
  if (!img?.naturalWidth) return;
  const ratio = img.naturalWidth / img.naturalHeight;
  const height = 96 / Math.hypot(1, ratio);
  img.style.width = `${height * ratio}%`;
  img.style.height = `${height}%`;
}

export default function Hero() {
  const { products, money, open, store } = useStore();
  const texts = (store.hero ?? []).filter((s) => products.some((p) => p.id === s.id));
  const shown = texts.map((s) => products.find((p) => p.id === s.id)!);
  if (!shown.length) return null;

  return <HeroStage texts={texts} products={shown} money={money} open={open} />;
}

function HeroStage({
  texts,
  products,
  money,
  open,
}: {
  texts: HeroSlide[];
  products: Product[];
  money: (n: number) => string;
  open: (p: Product) => void;
}) {
  const [slide, setSlide] = useState(0),
    [paused, pause] = useState(false);
  const index = slide % products.length;
  const p = products[index];
  const Icon = categoryIcons[p.category] ?? Package;
  const custom = texts[index];
  const base = slides[p.category] ?? {
    title: [p.category, "Collection."],
    text: p.detail || "Explore the latest from Luga Gadgets.",
  };
  const copy = {
    title: [custom?.title || base.title[0], custom?.accent || base.title[1]],
    text: custom?.text || base.text,
  };
  useEffect(() => {
    if (paused || products.length < 2) return;
    const t = setTimeout(() => setSlide(slide + 1), 3000);
    return () => clearTimeout(t);
  }, [slide, paused, products.length]);
  return (
    <section className={paused ? "hero paused" : "hero"}>
      <h1 className="sr-only">Luga Gadgets: phones, laptops and audio in Kampala</h1>
      <div className="stage">
        <motion.div
          className="copy"
          key={index}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <div className="eyebrow">
            <Icon size={24} strokeWidth={2.7} />
            {p.name}
          </div>
          <p className="hero-title">
            {copy.title[0]}
            <br />
            <span>{copy.title[1]}</span>
          </p>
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
            <img {...responsive(p.image, "(max-width: 760px) 60vw, 420px")} ref={fitInCircle} onLoad={(e) => fitInCircle(e.currentTarget)} alt={p.name} src={p.image} fetchPriority="high" />
          </button>
        </motion.div>
        {products.length > 1 && (
          <>
            <div className="dots">
              {products.map((s, i) => (
                <button
                  key={i}
                  aria-current={i === index}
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
