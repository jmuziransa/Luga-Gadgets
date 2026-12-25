"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useReveal } from "./use-reveal";

export default function AboutPage() {
  const reveal = useReveal<HTMLDivElement>();
  return (
    <main className="document">
      <h1>About Luga Gadgets</h1>
      <div className="split" ref={reveal}>
        <div>
          <p>
            We&rsquo;re a gadget shop for people who want technology that fits
            their day. From a laptop for work to headphones for the commute, we
            curate phones, PCs, audio gear, wearables and accessories that work
            well together.
          </p>
          <p>
            Not sure which model to pick? Tell us how you&rsquo;ll use it and
            we&rsquo;ll help you compare options.
          </p>
          <Link className="primary" href="/contact">
            Contact Us <ArrowRight size={18} />
          </Link>
        </div>
        <img className="feature" src="/pcs.webp" alt="Luga Gadgets selection" />
      </div>
    </main>
  );
}
