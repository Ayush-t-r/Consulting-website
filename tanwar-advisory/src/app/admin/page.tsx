import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getEmailProviderStatus } from "@/lib/email";
import { formatBookingDate, formatShortDate } from "@/lib/utils";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/editorial";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const [
    totalLeads,
    newLeads,
    publishedPosts,
    publishedCases,
    activeSubscribers,
    recentLeads,
    recentEmails,
  ] = await Promise.all([
    prisma.consultation.count(),
    prisma.consultation.count({ where: { status: { in: ["NEW", "SCOPING"] } } }),
    prisma.post.count({ where: { published: true } }),
    prisma.caseStudy.count({ where: { published: true } }),
    prisma.newsletterSubscriber.count({ where: { status: "ACTIVE" } }),
    prisma.consultation.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { service: { select: { shortTitle: true } } },
    }),
    prisma.emailLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
  ]);

  const emailStatus = getEmailProviderStatus();

  return (
    <AdminShell user={session}>
      <div className="space-y-8">
        <div className="border-b border-rule pb-6">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
            Executive Overview
          </p>
          <h1 className="mt-1.5 font-serif text-[2.2rem] font-normal leading-tight text-ink">
            Partner Desk
          </h1>
        </div>

        {/* KPI Grid */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Inquiries", value: totalLeads, note: `${newLeads} awaiting review` },
            { label: "Subscribers", value: activeSubscribers, note: "Active newsletter readers" },
            { label: "Published Essays", value: publishedPosts, note: "Live on /insights" },
            { label: "Case Monographs", value: publishedCases, note: "Live on /case-studies" },
          ].map((stat) => (
            <div key={stat.label} className="border border-rule bg-sheet p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                {stat.label}
              </p>
              <p className="mt-2 font-serif text-[2.25rem] leading-none text-ink tabular-nums">
                {stat.value}
              </p>
              <p className="mt-2 text-xs text-ink-soft">{stat.note}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Recent Leads */}
          <section className="border border-rule bg-sheet lg:col-span-7">
            <div className="flex items-center justify-between border-b border-rule px-6 py-4">
              <h2 className="font-serif text-xl font-normal text-ink">
                Recent Consultation Requests
              </h2>
              <Link
                href="/admin/leads"
                className="inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-[0.1em] text-forest hover:text-ink"
              >
                Open CRM
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="divide-y divide-rule">
              {recentLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {lead.company}{" "}
                      <span className="font-normal text-muted">&mdash; {lead.fullName}</span>
                    </p>
                    <p className="mt-0.5 font-mono text-[10.5px] text-muted">
                      {lead.referenceCode} &middot; {lead.service?.shortTitle || "Advisory"} &middot;{" "}
                      {formatBookingDate(lead.preferredDate)} ({lead.preferredSlot})
                    </p>
                  </div>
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
              ))}
              {recentLeads.length === 0 ? (
                <p className="px-6 py-8 text-sm text-muted">
                  No consultation requests logged yet.
                </p>
              ) : null}
            </div>
          </section>

          {/* System Integrations + Email Log */}
          <div className="space-y-6 lg:col-span-5">
            <section className="border border-rule bg-sheet p-6">
              <h2 className="font-serif text-xl font-normal text-ink">
                Active Integrations
              </h2>
              <dl className="mt-4 divide-y divide-rule border-t border-rule text-sm">
                <div className="flex items-center justify-between py-3">
                  <dt className="text-muted">Email Transport</dt>
                  <dd className="text-right">
                    <Badge tone={emailStatus.configured ? "forest" : "default"}>
                      {emailStatus.mode}
                    </Badge>
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-muted">Database ORM</dt>
                  <dd className="font-mono text-xs text-ink">Prisma / SQLite</dd>
                </div>
              </dl>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Set <code className="bg-paper-warm px-1">SMTP_*</code> in{" "}
                <code className="bg-paper-warm px-1">.env</code> to enable live
                email delivery.
              </p>
            </section>

            <section className="border border-rule bg-sheet">
              <div className="flex items-center justify-between border-b border-rule px-6 py-4">
                <h2 className="font-serif text-xl font-normal text-ink">
                  Latest Email Log
                </h2>
                <Link
                  href="/admin/emails"
                  className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-forest hover:text-ink"
                >
                  View all
                </Link>
              </div>
              <div className="divide-y divide-rule">
                {recentEmails.map((em) => (
                  <div key={em.id} className="px-6 py-3">
                    <p className="truncate text-xs font-medium text-ink">
                      {em.subject}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-muted">
                      {em.recipient} &middot; {em.status} &middot; {formatShortDate(em.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
