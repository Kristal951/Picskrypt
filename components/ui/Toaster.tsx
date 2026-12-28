"use client";

import { Toaster as Sonner } from "sonner";

const Toaster = () => {
    return (
        <Sonner
            position="top-right"
            richColors
            closeButton
            duration={4000}
            theme="light"
            toastOptions={{
                style: {
                    fontFamily: "var(--font-inter)",
                    borderRadius: "12px",
                },
            }}
        />
    );
};

export default Toaster;