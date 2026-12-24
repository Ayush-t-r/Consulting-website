"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";
import { safeJsonParse } from "@/lib/utils";

interface ServiceItem {
  id: string;
  slug: string;
  indexCode: string;
  title: string;
  shortTitle: string;
  summary: string;
  description: string;
  deliverables: string;
  typicalWeeks: string;
  idealFor: string;
  feeRange: string;
  published: boolean;
}

export function ServicesManager({ initialServices }: { initialServices: ServiceItem[] }) {
  const [services, setServices] = React.useState(initialServices);
  const [activeId, setActiveId] = React.useState<string>(initialServices[0]?.id || "");
  const active = services.find((s) => s.id === activeId);

  const [form, setForm] = React.useState({
    title: active?.title || "",
    shortTitle: active?.shortTitle || "",
    summary: active?.summary || "",
    description: active?.description || "",
    deliverablesText: safeJsonParse<string[]>(active?.deliverables, []).join("\n"),
    typicalWeeks: active?.typicalWeeks || "",
    idealFor: active?.idealFor || "",
    feeRange: active?.feeRange || "",
    published: active?.published ?? true,
  });
  const [saving, setSaving] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!active) return;
    setForm({
      title: active.title,
      shortTitle: active.shortTitle,
      summary: active.summary,
      description: active.description,
      deliverablesText: safeJsonParse<string[]>(active.deliverables, []).join("\n"),
      typicalWeeks: active.typicalWeeks,
      idealFor: active.idealFor,
      feeRange: active.feeRange,
      published: active.published,
    });
    setMsg(null);
  }, [activeId, active]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!active) return;
    setSaving(true);
    setMsg(null);
    const res = await fetch(`/api/services/${active.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        shortTitle: form.shortTitle,
        summary: form.summary,
        description: form.description,
        deliverables: form.deliverablesText
          .split("\n")
          .map((d) => d.trim())
          .filter(Boolean),
        typicalWeeks: form.typicalWeeks,
        idealFor: form.idealFor,
        feeRange: form.feeRange,
        published: form.published,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      setServices((prev) => prev.map((s) => (s.id === active.id ? data.service : s)));
      setMsg("Practice updated on live site.");
    } else {
      setMsg(data.error || "Update failed.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-rule pb-5">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
          Headless CMS
        </p>
        <h1 className="mt-1 font-serif text-[2rem] font-normal text-ink">
          Practice Areas
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {services.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActiveId(s.id)}
            className={`rounded-[2px] border px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.08em] cursor-pointer ${
              activeId === s.id
                ? "border-forest bg-forest text-paper"
                : "border-rule bg-sheet text-ink-soft hover:border-ink"
            }`}
          >
            {s.indexCode} &middot; {s.shortTitle}
          </button>
        ))}
      </div>

      <form onSubmit={handleSave} className="space-y-5 border border-rule bg-sheet p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Practice Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <Input
            label="Short Label"
            value={form.shortTitle}
            onChange={(e) => setForm({ ...form, shortTitle: e.target.value })}
            required
          />
          <Input
            label="Typical Duration"
            value={form.typicalWeeks}
            onChange={(e) => setForm({ ...form, typicalWeeks: e.target.value })}
            required
          />
          <Input
            label="Indicative Fee Range"
            value={form.feeRange}
            onChange={(e) => setForm({ ...form, feeRange: e.target.value })}
            required
          />
        </div>
        <Textarea
          label="Card Summary"
          rows={2}
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          required
        />
        <Textarea
          label="Full Practice Overview"
          rows={4}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
        />
        <Textarea
          label="Deliverables (one per line)"
          rows={5}
          value={form.deliverablesText}
          onChange={(e) => setForm({ ...form, deliverablesText: e.target.value })}
          required
        />
        <Input
          label="Ideal Client Fit"
          value={form.idealFor}
          onChange={(e) => setForm({ ...form, idealFor: e.target.value })}
          required
        />
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5">
          <label className="inline-flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
              className="accent-forest"
            />
            Visible on public site
          </label>
          <div className="flex items-center gap-4">
            {msg ? <span className="text-xs text-forest">{msg}</span> : null}
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save Practice"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
