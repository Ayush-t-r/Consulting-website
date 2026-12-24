import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession, isStaffRole } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";
import { Badge } from "@/components/ui/editorial";
import { PortalSignOutButton, PortalThread } from "@/components/portal/portal-thread";

export const dynamic = "force-dynamic";

interface Deliverable {
  title: string;
  status: string;
  updatedAt: string;
}

export default async function ClientPortalPage() {
  const session = await getSession();
  if (!session) redirect("/portal/login");

  const engagements = await prisma.clientEngagement.findMany({
    where: isStaffRole(session.role) ? undefined : { userId: session.sub },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  const invoices = await prisma.invoice.findMany({
    where: isStaffRole(session.role) ? undefined : { userId: session.sub },
    orderBy: { createdAt: "desc" },
  });

  const primary = engagements[0];
  const deliverables = primary
    ? safeJsonParse<Deliverable[]>(primary.sharedDeliverables, [])
    : [];

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-rule bg-paper-warm">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <Link href="/" className="font-serif text-[20px] text-ink">
              Tanwar &amp; Co.
            </Link>
            <span className="h-4 w-px bg-rule-strong" />
            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-forest">
              Client Portal
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-xs text-muted sm:inline">
              {session.name} ({session.role})
            </span>
            <PortalSignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] space-y-10 px-5 py-12 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-6">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
              {session.companyName || "Active Account"}
            </p>
            <h1 className="mt-1 font-serif text-[2.2rem] font-normal text-ink">
              Welcome, {session.name.split(" ")[0]}
            </h1>
          </div>
          <div className="flex gap-3">
            <Link
              href="/resources"
              className="rounded-[2px] border border-rule-strong bg-sheet px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink hover:border-ink"
            >
              Reports Library
            </Link>
            <Link
              href="/book"
              className="rounded-[2px] bg-forest px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-paper hover:bg-forest-hover"
            >
              Book Review Call
            </Link>
          </div>
        </div>

        {primary ? (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <section className="border border-rule bg-sheet p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-oxblood">
                      {primary.code} &middot; {primary.serviceTitle}
                    </p>
                    <h2 className="mt-1.5 font-serif text-[1.8rem] font-normal text-ink">
                      {primary.title}
                    </h2>
                  </div>
                  <Badge tone="forest">{primary.status}</Badge>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                  {primary.summary}
                </p>

                <div className="mt-6">
                  <div className="flex justify-between font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">
                    <span>Mandate Progress</span>
                    <span className="text-ink tabular-nums">{primary.progressPct}%</span>
                  </div>
                  <div className="mt-2 h-2 w-full bg-paper-warm">
                    <div
                      className="h-full bg-forest transition-all"
                      style={{ width: `${primary.progressPct}%` }}
                    />
                  </div>
                </div>

                <dl className="mt-6 grid gap-4 border-t border-rule pt-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      Next Milestone
                    </dt>
                    <dd className="mt-1 text-ink">{primary.nextMilestone}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      Next Review Call
                    </dt>
                    <dd className="mt-1 text-ink">{primary.nextCallDate || "To be scheduled"}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      Partner Lead
                    </dt>
                    <dd className="mt-1 text-ink">{primary.partnerLead}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      Timeline
                    </dt>
                    <dd className="mt-1 font-mono text-xs text-ink">
                      {primary.startDate} → {primary.targetEndDate}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="border border-rule bg-sheet">
                <div className="border-b border-rule px-6 py-4">
                  <h2 className="font-serif text-xl font-normal text-ink">
                    Shared Deliverables
                  </h2>
                </div>
                <div className="divide-y divide-rule">
                  {deliverables.map((d) => (
                    <div key={d.title} className="flex items-center justify-between gap-4 px-6 py-4">
                      <div>
                        <p className="text-sm font-medium text-ink">{d.title}</p>
                        <p className="font-mono text-[10px] text-muted">{d.updatedAt}</p>
                      </div>
                      <Badge
                        tone={
                          d.status === "DELIVERED"
                            ? "forest"
                            : d.status === "IN REVIEW"
                            ? "oxblood"
                            : "muted"
                        }
                      >
                        {d.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <PortalThread
                engagementId={primary.id}
                initialMessages={primary.messages.map((m) => ({
                  ...m,
                  createdAt: m.createdAt.toISOString(),
                }))}
              />

              <section className="border border-rule bg-sheet">
                <div className="flex items-center justify-between border-b border-rule px-6 py-4">
                  <h2 className="font-serif text-xl font-normal text-ink">Invoices</h2>
                  <Link
                    href="/pay"
                    className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-forest hover:text-ink"
                  >
                    Open Billing &rarr;
                  </Link>
                </div>
                <div className="divide-y divide-rule">
                  {invoices.map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between px-6 py-4">
                      <div>
                        <p className="font-mono text-xs text-ink">{inv.invoiceNumber}</p>
                        <p className="text-xs text-muted">{inv.title}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-serif text-base text-ink tabular-nums">
                          ₹{inv.amountInr.toLocaleString("en-IN")}
                        </p>
                        <Badge tone={inv.status === "PAID" ? "forest" : "oxblood"}>
                          {inv.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        ) : (
          <div className="border border-rule bg-sheet p-10">
            <h2 className="font-serif text-2xl font-normal text-ink">
              No active engagements assigned yet.
            </h2>
            <p className="mt-2 text-sm text-muted">
              Once a Statement of Work is executed, milestones and deliverables
              will appear in this workspace.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
