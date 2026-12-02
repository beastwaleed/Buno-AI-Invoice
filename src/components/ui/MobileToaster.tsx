"use client";

import React, { useEffect, useRef, useState } from "react";
import { Toaster, toast, useSonner } from "sonner";

const AUTO_DISMISS_MS = 2600;
const LOADING_SAFETY_MS = 18000;

export const MobileToaster: React.FC = () => {
  const [isMobile, setIsMobile] = useState(false);
  const { toasts } = useSonner();
  const scheduledRef = useRef<Map<string | number, ReturnType<typeof setTimeout>>>(new Map());

  // Track viewport width to place toasts at top-center on mobile (out of thumb/keyboard zone)
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Deterministic auto-dismiss watchdog: guarantees toasts never freeze on mobile touch/hover
  useEffect(() => {
    const activeIds = new Set(toasts.map((t) => t.id));

    // Clean up timers for toasts that were already closed
    for (const [id, timer] of scheduledRef.current.entries()) {
      if (!activeIds.has(id)) {
        clearTimeout(timer);
        scheduledRef.current.delete(id);
      }
    }

    // Schedule deterministic dismiss for every toast
    for (const t of toasts) {
      const isLoading = t.type === "loading";
      const existing = scheduledRef.current.get(t.id);

      // If a loading toast transitioned into success/error/info, reset timer to crisp AUTO_DISMISS_MS
      if (existing && !isLoading) {
        clearTimeout(existing);
        scheduledRef.current.delete(t.id);
      }

      if (!scheduledRef.current.has(t.id)) {
        const delay = isLoading ? LOADING_SAFETY_MS : AUTO_DISMISS_MS;
        const timer = setTimeout(() => {
          toast.dismiss(t.id);
          scheduledRef.current.delete(t.id);
        }, delay);
        scheduledRef.current.set(t.id, timer);
      }
    }
  }, [toasts]);

  // Clear any pending timers on unmount
  useEffect(() => {
    return () => {
      for (const timer of scheduledRef.current.values()) {
        clearTimeout(timer);
      }
      scheduledRef.current.clear();
    };
  }, []);

  return (
    <Toaster
      position={isMobile ? "top-center" : "bottom-right"}
      duration={AUTO_DISMISS_MS}
      visibleToasts={2}
      closeButton
      gap={8}
      offset={isMobile ? 12 : 20}
      mobileOffset={{ top: 12, left: 12, right: 12 }}
      swipeDirections={["top", "left", "right", "bottom"]}
      toastOptions={{
        duration: AUTO_DISMISS_MS,
        className: "cursor-pointer",
        style: {
          background: "#FFFFFF",
          color: "#202124",
          border: "1px solid #E8E8E5",
          boxShadow: "0 8px 24px rgba(15, 23, 42, 0.12)",
          fontSize: "13px",
          borderRadius: "12px",
        },
      }}
    />
  );
};
