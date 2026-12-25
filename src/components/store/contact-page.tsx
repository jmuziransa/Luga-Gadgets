"use client";
import { useState } from "react";
import { Camera, Mail, Music2, Phone, Video } from "lucide-react";
import { useStore } from "./context";
import { methods, methodInfo } from "./helpers";
import { WhatsApp } from "./icons";
import { useReveal } from "./use-reveal";
import { createEnquiry } from "@/lib/actions";

export default function ContactPage() {
  const { store, contact } = useStore();
  const reveal = useReveal<HTMLDivElement>();
  return (
    <main className="document">
      <h1>Contact Us</h1>
      <div className="split" ref={reveal}>
        <div>
          <p>Ask about a gadget, check availability or arrange an order.</p>
          <div className="contacts">
            <a href={`tel:+${store.callPhone}`}>
              <Phone size={18} /> Call +{store.callPhone}
            </a>
            {store.phone && (
              <a href={contact} target="_blank" rel="noreferrer">
                <WhatsApp /> WhatsApp
              </a>
            )}
            {store.email && (
              <a href={"mailto:" + store.email}>
                <Mail size={18} /> {store.email}
              </a>
            )}
            <a
              href="https://www.tiktok.com/@lugagadgetsug"
              target="_blank"
              rel="noreferrer"
            >
              <Music2 size={18} /> TikTok
            </a>
            <a
              href="https://www.instagram.com/luga_gadgets"
              target="_blank"
              rel="noreferrer"
            >
              <Camera size={18} /> Instagram
            </a>
            <a
              href="https://www.youtube.com/@lugagadgets1508"
              target="_blank"
              rel="noreferrer"
            >
              <Video size={18} /> YouTube
            </a>
          </div>
          <h2 className="sub">Delivery &amp; pickup</h2>
          {methods.map((m, i) => (
            <p className="method" key={m}>
              <b>{m}:</b> {methodInfo[i]}
            </p>
          ))}
        </div>
        <img
          className="feature"
          src="/phones.webp"
          alt="Luga Gadgets selection"
        />
      </div>
      <EnquiryForm />
    </main>
  );
}

// Customer message form — saves enquiries for the admin dashboard.
function EnquiryForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error" | "limited">(
    "idle",
  );
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    try {
      const result = await createEnquiry(new FormData(form));
      if (result === true) form.reset();
      setStatus(result === "limited" ? "limited" : result ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  }
  return (
    <form className="enquiry" onSubmit={submit}>
      <h2 className="sub">Send us a message</h2>
      <input name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden />
      <label className="field">
        Your name
        <input name="name" autoComplete="name" required maxLength={80} placeholder="Jane Doe" />
      </label>
      <label className="field">
        Phone or email
        <input
          name="contact"
          autoComplete="email"
          required
          maxLength={80}
          placeholder="077… or you@example.com"
        />
      </label>
      <label className="field">
        Message
        <textarea
          name="message"
          rows={4}
          required
          maxLength={2000}
          placeholder="How can we help?"
        />
      </label>
      <button className="primary" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
      {status === "sent" && (
        <p className="note" role="status">
          Message sent — we&rsquo;ll get back to you. For urgent orders, use
          WhatsApp.
        </p>
      )}
      {status === "limited" && (
        <p className="note" role="status">Too many messages. Please try again in a few minutes.</p>
      )}
      {status === "error" && (
        <p className="note" role="status">
          Something went wrong. Please try again or reach us on WhatsApp.
        </p>
      )}
    </form>
  );
}
