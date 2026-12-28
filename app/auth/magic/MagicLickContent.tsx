"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, AlertCircle } from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import { useUserStore } from "@/store/userStore";
import { stepPath } from "@/lib/onboarding";

const primaryLink =
  "flex w-full items-center justify-center rounded-md bg-primary py-3 text-white transition-opacity hover:opacity-90";

export default function MagicLinkContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const setUser = useUserStore((s) => s.setUser);

  const id = searchParams.get("id");
  const token = searchParams.get("token");

  const [errorMsg, setErrorMsg] = useState("");
  const [nextPath, setNextPath] = useState("");
  const sentFor = useRef("");

  const missing = !id || !token;
  const status = missing || errorMsg ? "error" : nextPath ? "success" : "verifying";

  useEffect(() => {
    if (!id || !token) return;

    const key = `${id}:${token}`;
    if (sentFor.current === key) return;
    sentFor.current = key;

    const verifyLink = async () => {
      try {
        const res = await fetch("/api/auth/magic/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, token }),
        });

        const data = await res.json().catch(() => null);

        if (!res.ok || !data?.user) {
          setErrorMsg(data?.message || "This link is no longer valid.");
          return;
        }

        setUser(data.user);
        setNextPath(data.user.onboarded ? "/" : stepPath(data.user.onboardingStep));
      } catch {
        setErrorMsg("We couldn't reach the server. Check your connection.");
      }
    };

    void verifyLink();
  }, [id, token, setUser]);

  useEffect(() => {
    if (!nextPath) return;
    const t = setTimeout(() => router.replace(nextPath), 1500);
    return () => clearTimeout(t);
  }, [nextPath, router]);

  const message = missing ? "This link is incomplete." : errorMsg;

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background p-4 text-foreground">
      <div className="w-full max-w-md space-y-6 rounded-xl border border-border p-6 text-center shadow-xl sm:p-8">
        <div role="status" className="space-y-4">
          <div className="flex justify-center">
            {status === "verifying" && <Spinner size={30} stroke={3} />}
            {status === "success" && <CheckCircle2 className="h-10 w-10 text-emerald-500" />}
            {status === "error" && <AlertCircle className="h-10 w-10 text-red-500" />}
          </div>

          <h1 className="font-heading text-2xl font-bold">
            {status === "verifying" && "Signing you in"}
            {status === "success" && "You're signed in"}
            {status === "error" && "We couldn't sign you in"}
          </h1>

          <p className="text-muted-foreground">
            {status === "verifying" && "Checking your link. This only takes a moment."}
            {status === "success" && "Taking you to Picskrypt."}
            {status === "error" && message}
          </p>
        </div>

        {status === "error" && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Sign-in links work once and expire after 15 minutes.
            </p>
            <Link href="/login" className={primaryLink}>
              Get a new link
            </Link>
            <Link
              href="/"
              className="inline-block text-sm text-muted-foreground underline underline-offset-4 hover:text-primary"
            >
              Continue as guest
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}