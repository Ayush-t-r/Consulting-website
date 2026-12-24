"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, PenSquare, Plus, Trash2 } from "lucide-react";
import { safeJsonParse } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";
import { Badge } from "@/components/ui/editorial";

interface CaseMetric {
  label: string;
  value: string;
  note: string;
}

interface CaseRecord {
  id: string;
  slug: string;
  code: string;
  title: string;
  clientDescriptor: string;
  sector: string;
  location: string;
  year: string;
  duration: string;
  summary: string;
  situation: string;
  diagnosis: string;
  intervention: string;
  outcome: string;
  metrics: string;
  imageUrl: string;
  imageAlt: string;
  serviceId: string | null;
  featured: boolean;
  published: boolean;
  sortOrder: number;
}

const IMAGE_PRESETS = [
  { value: "/images/case-manufacturing.jpg", label: "Industrial Warehouse" },
  { value: "/images/case-retail.jpg", label: "Modernist Retail" },
  { value: "/images/case-desk.jpg", label: "Partner Desk" },
  { value: "/images/hero-office.jpg", label: "Conference Room" },
];

export function CasesManager({
  initialCases,
  services,
}: {
  initialCases: CaseRecord[];
  services: Array<{ id: string; title: string }>;
}) {
  const [cases, setCases] = React.useState(initialCases);
  const [editing, setEditing] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const [form, setForm] = React.useState({
    id: "",
    code: "CS—015",
    title: "",
    clientDescriptor: "",
    sector: "Manufacturing",
    location: "",
    year: "2026",
    duration: "8 weeks",
    summary: "",
    situation: "",
    diagnosis: "",
    intervention: "",
    outcome: "",
    metric1Label: "Margin Lift",
    metric1Value: "",
    metric2Label: "Cycle Time",
    metric2Value: "",
    imageUrl: "/images/case-desk.jpg",
    serviceId: services[0]?.id || "",
    featured: false,
    published: true,
  });

  function openNew() {
    setForm({
      id: "",
      code: `CS—0${15 + cases.length}`,
      title: "",
      clientDescriptor: "",
      sector: "Manufacturing",
      location: "",
      year: "2026",
      duration: "8 weeks",
      summary: "",
      situation: "",
      diagnosis: "",
      intervention: "",
      outcome: "",
      metric1Label: "Margin Lift",
      metric1Value: "+320 bps",
      metric2Label: "Payback",
      metric2Value: "5 months",
      imageUrl: "/images/case-desk.jpg",
      serviceId: services[0]?.id || "",
      featured: false,
      published: true,
    });
    setEditing(true);
    setFeedback(null);
  }

  function openEdit(cs: CaseRecord) {
    const m = safeJsonParse<CaseMetric[]>(cs.metrics, []);
    setForm({
      id: cs.id,
      code: cs.code,
      title: cs.title,
      clientDescriptor: cs.clientDescriptor,
      sector: cs.sector,
      location: cs.location,
      year: cs.year,
      duration: cs.duration,
      summary: cs.summary,
      situation: cs.situation,
      diagnosis: cs.diagnosis,
      intervention: cs.intervention,
      outcome: cs.outcome,
      metric1Label: m[0]?.label || "",
      metric1Value: m[0]?.value || "",
      metric2Label: m[1]?.label || "",
      metric2Value: m[1]?.value || "",
      imageUrl: cs.imageUrl,
      serviceId: cs.serviceId || "",
      featured: cs.featured,
      published: cs.published,
    });
    setEditing(true);
    setFeedback(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const metrics = [
      { label: form.metric1Label, value: form.metric1Value, note: "Audited post-engagement" },
      ...(form.metric2Label && form.metric2Value
        ? [{ label: form.metric2Label, value: form.metric2Value, note: "Measured baseline delta" }]
        : []),
    ];

    const payload = {
      code: form.code,
      title: form.title,
      clientDescriptor: form.clientDescriptor,
      sector: form.sector,
      location: form.location,
      year: form.year,
      duration: form.duration,
      summary: form.summary,
      situation: form.situation,
      diagnosis: form.diagnosis,
      intervention: form.intervention,
      outcome: form.outcome,
      metrics,
      imageUrl: form.imageUrl,
      imageAlt: `${form.sector} advisory engagement`,
      serviceId: form.serviceId || null,
      featured: form.featured,
      published: form.published,
      sortOrder: 10,
    };

    const res = await fetch(form.id ? `/api/case-studies/${form.id}` : "/api/case-studies", {
      method: form.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setSaving(false);

    if (!res.ok) {
      setFeedback(data.error || "Could not save case study.");
      return;
    }

    setCases((prev) =>
      form.id
        ? prev.map((c) => (c.id === data.caseStudy.id ? data.caseStudy : c))
        : [data.caseStudy, ...prev]
    );
    setEditing(false);
    setFeedback("Case monograph saved.");
  }

  async function handleDelete(cs: CaseRecord) {
    if (!confirm(`Delete "${cs.title}"?`)) return;
    const res = await fetch(`/api/case-studies/${cs.id}`, { method: "DELETE" });
    if (res.ok) {
      setCases((prev) => prev.filter((c) => c.id !== cs.id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-5">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
            Headless CMS
          </p>
          <h1 className="mt-1 font-serif text-[2rem] font-normal text-ink">
            Case Monographs
          </h1>
        </div>
        {!editing ? (
          <Button type="button" onClick={openNew}>
            <Plus className="h-4 w-4" />
            Add Case Study
          </Button>
        ) : (
          <Button type="button" variant="outline" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        )}
      </div>

      {feedback ? (
        <p className="border-l-2 border-forest bg-forest/5 px-4 py-2.5 text-xs text-forest">
          {feedback}
        </p>
      ) : null}

      {editing ? (
        <form onSubmit={handleSave} className="space-y-5 border border-rule bg-sheet p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-12">
            <div className="sm:col-span-3">
              <Input
                label="Code"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                required
              />
            </div>
            <div className="sm:col-span-9">
              <Input
                label="Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-4">
            <Input
              label="Sector"
              value={form.sector}
              onChange={(e) => setForm({ ...form, sector: e.target.value })}
              required
            />
            <Input
              label="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              required
            />
            <Input
              label="Year"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              required
            />
            <Input
              label="Duration"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              required
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <Input
              label="Client Descriptor"
              value={form.clientDescriptor}
              onChange={(e) => setForm({ ...form, clientDescriptor: e.target.value })}
              placeholder="Confidential distributor"
              required
            />
            <Select
              label="Practice Area"
              value={form.serviceId}
              onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
              options={services.map((s) => ({ value: s.id, label: s.title }))}
            />
            <Select
              label="Cover Photograph"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              options={IMAGE_PRESETS}
            />
          </div>
          <div className="grid gap-5 border-t border-rule pt-4 sm:grid-cols-4">
            <Input
              label="Metric 1 Label"
              value={form.metric1Label}
              onChange={(e) => setForm({ ...form, metric1Label: e.target.value })}
              required
            />
            <Input
              label="Metric 1 Value"
              value={form.metric1Value}
              onChange={(e) => setForm({ ...form, metric1Value: e.target.value })}
              required
            />
            <Input
              label="Metric 2 Label"
              value={form.metric2Label}
              onChange={(e) => setForm({ ...form, metric2Label: e.target.value })}
            />
            <Input
              label="Metric 2 Value"
              value={form.metric2Value}
              onChange={(e) => setForm({ ...form, metric2Value: e.target.value })}
            />
          </div>
          <Textarea label="Summary" rows={2} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} required />
          <div className="grid gap-5 sm:grid-cols-2">
            <Textarea label="01 / Situation" rows={3} value={form.situation} onChange={(e) => setForm({ ...form, situation: e.target.value })} required />
            <Textarea label="02 / Diagnosis" rows={3} value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} required />
            <Textarea label="03 / Intervention" rows={3} value={form.intervention} onChange={(e) => setForm({ ...form, intervention: e.target.value })} required />
            <Textarea label="04 / Outcome" rows={3} value={form.outcome} onChange={(e) => setForm({ ...form, outcome: e.target.value })} required />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5">
            <div className="flex items-center gap-6 text-sm">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} className="accent-forest" />
                Published
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-forest" />
                Featured on Home
              </label>
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save Case Study"}
            </Button>
          </div>
        </form>
      ) : (
        <div className="divide-y divide-rule border border-rule bg-sheet">
          {cases.map((cs) => (
            <div key={cs.id} className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-oxblood">{cs.code}</span>
                  <Badge tone={cs.published ? "forest" : "muted"}>
                    {cs.published ? "Published" : "Draft"}
                  </Badge>
                  <span className="font-mono text-[10.5px] text-muted">
                    {cs.sector} &middot; {cs.location} &middot; {cs.year}
                  </span>
                </div>
                <h2 className="mt-1.5 font-serif text-xl font-normal text-ink">{cs.title}</h2>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={`/case-studies/${cs.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 rounded-[2px] border border-rule px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink hover:border-ink"
                >
                  View <ArrowUpRight className="h-3 w-3" />
                </Link>
                <button
                  type="button"
                  onClick={() => openEdit(cs)}
                  className="inline-flex items-center gap-1 rounded-[2px] border border-rule px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink hover:border-ink cursor-pointer"
                >
                  <PenSquare className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cs)}
                  className="rounded-[2px] border border-oxblood/30 p-1.5 text-oxblood hover:bg-oxblood hover:text-paper cursor-pointer"
                  aria-label={`Delete ${cs.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
