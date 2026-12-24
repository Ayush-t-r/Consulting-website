"use client";

import * as React from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";

export function ContactFormClient() {
  const [form, setForm] = React.useState({
    fullName: "",
    email: "",
    company: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send message.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="border border-forest/30 bg-forest/5 p-8">
        <div className="flex items-center gap-2 text-forest">
          <CheckCircle2 className="h-5 w-5" />
          <p className="font-mono text-[11px] uppercase tracking-[0.14em]">
            Message Logged
          </p>
        </div>
        <h2 className="mt-3 font-serif text-[1.9rem] font-normal text-ink">
          Thank you for writing in.
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Our desk reviews every note directly and responds within one business
          day.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 border border-rule bg-sheet p-7 sm:p-10">
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Full Name"
          value={form.fullName}
          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          required
        />
        <Input
          label="Work Email"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <Input
          label="Organization (Optional)"
          value={form.company}
          onChange={(e) => setForm({ ...form, company: e.target.value })}
        />
        <Input
          label="Phone (Optional)"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
      </div>
      <Input
        label="Subject"
        placeholder="Press, speaking, partnership, or advisory inquiry"
        value={form.subject}
        onChange={(e) => setForm({ ...form, subject: e.target.value })}
        required
      />
      <Textarea
        label="Message"
        rows={5}
        value={form.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
        placeholder="Share a brief note on how we can help..."
        required
      />
      {error ? (
        <p role="alert" className="border-l-2 border-oxblood bg-oxblood/5 px-3 py-2 text-xs text-oxblood">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Send Message
        <ArrowRight className="h-4 w-4" />
      </Button>
    </form>
  );
}
