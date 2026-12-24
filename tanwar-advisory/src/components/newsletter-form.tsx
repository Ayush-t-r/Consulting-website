"use client";

import * as React from "react";
import { ArrowRight, Check } from "lucide-react";

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = React.useState("");
  const [name, setName] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = React.useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), name: name.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Could not subscribe.");
        return;
      }
      setStatus("done");
      setMessage(data.message || "Subscribed to monthly working notes.");
      setEmail("");
      setName("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please retry.");
    }
  }

  if (status === "done") {
    return (
      <p className="inline-flex items-center gap-2 text-sm text-forest">
        <Check className="h-4 w-4" />
        {message}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={compact ? "space-y-2.5" : "space-y-3"}>
      <div className={compact ? "flex flex-col gap-2 sm:flex-row" : "grid gap-3 sm:grid-cols-12"}>
        {!compact ? (
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name (optional)"
            aria-label="Name"
            className="rounded-[6px] border border-white/15 bg-[#0D1119] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#7D8593] focus:border-[#E3BC82] focus:outline-none sm:col-span-4"
          />
        ) : null}
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Work email address"
          aria-label="Work email address"
          className={`rounded-[6px] border border-white/15 bg-[#0D1119] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#7D8593] focus:border-[#E3BC82] focus:outline-none ${
            compact ? "flex-1" : "sm:col-span-5"
          }`}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className={`inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#E3BC82] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#0B0E13] transition-colors hover:bg-[#ECCB98] disabled:opacity-50 cursor-pointer ${
            compact ? "" : "sm:col-span-3"
          }`}
        >
          {status === "loading" ? "Saving…" : "Subscribe"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
      {status === "error" ? (
        <p className="text-xs text-oxblood">{message}</p>
      ) : (
        <p className="text-[11px] text-muted">
          One concise memo per month. Unsubscribe in a single click.
        </p>
      )}
    </form>
  );
}
