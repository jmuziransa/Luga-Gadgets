"use client";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function CategorySettings({ name, warranty, phone, pending, error, onClose, onSave }: {
  name: string;
  warranty: number;
  phone: boolean;
  pending: boolean;
  error: string;
  onClose: () => void;
  onSave: (name: string, warranty: number, phone: boolean) => void;
}) {
  const [newName, setName] = useState(name);
  const [time, setTime] = useState(String(warranty));
  const [isPhone, setPhone] = useState(phone);
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40" />
        <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,400px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-5 shadow-xl">
          <Dialog.Title className="mb-3 text-[15px] font-extrabold text-ink">Category settings</Dialog.Title>
          <form className="flex flex-col gap-3 text-[13px] font-semibold text-ink" onSubmit={(e) => { e.preventDefault(); onSave(newName.trim(), Number(time), isPhone); }}>
            <label>Name<Input value={newName} maxLength={40} required onChange={(e) => setName(e.target.value)} /></label>
            <label>Warranty in months (0 for none)<Input type="number" min={0} max={120} value={time} onChange={(e) => setTime(e.target.value)} /></label>
            <label className="flex items-center gap-2"><input type="checkbox" style={{ width: 16, flex: "none" }} checked={isPhone} onChange={(e) => setPhone(e.target.checked)} /> Use phone specification boxes</label>
            {error && <p role="alert" className="text-bad">{error}</p>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={pending || !newName.trim()}>Save</Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
