"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { BOOKING_SLOTS, formatBookingDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";

interface ServiceOption {
  id: string;
  slug: string;
  title: string;
  indexCode: string;
  feeRange: string;
  typicalWeeks: string;
}

function getNextBusinessDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  if (d.getDay() === 6) d.setDate(d.getDate() + 2);
  return d.toISOString().slice(0, 10);
}

export function BookingFormClient({
  services,
  initialServiceSlug,
}: {
  services: ServiceOption[];
  initialServiceSlug?: string;
}) {
  const defaultService =
    services.find((s) => s.slug === initialServiceSlug) || services[0];

  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [company, setCompany] = React.useState("");
  const [role, setRole] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [companySize, setCompanySize] = React.useState("50–200");
  const [serviceId, setServiceId] = React.useState(defaultService?.id || "");
  const [preferredDate, setPreferredDate] = React.useState(getNextBusinessDate());
  const [preferredSlot, setPreferredSlot] = React.useState<string>("11:00 IST");
  const [challenge, setChallenge] = React.useState("");

  const [bookedSlots, setBookedSlots] = React.useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [receipt, setReceipt] = React.useState<{
    id: string;
    referenceCode: string;
    preferredDate: string;
    preferredSlot: string;
    serviceName: string;
    email: string;
  } | null>(null);

  React.useEffect(() => {
    if (!preferredDate) return;
    let cancelled = false;
    setLoadingSlots(true);
    fetch(`/api/consultations?date=${encodeURIComponent(preferredDate)}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const taken: string[] = Array.isArray(data.bookedSlots) ? data.bookedSlots : [];
        setBookedSlots(taken);
        if (taken.includes(preferredSlot)) {
          const nextFree = BOOKING_SLOTS.find((s) => !taken.includes(s));
          if (nextFree) setPreferredSlot(nextFree);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [preferredDate, preferredSlot]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          company,
          role,
          phone,
          companySize,
          serviceId,
          preferredDate,
          preferredSlot,
          challenge,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please review the highlighted fields.");
        if (data.fieldErrors && typeof data.fieldErrors === "object") {
          setFieldErrors(data.fieldErrors);
        }
        return;
      }
      setReceipt({
        id: data.id,
        referenceCode: data.referenceCode,
        preferredDate: data.preferredDate,
        preferredSlot: data.preferredSlot,
        serviceName: data.serviceName,
        email: data.email,
      });
    } catch {
      setError("Could not submit your booking right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <div className="max-w-2xl border border-rule bg-sheet p-8 sm:p-11">
        <div className="flex items-center gap-3 text-forest">
          <CheckCircle2 className="h-6 w-6" />
          <p className="font-mono text-[11px] uppercase tracking-[0.14em]">
            Dossier Logged &middot; {receipt.referenceCode}
          </p>
        </div>
        <h2 className="mt-4 font-serif text-[2.1rem] font-normal leading-tight text-ink">
          Your briefing request is confirmed.
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
          A confirmation note has been queued for{" "}
          <strong className="font-medium text-ink">{receipt.email}</strong>. A
          partner will follow up with a calendar invitation within one business
          day.
        </p>

        <dl className="mt-8 divide-y divide-rule border-t border-b border-rule font-mono text-xs">
          <div className="flex justify-between py-3">
            <dt className="uppercase tracking-[0.1em] text-muted">Reference</dt>
            <dd className="text-ink">{receipt.referenceCode}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="uppercase tracking-[0.1em] text-muted">Practice</dt>
            <dd className="text-ink">{receipt.serviceName}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="uppercase tracking-[0.1em] text-muted">Requested Slot</dt>
            <dd className="text-ink">
              {formatBookingDate(receipt.preferredDate)} &middot; {receipt.preferredSlot}
            </dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a
            href={`/api/consultations/${receipt.id}/ics?ref=${encodeURIComponent(receipt.referenceCode)}`}
            className="inline-flex items-center rounded-[2px] bg-forest px-5 py-2.5 text-sm font-medium text-paper hover:bg-forest-hover"
          >
            Download Calendar Invite (.ics)
          </a>
          <Link
            href="/"
            className="inline-flex items-center rounded-[2px] border border-rule-strong px-5 py-2.5 text-sm font-medium text-ink hover:border-ink"
          >
            Return Home
          </Link>
          <Link
            href="/case-studies"
            className="inline-flex items-center border-b border-ink pb-0.5 text-sm font-medium text-ink hover:text-forest"
          >
            Browse Case Archive
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-6 border border-rule bg-sheet p-7 sm:p-10 lg:col-span-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Full Name"
            placeholder="Ananya Verma"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            error={fieldErrors.fullName}
            required
          />
          <Input
            label="Work Email"
            type="email"
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
            required
          />
          <Input
            label="Organization"
            placeholder="Company name"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            error={fieldErrors.company}
            required
          />
          <Input
            label="Role / Title"
            placeholder="Founder, COO, CFO"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            error={fieldErrors.role}
            required
          />
          <Input
            label="Phone (Optional)"
            placeholder="+91 98xxx xxxxx"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            error={fieldErrors.phone}
          />
          <Select
            label="Team Size"
            value={companySize}
            onChange={(e) => setCompanySize(e.target.value)}
            options={[
              { value: "Under 50", label: "Under 50 employees" },
              { value: "50–200", label: "50–200 employees" },
              { value: "200–500", label: "200–500 employees" },
              { value: "500+", label: "500+ employees" },
            ]}
          />
        </div>

        <Select
          label="Primary Practice Area"
          value={serviceId}
          onChange={(e) => setServiceId(e.target.value)}
          options={services.map((s) => ({
            value: s.id,
            label: `${s.indexCode} — ${s.title} (${s.feeRange})`,
          }))}
        />

        <div className="space-y-5 border-t border-rule pt-6">
          <div className="max-w-xs">
            <Input
              label="Preferred Date"
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              error={fieldErrors.preferredDate}
              required
            />
          </div>
          <div>
            <p className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              <span>Preferred Time (IST)</span>
              {loadingSlots ? <span className="text-[10px]">Checking&hellip;</span> : null}
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {BOOKING_SLOTS.map((slot) => {
                const taken = bookedSlots.includes(slot);
                const active = preferredSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={taken}
                    onClick={() => setPreferredSlot(slot)}
                    className={`rounded-[2px] border px-2.5 py-2.5 font-mono text-[11px] whitespace-nowrap transition-colors cursor-pointer ${
                      taken
                        ? "cursor-not-allowed border-rule bg-paper-warm text-muted/50 line-through"
                        : active
                        ? "border-forest bg-forest text-paper"
                        : "border-rule bg-sheet text-ink hover:border-ink"
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <Textarea
          label="Brief Context"
          rows={5}
          placeholder="What decision or bottleneck prompted this conversation? Any timelines or context we should prepare for?"
          value={challenge}
          onChange={(e) => setChallenge(e.target.value)}
          error={fieldErrors.challenge}
          required
        />

        {error ? (
          <p role="alert" className="border-l-2 border-oxblood bg-oxblood/5 px-3.5 py-2.5 text-sm text-oxblood">
            {error}
          </p>
        ) : null}

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">
            NDA available upon request prior to sharing ledger exports.
          </p>
          <Button type="submit" size="lg" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting Request&hellip;
              </>
            ) : (
              <>
                Reserve Briefing
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </form>

      <aside className="space-y-8 lg:col-span-4">
        <div className="border-t border-rule pt-6">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
            What Happens Next
          </p>
          <ol className="mt-4 space-y-4 text-sm leading-relaxed text-ink-soft">
            <li className="flex gap-3">
              <span className="font-mono text-xs text-oxblood">01</span>
              <span>
                Your dossier logs immediately with a confirmation note sent to
                your work email.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-xs text-oxblood">02</span>
              <span>
                A partner reviews your brief and sends a calendar invite inside
                one business day.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-xs text-oxblood">03</span>
              <span>
                We hold a candid 30-minute scoping review—no sales deck—and
                tell you plainly if we are the right fit.
              </span>
            </li>
          </ol>
        </div>

        <div className="border-t border-rule pt-5 font-mono text-[11px] leading-relaxed text-muted">
          <p className="uppercase tracking-[0.12em] text-ink">Direct Desk</p>
          <p className="mt-2">ayush.t.r000@gmail.com</p>
          <p>+91 75053 41818</p>
          <p className="mt-1">Mon–Fri, 09:30–18:00 IST</p>
        </div>
      </aside>
    </div>
  );
}
