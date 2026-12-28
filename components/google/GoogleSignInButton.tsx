"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { Loader2, AlertCircle } from "lucide-react";
import { useGoogleSignIn } from "@/hooks/useGoogleSignIn";
import { getGoogleNonce } from "@/lib/api";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

type Props = {
    redirectTo?: string;
    onError?: (message: string) => void;
    className?: string;
};

export default function GoogleSignInButton({
    redirectTo = "/",
    onError,
    className = "",
}: Props) {
    const ref = useRef<HTMLDivElement>(null);

    const [scriptReady, setScriptReady] = useState(false);
    const [buttonReady, setButtonReady] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);

    const onErrorRef = useRef(onError);

    const report = useCallback((message: string) => {
        setError(message);
        onErrorRef.current?.(message);
    }, []);

    const handleSignInError = useCallback(
        (message: string) => {
            report(message);
            setAttempt((n) => n + 1);
        },
        [report]
    );

    const signIn = useGoogleSignIn({ redirectTo, onError: handleSignInError });
    const signInRef = useRef(signIn);

    useEffect(() => {
        onErrorRef.current = onError;
        signInRef.current = signIn;
    });

    useEffect(() => {
        const gsi = window.google?.accounts.id;
        const el = ref.current;

        if (!scriptReady || !gsi || !el || !CLIENT_ID) return;

        let cancelled = false;

        const initializeGoogle = async () => {
            try {
                const nonce = await getGoogleNonce();

                if (cancelled) return;

                gsi.initialize({
                    client_id: CLIENT_ID,
                    nonce,
                    callback: async (res) => {
                        setError("");
                        setIsLoading(true);

                        try {
                            await signInRef.current(res.credential);
                        } catch {
                            handleSignInError(
                                "Google sign-in failed. Please try again."
                            );
                        } finally {
                            setIsLoading(false);
                        }
                    },
                    itp_support: true,
                    use_fedcm_for_button: true,
                });

                el.innerHTML = "";

                gsi.renderButton(el, {
                    type: "standard",
                    theme: "outline",
                    size: "large",
                    text: "continue_with",
                    shape: "rectangular",
                    logo_alignment: "left",
                    width: Math.min(
                        400,
                        Math.max(200, el.clientWidth || 320)
                    ),
                });

                setButtonReady(true);
            } catch {
                if (!cancelled) {
                    report("Unable to initialize Google Sign-In.");
                }
            }
        };

        void initializeGoogle();

        return () => {
            cancelled = true;
        };
    }, [scriptReady, attempt, report, handleSignInError]);

    if (!CLIENT_ID) return null;

    return (
        <>
            <Script
                id="google-gsi"
                src="https://accounts.google.com/gsi/client"
                strategy="afterInteractive"
                onReady={() => setScriptReady(true)}
                onError={() => report("Failed to load Google Sign-In.")}
            />

            <div className={`w-full space-y-2 ${className}`}>
                <div className="relative min-h-11 w-full">
                    {!buttonReady && !error && (
                        <div
                            aria-hidden="true"
                            className="h-11 w-full animate-pulse rounded-lg border border-border bg-muted"
                        />
                    )}

                    <div
                        ref={ref}
                        className={`flex w-full justify-center
                            ${!buttonReady ? "pointer-events-none absolute inset-0 opacity-0" : ""}
                            ${isLoading ? "pointer-events-none" : ""}
                        `}
                    />

                    {isLoading && (
                        <div
                            role="status"
                            className="absolute inset-0 z-10 flex items-center justify-center gap-2 rounded-lg border border-border bg-muted text-sm font-medium text-muted-foreground"
                        >
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Signing you in...</span>
                        </div>
                    )}
                </div>

                {error && (
                    <div
                        role="alert"
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-center text-xs font-medium text-red-600"
                    >
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}
            </div>
        </>
    );
}