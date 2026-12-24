"use client";

import * as React from "react";
import { Download, Trash2 } from "lucide-react";
import { CONSULTATION_STATUSES, formatBookingDate } from "@/lib/utils";
import { Badge } from "@/components/ui/editorial";
import { Button } from "@/components/ui/button";

interface LeadRecord {
  id: string;
  referenceCode: string;
  fullName: string;
  email: string;
  company: string;
  role: string;
  phone: string | null;
  companySize: string;
  preferredDate: string;
  preferredSlot: string;
  challenge: string;
  status: string;
  notes: string | null;
  service: { title: string; slug: string } | null;
  createdAt: string;
}

export function LeadsManager({ initialLeads }: { initialLeads: LeadRecord[] }) {
  const [leads, setLeads] = React.useState(initialLeads);
  const [filter, setFilter] = React.useState("ALL");
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialLeads[0]?.id || null
  );
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);

  const selected = leads.find((l) => l.id === selectedId) || null;
  const [notesDraft, setNotesDraft] = React.useState(selected?.notes || "");
  const [statusDraft, setStatusDraft] = React.useState(selected?.status || "NEW");

  React.useEffect(() => {
    if (selected) {
      setNotesDraft(selected.notes || "");
      setStatusDraft(selected.status);
    }
  }, [selectedId, selected]);

  const filtered =
    filter === "ALL" ? leads : leads.filter((l) => l.status === filter);

  async function handleSave() {
    if (!selected) return;
    setSaving(true);
    setMessage(null);
    const res = await fetch(`/api/consultations/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: statusDraft, notes: notesDraft }),
    });
    setSaving(false);
    if (res.ok) {
      setLeads((prev) =>
        prev.map((l) =>
          l.id === selected.id
            ? { ...l, status: statusDraft, notes: notesDraft }
            : l
        )
      );
      setMessage("Saved changes.");
    } else {
      setMessage("Could not save changes.");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this consultation record permanently?")) return;
    const res = await fetch(`/api/consultations/${id}`, { method: "DELETE" });
    if (res.ok) {
      setLeads((prev) => prev.filter((l) => l.id !== id));
      if (selectedId === id) setSelectedId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-5">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
            Pipeline &amp; Bookings
          </p>
          <h1 className="mt-1 font-serif text-[2rem] font-normal text-ink">
            Leads &amp; Consultations
          </h1>
        </div>
        <a
          href="/api/consultations/export"
          className="inline-flex items-center gap-2 rounded-[2px] border border-rule-strong bg-sheet px-4 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink hover:border-ink"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </a>
      </div>

      <div className="flex flex-wrap gap-2">
        {["ALL", ...CONSULTATION_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`rounded-[2px] border px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.1em] cursor-pointer ${
              filter === st
                ? "border-ink bg-ink text-paper"
                : "border-rule bg-sheet text-ink-soft hover:border-ink"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="divide-y divide-rule border border-rule bg-sheet lg:col-span-5">
          {filtered.map((lead) => (
            <button
              key={lead.id}
              type="button"
              onClick={() => setSelectedId(lead.id)}
              className={`block w-full px-5 py-4 text-left transition-colors cursor-pointer ${
                selectedId === lead.id ? "bg-paper-warm" : "hover:bg-paper-warm/50"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-ink">{lead.company}</p>
                <Badge
                  tone={
                    lead.status === "NEW"
                      ? "oxblood"
                      : lead.status === "BOOKED"
                      ? "forest"
                      : "default"
                  }
                >
                  {lead.status}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-ink-soft">
                {lead.fullName} &middot; {lead.role}
              </p>
              <p className="mt-1.5 font-mono text-[10px] text-muted">
                {lead.referenceCode} &middot; {formatBookingDate(lead.preferredDate)} &middot;{" "}
                {lead.preferredSlot}
              </p>
            </button>
          ))}
          {filtered.length === 0 ? (
            <p className="p-6 text-sm text-muted">No leads in this status.</p>
          ) : null}
        </div>

        <div className="border border-rule bg-sheet p-6 sm:p-7 lg:col-span-7">
          {!selected ? (
            <p className="text-sm text-muted">Select an inquiry to inspect details.</p>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rule pb-4">
                <div>
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-oxblood">
                    {selected.referenceCode}
                  </p>
                  <h2 className="mt-1 font-serif text-[1.75rem] font-normal text-ink">
                    {selected.company}
                  </h2>
                  <p className="text-sm text-muted">
                    {selected.fullName}, {selected.role} &middot; {selected.companySize} staff
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(selected.id)}
                  className="inline-flex items-center gap-1 rounded-[2px] border border-oxblood/30 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-oxblood hover:bg-oxblood hover:text-paper cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>

              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                    Email
                  </dt>
                  <dd className="mt-0.5 text-ink">{selected.email}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                    Phone
                  </dt>
                  <dd className="mt-0.5 text-ink">{selected.phone || "—"}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                    Practice Area
                  </dt>
                  <dd className="mt-0.5 text-ink">{selected.service?.title || "General"}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                    Requested Slot
                  </dt>
                  <dd className="mt-0.5 text-ink">
                    {formatBookingDate(selected.preferredDate)} &middot; {selected.preferredSlot}
                  </dd>
                </div>
              </dl>

              <div className="border-t border-rule pt-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Client Challenge Note
                </p>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                  {selected.challenge}
                </p>
              </div>

              <div className="space-y-4 border-t border-rule pt-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="lead-status"
                      className="block font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
                    >
                      Pipeline Status
                    </label>
                    <select
                      id="lead-status"
                      value={statusDraft}
                      onChange={(e) => setStatusDraft(e.target.value)}
                      className="mt-1.5 w-full rounded-[2px] border border-rule bg-sheet px-3 py-2 text-sm text-ink"
                    >
                      {CONSULTATION_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="lead-notes"
                    className="block font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
                  >
                    Internal Partner Notes
                  </label>
                  <textarea
                    id="lead-notes"
                    rows={3}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Preparation notes, next step, fee fit..."
                    className="mt-1.5 w-full rounded-[2px] border border-rule bg-sheet px-3 py-2 text-sm text-ink"
                  />
                </div>
                <div className="flex items-center gap-4">
                  <Button type="button" onClick={handleSave} disabled={saving}>
                    {saving ? "Saving…" : "Save Updates"}
                  </Button>
                  {message ? (
                    <span className="text-xs text-forest">{message}</span>
                  ) : null}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
