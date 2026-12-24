"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const CONSENT_KEY = "tnc_analytics_consent";

export function ConsentAndAnalytics() {
  const pathname = usePathname();
  const [consent, setConsent] = React.useState<"granted" | "essential" | null>(null);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (saved === "granted" || saved === "essential") {
        setConsent(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  React.useEffect(() => {
    if (!mounted || consent !== "granted") return;
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType: "PAGE_VIEW", path: pathname }),
    }).catch(() => {});
  }, [pathname, consent, mounted]);

  function choose(value: "granted" | "essential") {
    setConsent(value);
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {
      // ignore
    }
  }

  if (!mounted || consent !== null) return null;

  return (
    <div
      role="region"
      aria-label="Cookie and privacy preference"
      className="fixed bottom-4 left-4 z-40 max-w-md rounded-[8px] border border-white/15 bg-[#111620]/95 p-5 shadow-xl backdrop-blur-md"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#E3BC82]">
        Privacy &amp; Cookies
      </p>
      <p className="mt-2 text-xs leading-relaxed text-[#B8BCC4]">
        We use essential cookies for portal sign-in and optional first-party
        analytics to improve our advisory notes. Zero third-party ad trackers.{" "}
        <Link href="/privacy" className="text-[#E3BC82] underline underline-offset-2">
          Read policy
        </Link>
        .
      </p>
      <div className="mt-3.5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => choose("granted")}
          className="rounded-[5px] bg-[#E3BC82] px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#0B0E13] hover:bg-[#ECCB98] cursor-pointer"
        >
          Accept Analytics
        </button>
        <button
          type="button"
          onClick={() => choose("essential")}
          className="rounded-[5px] border border-white/20 bg-transparent px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#F4F1EA] hover:border-[#E3BC82] cursor-pointer"
        >
          Essential Only
        </button>
      </div>
    </div>
  );
}
