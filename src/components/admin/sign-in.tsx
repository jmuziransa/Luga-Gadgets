"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Lock, LogIn } from "lucide-react";
import { login } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignIn() {
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#e3e7f5] via-[#eef1f9] to-[#f7f9fc] p-6">
      <motion.div
        className="w-full max-w-sm"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <Card>
          <CardContent className="p-6 pt-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand text-white">
                <Lock className="size-5" />
              </span>
              <div>
                <p className="text-[15px] font-bold text-ink">Luga Gadgets</p>
                <p className="text-[12px] font-medium text-muted">
                  Admin dashboard
                </p>
              </div>
            </div>
            <h1 className="sr-only">Admin sign-in</h1>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const value = new FormData(e.currentTarget).get("password");
                start(async () => {
                  const ok = await login(String(value));
                  if (ok !== true)
                    setError(ok === "limited" ? "Too many attempts. Try again in 15 minutes." : "Incorrect admin password.");
                });
              }}
              className="flex flex-col gap-4"
            >
              <Label>
                Password
                <Input
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  required
                  autoFocus
                  placeholder="Admin password"
                />
              </Label>
              {error && (
                <p className="text-[13px] font-semibold text-bad">{error}</p>
              )}
              <Button type="submit" disabled={busy} className="w-full">
                <LogIn className="size-4" />
                {busy ? "Signing in…" : "Sign in"}
              </Button>
            </form>
            <p className="mt-4 text-center text-[12px] text-muted">
              <Link href="/" className="font-semibold text-brand hover:underline">
                ← Back to the store
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
