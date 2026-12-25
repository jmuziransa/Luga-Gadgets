"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { KeyRound, LogOut, Mail, Smartphone } from "lucide-react";
import { changePassword, logout, logoutAll } from "@/app/admin/actions";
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
import { Separator } from "@/components/ui/separator";

export default function SettingsForm({
  phone,
  email,
}: {
  phone: string;
  email: string;
}) {
  const [message, notify] = useState("");
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const current = String(data.get("current") || "");
    const next = String(data.get("next") || "");
    if (next !== String(data.get("confirm") || ""))
      return notify("The new passwords do not match.");
    start(async () => {
      try {
        notify(await changePassword(current, next));
        form.reset();
      } catch {
        notify("Unable to update the password. Please try again.");
      }
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
          <CardDescription>
            Replaces the ADMIN_PASSWORD value for future sign-ins. Use at
            least 8 characters.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={submit}>
            <Label>
              Current password
              <Input
                type="password"
                name="current"
                required
                autoComplete="current-password"
              />
            </Label>
            <Label>
              New password
              <Input
                type="password"
                name="next"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </Label>
            <Label>
              Confirm new password
              <Input
                type="password"
                name="confirm"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </Label>
            <div className="flex items-center gap-3">
              <Button type="submit" disabled={pending}>
                <KeyRound className="size-4" />
                {pending ? "Updating…" : "Update password"}
              </Button>
              {message && (
                <span
                  role="status"
                  className="text-[13px] font-semibold text-muted"
                >
                  {message}
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Store contact details</CardTitle>
            <CardDescription>
              Where customer orders and enquiries are sent
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="flex items-center gap-3 text-[13.5px] font-semibold text-ink">
              <span className="flex size-8 items-center justify-center rounded-full bg-brand/10 text-brand">
                <Smartphone className="size-4" />
              </span>
              {phone || "No WhatsApp number set"}
            </p>
            <p className="flex items-center gap-3 text-[13.5px] font-semibold text-ink">
              <span className="flex size-8 items-center justify-center rounded-full bg-violet/10 text-violet">
                <Mail className="size-4" />
              </span>
              {email || "No order email set"}
            </p>
            <Separator />
            <Button variant="outline" asChild>
              <Link href="/admin/store">Edit in store management</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Session</CardTitle>
            <CardDescription>
              Sign-ins last 8 hours on this device.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" onClick={() => logout()}>
              <LogOut className="size-4" /> Sign out
            </Button>
            <Button variant="outline" className="ml-2" onClick={() => logoutAll()}>Sign out of all devices</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
