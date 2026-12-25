"use client";
import { uploadProductImage } from "@/app/admin/actions";
import { prepareImage } from "@/lib/background";
import { publishSettings } from "@/app/admin/actions";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Save, X } from "lucide-react";
import { type Store, policies } from "@/app/catalog";
import { save } from "@/app/admin/actions";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import FrontPage from "./front-page";
import CategoriesPanel from "./categories-panel";

// Store management: category/product management lives on dedicated pages while
// policies and contact settings are edited and published here.
export default function StoreEditor({ store }: { store: Store }) {
  const router = useRouter();
  const [phone, setPhone] = useState(store.phone);
  const [email, setEmail] = useState(store.email);
  const [draftPolicies, setDraftPolicies] = useState(store.policies);
  const [titles, setTitles] = useState(store.policyTitles ?? {});
  const [callPhone, setCallPhone] = useState(store.callPhone ?? "");
  const [rate, setRate] = useState(String(store.rate ?? 3700));
  const [shareImage, setShareImage] = useState(store.shareImage ?? "");
  const [hero, setHero] = useState(store.hero ?? []);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();

  function publish() {
    start(async () => {
      try {
        const result = await publishSettings({
          phone: phone.replace(/[\s+-]/g, ""),
          email: email.trim(),
          policies: draftPolicies,
          policyTitles: titles,
          hero,
          shareImage,
          callPhone,
          rate: Number(rate),
        });
        setMessage(result);
        if (result === "Changes published.") {
          setDirty(false);
          router.refresh();
        }
      } catch {
        setMessage("Unable to publish. Please try again.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <Tabs defaultValue="Products">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="Products">Products</TabsTrigger>
            <TabsTrigger value="Front">Front page</TabsTrigger>
            <TabsTrigger value="Policies">Policies</TabsTrigger>
            <TabsTrigger value="Settings">Settings</TabsTrigger>
          </TabsList>
          {message && (
            <span
              role="status"
              className={
                "inline-flex items-center gap-1.5 text-[12.5px] font-semibold " +
                (message === "Changes published." ? "text-good" : "text-bad")
              }
            >
              {message === "Changes published." && <Check className="size-4" />}
              {message}
              <button
                aria-label="Dismiss message"
                onClick={() => setMessage("")}
                className="cursor-pointer opacity-60 hover:opacity-100"
              >
                <X className="size-3.5" />
              </button>
            </span>
          )}
        </div>

        <TabsContent value="Products">
          <CategoriesPanel store={store} />
        </TabsContent>

        <TabsContent value="Front">
          <p className="mb-3 text-sm text-muted-foreground">Choose the large products at the top of the home page, then publish.</p>
          <FrontPage products={store.products} value={hero} onChange={(next) => { setHero(next); setDirty(true); setMessage(""); }} />
        </TabsContent>

        <TabsContent value="Policies">
          <Card>
            <CardHeader>
              <CardTitle>Store policies</CardTitle>
              <CardDescription>
                Shown on the public policy pages and linked from the footer.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {Object.entries(policies).map(([id, title]) => (
                <Label key={id} className="gap-2">
                  {title}
                  <Input
                    aria-label={`${title} page title`}
                    maxLength={80}
                    value={titles[id] ?? title}
                    onChange={(e) => {
                      setDirty(true);
                      setMessage("");
                      setTitles({ ...titles, [id]: e.target.value });
                    }}
                  />
                  <Textarea
                    rows={6}
                    value={draftPolicies[id] ?? ""}
                    onChange={(e) => {
                      setDirty(true);
                      setMessage("");
                      setDraftPolicies({
                        ...draftPolicies,
                        [id]: e.target.value,
                      });
                    }}
                  />
                </Label>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="Settings">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Store contact details</CardTitle>
              <CardDescription>
                Used for WhatsApp orders, email orders and contact links.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Label>
                WhatsApp number with country code
                <Input
                  placeholder="256…"
                  value={phone}
                  onChange={(e) => {
                    setDirty(true);
                    setMessage("");
                    setPhone(e.target.value.replace(/[\s+-]/g, ""));
                  }}
                />
                <small>
                  Leave blank to open the WhatsApp recipient picker instead of a
                  direct chat.
                </small>
              </Label>
              <Label>
                Phone number for calls
                <Input value={callPhone} onChange={(e) => { setDirty(true); setCallPhone(e.target.value.replace(/\D/g, "")); }} />
              </Label>
              <Label>
                Shillings per US dollar
                <Input inputMode="numeric" value={rate} onChange={(e) => { setDirty(true); setRate(e.target.value.replace(/\D/g, "")); }} />
              </Label>
              <Label>
                Link preview picture (shown when your link is shared)
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const form = new FormData();
                  form.append("file", (await prepareImage(file, false)).file);
                  const result = await uploadProductImage(form);
                  if (result.ok) { setShareImage(result.url); setDirty(true); } else alert(result.message);
                }} />
              </Label>
              <img src={shareImage || "/og.jpg?v=2"} alt="Link preview" className="max-h-40 w-fit rounded-xl border border-line" />
              {shareImage && <Button type="button" variant="outline" onClick={() => { setShareImage(""); setDirty(true); }}>Use the default picture</Button>}
              <Label>
                Order email address
                <Input
                  type="email"
                  placeholder="orders@example.com"
                  value={email}
                  onChange={(e) => {
                    setDirty(true);
                    setMessage("");
                    setEmail(e.target.value);
                  }}
                />
                <small>
                  Used for the “Order by Email” button in the shopping bag.
                  Leave blank to hide it.
                </small>
              </Label>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="sticky bottom-3 z-10 flex items-center justify-between gap-3 rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-[0_8px_30px_rgba(16,26,46,0.08)] backdrop-blur">
        <span className="text-[12.5px] font-semibold text-muted">
          {dirty ? "You have unpublished policy or setting changes." : "All changes are published."}
        </span>
        <Button onClick={publish} disabled={pending || !dirty}>
          <Save className="size-4" />
          {pending ? "Publishing…" : "Publish changes"}
        </Button>
      </div>
    </div>
  );
}
