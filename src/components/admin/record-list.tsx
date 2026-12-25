"use client";
import { useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { timeAgo } from "@/lib/time";

export type RecordItem = {
  id: number;
  title: string;
  lines: string[];
  side?: ReactNode;
  icon?: ReactNode;
  createdAt: string;
  show?: boolean;
  detail: ReactNode;
};

// Compact rows: tap for details, swipe left (or use the button) to delete.
export default function RecordList({ items, onDelete, onOpen }: {
  items: RecordItem[];
  onDelete?: (id: number) => void;
  onOpen?: (id: number) => void;
}) {
  const [openId, setOpenId] = useState<number | null>(null);
  const dragged = useRef(false);
  const startX = useRef<number | null>(null);
  const [swipe, setSwipe] = useState<{ id: number; dx: number } | null>(null);
  const current = items.find((i) => i.id === openId);
  const remove = (id: number) => {
    if (!onDelete || !confirm("Delete this entry?")) return;
    setOpenId(null);
    onDelete(id);
  };
  return (
    <>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {items.filter((i) => i.show !== false).map((item) => (
          <li key={item.id} className={`relative overflow-hidden rounded-xl ${swipe?.id === item.id && swipe.dx < 0 ? "bg-bad" : ""}`}>
            {onDelete && <Trash2 className="absolute right-5 top-1/2 size-5 -translate-y-1/2 text-white" />}
            <div
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOpenId(item.id)}
              onPointerDown={(e) => {
                dragged.current = false;
                if (!onDelete) return;
                startX.current = e.clientX;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (startX.current === null) return;
                const dx = Math.min(0, e.clientX - startX.current);
                if (dx < -8) dragged.current = true;
                setSwipe({ id: item.id, dx });
              }}
              onPointerUp={(e) => {
                if (startX.current === null) return;
                const dx = e.clientX - startX.current;
                startX.current = null;
                setSwipe(null);
                if (dx < -100) remove(item.id);
              }}
              onPointerCancel={() => {
                startX.current = null;
                setSwipe(null);
              }}
              style={{ touchAction: "pan-y", transform: swipe?.id === item.id ? `translateX(${swipe.dx}px)` : undefined }}
              onClick={() => {
                if (dragged.current) return;
                setOpenId(item.id);
                onOpen?.(item.id);
              }}
              className="relative flex w-full select-none cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-3 text-left"
            >
              {item.icon}
              <span className="min-w-0 flex-1">
                <b className="block truncate text-[13px] text-ink">{item.title}</b>
                {item.lines.map((line, i) => (
                  <span key={i} className="block truncate text-[12px] text-muted">{line}</span>
                ))}
                <span className="mt-1 block text-[11px] font-semibold text-muted">{timeAgo(item.createdAt)}</span>
              </span>
              {item.side}
            </div>
          </li>
        ))}
      </ul>
      <Dialog.Root open={!!current} onOpenChange={(open) => !open && setOpenId(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40" />
          <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-50 flex max-h-[85vh] w-[min(92vw,460px)] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-start gap-3">
              <Dialog.Title className="min-w-0 flex-1 break-words text-[15px] font-extrabold text-ink">{current?.title}</Dialog.Title>
              <Dialog.Close aria-label="Close" className="cursor-pointer text-muted"><X className="size-4" /></Dialog.Close>
            </div>
            {current && (
              <>
                <div className="flex flex-col gap-3 whitespace-pre-line break-words text-[13px] text-ink">{current.detail}</div>
                <p className="text-[12px] text-muted">{new Date(current.createdAt).toLocaleString("en-GB", { timeZone: "Africa/Kampala", dateStyle: "full", timeStyle: "short" })}</p>
                {onDelete && (
                  <Button type="button" variant="outline" className="text-bad" onClick={() => remove(current.id)}>
                    <Trash2 className="size-4" /> Delete
                  </Button>
                )}
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
