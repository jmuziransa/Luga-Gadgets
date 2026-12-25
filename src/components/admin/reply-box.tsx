"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { replyLink } from "@/lib/reply";

export default function ReplyBox({ contact, name, onConfirm }: { contact: string; name: string; onConfirm: () => void }) {
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState(contact);
  const [text, setText] = useState(`Hello ${name}, `);
  const [asked, setAsked] = useState(false);
  if (!open) return <Button type="button" onClick={() => setOpen(true)}>Reply</Button>;
  const link = replyLink(to, text);
  return (
    <div className="flex flex-col gap-2 whitespace-normal">
      <Input aria-label="Send to" value={to} onChange={(e) => setTo(e.target.value)} />
      <textarea aria-label="Your reply" rows={4} maxLength={1000} autoFocus value={text} onChange={(e) => setText(e.target.value)} className="rounded-lg border border-line p-2 text-base" />
      {link ? (
        <a href={link.url} target="_blank" rel="noreferrer" onClick={() => setAsked(true)} className="rounded-xl bg-brand px-4 py-2.5 text-center font-semibold text-white">
          Send with {link.via} to {link.to}
        </a>
      ) : (
        <p role="alert" className="text-bad">This is not a complete phone number or email. Correct it above, for example 0772123456.</p>
      )}
      {asked && (
        <div role="group" aria-label="Was it sent?" className="flex flex-wrap items-center gap-2">
          <span className="w-full font-semibold">Did you send it?</span>
          <Button type="button" onClick={() => { onConfirm(); setAsked(false); setOpen(false); }}>Yes, mark as replied</Button>
          <Button type="button" variant="outline" onClick={() => setAsked(false)}>Not yet</Button>
        </div>
      )}
    </div>
  );
}
