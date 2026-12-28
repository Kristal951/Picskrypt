"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Mail, MailCheck, RefreshCw } from "lucide-react";
import { useUserStore } from "@/store/userStore";
import { getMe } from "@/lib/api";
import GoogleSignInButton from "@/components/google/GoogleSignInButton";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COOLDOWN_SECONDS = 60;

const Register = () => {
  const router = useRouter();

  const email = useUserStore((s) => s.magicEmail);
  const status = useUserStore((s) => s.magicStatus);
  const errorMsg = useUserStore((s) => s.magicErrorMsg);
  const cooldown = useUserStore((s) => s.magicCooldown);
  const setEmail = useUserStore((s) => s.setMagicEmail);
  const setCooldown = useUserStore((s) => s.setMagicCooldown);
  const sendMagicLink = useUserStore((s) => s.sendMagicLink);
  const resetMagic = useUserStore((s) => s.resetMagic);

  const [googleError, setGoogleError] = useState("");
  const [resending, setResending] = useState(false);

  const emailValid = EMAIL_RE.test(email.trim());
  const sending = status === "sending";
  const showSent = status === "sent" || resending;

  useEffect(() => {
    resetMagic();
  }, [resetMagic]);

  useEffect(() => {
    let cancelled = false;
    getMe()
      .then((user) => {
        if (user && !cancelled) router.replace("/");
      })
      .catch(() => { });
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown, setCooldown]);

  const sendLink = () => sendMagicLink({ cooldownSeconds: COOLDOWN_SECONDS });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailValid || sending || cooldown > 0) return;
    setGoogleError("");
    sendLink();
  };

  const onResend = async () => {
    setResending(true);
    try {
      await sendLink();
    } finally {
      setResending(false);
    }
  };

  return (
    <main className="relative flex min-h-screen w-full items-center overflow-hidden justify-center p-4 font-sans text-foreground selection:bg-primary/20">
      <Image
        src="/assets/auth-bg-image.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-black/40" />

      <div className="relative z-10 w-full max-w-md space-y-6 rounded-xl bg-background p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <img src="/assets/mark.svg" alt="Picskrypt" className="h-12 w-auto md:h-14" />
          <div className="space-y-1">
            <h1 className="font-heading text-2xl font-bold">
              {showSent ? "Check your email" : "Welcome to Picskrypt"}
            </h1>
            <p className="text-base text-muted-foreground">
              {showSent ? (
                <>
                  We sent a sign-in link to{" "}
                  <span className="break-all font-medium text-foreground">{email}</span>
                </>
              ) : (
                "Create your account and capture the unseen."
              )}
            </p>
          </div>
        </div>

        {showSent ? (
          <div className="space-y-4 text-center">
            <MailCheck className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
            <button
              type="button"
              onClick={onResend}
              disabled={resending || cooldown > 0}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-primary py-3 text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {resending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              {cooldown > 0 ? `Resend link in ${cooldown}s` : "Resend link"}
            </button>
            <button
              type="button"
              onClick={resetMagic}
              className="text-sm text-muted-foreground underline underline-offset-4 hover:text-primary"
            >
              Use a different email
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <GoogleSignInButton redirectTo="/" onError={setGoogleError} className="w-full" />

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex-1 border-t border-border" />
              or
              <div className="flex-1 border-t border-border" />
            </div>

            <form onSubmit={onSubmit} className="space-y-3">
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  aria-label="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full rounded-md border border-border bg-background py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {status === "error" && errorMsg && (
                <p role="alert" className="text-sm text-red-500">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={!emailValid || sending || cooldown > 0}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-primary py-3 text-white transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                {sending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : cooldown > 0 ? (
                  `Try again in ${cooldown}s`
                ) : (
                  <>
                    Send link
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        <p className="text-center text-sm text-muted-foreground">
          By continuing, you agree to our{" "}
          <Link href="/terms" className="underline underline-offset-4 hover:text-primary">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline underline-offset-4 hover:text-primary">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </main>
  );
};

export default Register;