"use client";

import * as React from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Badge } from "@/components/ui/editorial";

export function GrowthManager({
  subscribers,
  contacts,
  privacyRequests,
  initialInvoices,
  initialCrm,
}: {
  subscribers: Array<{ id: string; email: string; name: string | null; status: string; createdAt: string }>;
  contacts: Array<{ id: string; fullName: string; email: string; subject: string; message: string; status: string; createdAt: string }>;
  privacyRequests: Array<{ id: string; email: string; requestType: string; status: string; createdAt: string }>;
  initialInvoices: Array<{ id: string; invoiceNumber: string; company: string; title: string; amountInr: number; status: string; dueDate: string }>;
  initialCrm: { providerName: string; webhookUrl: string | null; autoSync: boolean; lastSyncAt: string | null } | null;
}) {
  const [crmProvider, setCrmProvider] = React.useState(initialCrm?.providerName || "Webhook / HubSpot-compatible");
  const [webhookUrl, setWebhookUrl] = React.useState(initialCrm?.webhookUrl || "");
  const [crmMsg, setCrmMsg] = React.useState<string | null>(null);
  const [syncing, setSyncing] = React.useState(false);

  const [invoices, setInvoices] = React.useState(initialInvoices);
  const [invForm, setInvForm] = React.useState({
    clientName: "",
    clientEmail: "",
    company: "",
    title: "",
    description: "Fixed-scope advisory milestone",
    amountInr: "250000",
    dueDate: "2027-01-20",
  });
  const [invMsg, setInvMsg] = React.useState<string | null>(null);

  async function saveCrm(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/crm/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save",
        providerName: crmProvider,
        webhookUrl,
        autoSync: Boolean(webhookUrl),
      }),
    });
    setCrmMsg(res.ok ? "CRM settings saved." : "Could not save settings.");
  }

  async function runSync() {
    setSyncing(true);
    setCrmMsg(null);
    const res = await fetch("/api/crm/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "sync" }),
    });
    const data = await res.json();
    setSyncing(false);
    setCrmMsg(
      res.ok
        ? `Synced ${data.syncedCount} lead(s) (${data.mode}).`
        : "Sync failed."
    );
  }

  async function createInvoice(e: React.FormEvent) {
    e.preventDefault();
    setInvMsg(null);
    const res = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...invForm, amountInr: Number(invForm.amountInr) }),
    });
    const data = await res.json();
    if (!res.ok) {
      setInvMsg(data.error || "Could not create invoice.");
      return;
    }
    setInvoices((prev) => [data.invoice, ...prev]);
    setInvMsg(`Issued ${data.invoice.invoiceNumber} — live on /pay.`);
    setInvForm({ ...invForm, clientName: "", clientEmail: "", company: "", title: "" });
  }

  return (
    <div className="space-y-10">
      {/* CRM Integration */}
      <section className="border border-rule bg-sheet p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-oxblood">
              CRM Integration
            </p>
            <h2 className="mt-1 font-serif text-2xl font-normal text-ink">
              Outbound Lead Webhook Sync
            </h2>
          </div>
          <Button type="button" variant="outline" disabled={syncing} onClick={runSync}>
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
            Sync Unsynced Leads
          </Button>
        </div>
        <form onSubmit={saveCrm} className="mt-5 grid min-w-0 gap-4 md:grid-cols-12 md:items-end">
          <div className="min-w-0 md:col-span-4">
            <Input
              label="CRM Provider"
              value={crmProvider}
              onChange={(e) => setCrmProvider(e.target.value)}
            />
          </div>
          <div className="min-w-0 md:col-span-6">
            <Input
              label="Webhook Endpoint (Optional)"
              placeholder="https://hooks.hubspot.com/... or Zapier catch hook"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <Button type="submit" className="w-full">Save</Button>
          </div>
        </form>
        {crmMsg ? <p className="mt-3 text-xs text-forest">{crmMsg}</p> : null}
      </section>

      {/* Billing & Invoices */}
      <section className="border border-rule bg-sheet p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          Billing &amp; Checkout
        </p>
        <h2 className="mt-1 font-serif text-2xl font-normal text-ink">
          Issue Client Invoice
        </h2>
        <form onSubmit={createInvoice} className="mt-5 grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Input label="Client Name" value={invForm.clientName} onChange={(e) => setInvForm({ ...invForm, clientName: e.target.value })} required />
          <Input label="Client Email" type="email" value={invForm.clientEmail} onChange={(e) => setInvForm({ ...invForm, clientEmail: e.target.value })} required />
          <Input label="Company" value={invForm.company} onChange={(e) => setInvForm({ ...invForm, company: e.target.value })} required />
          <Input label="Milestone Title" value={invForm.title} onChange={(e) => setInvForm({ ...invForm, title: e.target.value })} required />
          <Input label="Amount (INR)" type="number" value={invForm.amountInr} onChange={(e) => setInvForm({ ...invForm, amountInr: e.target.value })} required />
          <Input label="Due Date" type="date" value={invForm.dueDate} onChange={(e) => setInvForm({ ...invForm, dueDate: e.target.value })} required />
          <div className="flex flex-wrap items-center gap-4 md:col-span-2 xl:col-span-3">
            <Button type="submit">Issue Invoice</Button>
            {invMsg ? <span className="text-xs text-forest">{invMsg}</span> : null}
          </div>
        </form>
        <div className="mt-6 divide-y divide-rule border-t border-rule">
          {invoices.map((inv) => (
            <div key={inv.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
              <div>
                <span className="font-mono text-xs text-oxblood">{inv.invoiceNumber}</span>{" "}
                <strong className="font-medium text-ink">{inv.company}</strong> — {inv.title}
              </div>
              <div className="flex items-center gap-3">
                <span className="font-serif tabular-nums">₹{inv.amountInr.toLocaleString("en-IN")}</span>
                <Badge tone={inv.status === "PAID" ? "forest" : "default"}>{inv.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Newsletter Subscribers */}
        <section className="border border-rule bg-sheet p-6">
          <h2 className="font-serif text-xl font-normal text-ink">
            Newsletter Subscribers ({subscribers.length})
          </h2>
          <div className="mt-4 divide-y divide-rule border-t border-rule">
            {subscribers.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="text-ink">{s.email}</p>
                  <p className="text-xs text-muted">{s.name || "Reader"} &middot; {s.createdAt.slice(0, 10)}</p>
                </div>
                <Badge tone={s.status === "ACTIVE" ? "forest" : "muted"}>{s.status}</Badge>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Messages & GDPR */}
        <section className="space-y-6">
          <div className="border border-rule bg-sheet p-6">
            <h2 className="font-serif text-xl font-normal text-ink">
              Contact Inbox ({contacts.length})
            </h2>
            <div className="mt-4 divide-y divide-rule border-t border-rule">
              {contacts.map((c) => (
                <div key={c.id} className="py-3 text-sm">
                  <p className="font-medium text-ink">{c.subject}</p>
                  <p className="text-xs text-muted">{c.fullName} ({c.email})</p>
                  <p className="mt-1 text-xs text-ink-soft">{c.message}</p>
                </div>
              ))}
              {contacts.length === 0 ? (
                <p className="py-4 text-xs text-muted">No contact messages yet.</p>
              ) : null}
            </div>
          </div>

          <div className="border border-rule bg-sheet p-6">
            <h2 className="font-serif text-xl font-normal text-ink">
              GDPR Privacy Requests ({privacyRequests.length})
            </h2>
            <div className="mt-4 divide-y divide-rule border-t border-rule">
              {privacyRequests.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span>{p.email}</span>
                  <Badge>{p.requestType}</Badge>
                </div>
              ))}
              {privacyRequests.length === 0 ? (
                <p className="py-3 text-xs text-muted">No open data subject requests.</p>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
