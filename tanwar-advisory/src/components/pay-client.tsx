"use client";

import * as React from "react";
import { CheckCircle2, CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/editorial";

interface InvoiceRow {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  company: string;
  title: string;
  description: string;
  amountInr: number;
  dueDate: string;
  status: string;
  paymentRef: string | null;
  provider: string | null;
}

export function PayClient({
  invoices: initialInvoices,
  stripeLive,
}: {
  invoices: InvoiceRow[];
  stripeLive: boolean;
}) {
  const [invoices, setInvoices] = React.useState(initialInvoices);
  const [paying, setPaying] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  async function settle(inv: InvoiceRow) {
    setPaying(inv.invoiceNumber);
    setFeedback(null);
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceNumber: inv.invoiceNumber,
          payerEmail: inv.clientEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Payment failed.");
        return;
      }
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setInvoices((prev) =>
        prev.map((row) => (row.invoiceNumber === inv.invoiceNumber ? data.invoice : row))
      );
      setFeedback(`Settled ${inv.invoiceNumber} — Receipt ref ${data.paymentRef}.`);
    } finally {
      setPaying(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-rule bg-paper-warm px-5 py-3 text-xs">
        <span className="inline-flex items-center gap-2 text-ink">
          <ShieldCheck className="h-4 w-4 text-forest" />
          {stripeLive
            ? "Stripe Checkout enabled (INR)"
            : "Test payment mode (add STRIPE_SECRET_KEY in .env for live cards/UPI)"}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          Automated receipts logged
        </span>
      </div>

      {feedback ? (
        <p className="inline-flex items-center gap-2 border border-forest/30 bg-forest/5 px-4 py-3 text-sm text-forest">
          <CheckCircle2 className="h-4 w-4" />
          {feedback}
        </p>
      ) : null}

      <div className="divide-y divide-rule border border-rule bg-sheet">
        {invoices.map((inv) => (
          <div
            key={inv.id}
            className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs text-oxblood">{inv.invoiceNumber}</span>
                <Badge tone={inv.status === "PAID" ? "forest" : "default"}>
                  {inv.status}
                </Badge>
                <span className="font-mono text-[10.5px] text-muted">
                  Due {inv.dueDate}
                </span>
              </div>
              <h2 className="mt-2 font-serif text-[1.5rem] font-normal text-ink">
                {inv.title}
              </h2>
              <p className="mt-1 text-sm text-ink-soft">
                {inv.company} &mdash; {inv.description}
              </p>
              {inv.paymentRef ? (
                <p className="mt-1.5 font-mono text-[10.5px] text-forest">
                  Settled Ref: {inv.paymentRef} ({inv.provider})
                </p>
              ) : null}
            </div>
            <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
              <p className="font-serif text-[1.8rem] leading-none text-ink tabular-nums">
                ₹{inv.amountInr.toLocaleString("en-IN")}
              </p>
              {inv.status === "PENDING" ? (
                <Button
                  type="button"
                  disabled={paying === inv.invoiceNumber}
                  onClick={() => settle(inv)}
                >
                  {paying === inv.invoiceNumber ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CreditCard className="h-4 w-4" />
                  )}
                  {stripeLive ? "Pay via Stripe" : "Record Test Payment"}
                </Button>
              ) : (
                <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-forest">
                  Paid in full
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
