import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { AnalyticsCharts } from "@/components/admin/analytics-charts";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const events = await prisma.analyticsEvent.findMany({ orderBy: { createdAt: "desc" } });
  const counts = events.reduce<Record<string, number>>((acc, e) => {
    acc[e.eventType] = (acc[e.eventType] || 0) + 1;
    return acc;
  }, {});

  const pageCounts = events.reduce<Record<string, number>>((acc, e) => {
    acc[e.path] = (acc[e.path] || 0) + 1;
    return acc;
  }, {});

  const funnelData = [
    { stage: "Views", count: counts.PAGE_VIEW || 0 },
    { stage: "Downloads", count: counts.RESOURCE_DOWNLOAD || 0 },
    { stage: "Leads", count: counts.LEAD_CREATED || 0 },
    { stage: "Subs", count: counts.NEWSLETTER_SUB || 0 },
    { stage: "Paid", count: counts.PAYMENT_COMPLETED || 0 },
  ];

  const pageData = Object.entries(pageCounts)
    .map(([path, views]) => ({ path, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 6);

  const revenuePaid = await prisma.invoice.aggregate({
    where: { status: "PAID" },
    _sum: { amountInr: true },
  });

  const conversionRate =
    (counts.PAGE_VIEW || 0) > 0
      ? (((counts.LEAD_CREATED || 0) / (counts.PAGE_VIEW || 1)) * 100).toFixed(1)
      : "0.0";

  return (
    <AdminShell user={session}>
      <div className="space-y-8">
        <div className="border-b border-rule pb-5">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
            Privacy-First Telemetry
          </p>
          <h1 className="mt-1 font-serif text-[2rem] font-normal text-ink">
            Analytics &amp; Conversions
          </h1>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Events", value: events.length },
            { label: "View → Lead Rate", value: `${conversionRate}%` },
            { label: "Downloads", value: counts.RESOURCE_DOWNLOAD || 0 },
            { label: "Settled Revenue", value: `₹${((revenuePaid._sum.amountInr || 0) / 100000).toFixed(1)}L` },
          ].map((k) => (
            <div key={k.label} className="border border-rule bg-sheet p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                {k.label}
              </p>
              <p className="mt-2 font-serif text-[2.1rem] leading-none text-ink tabular-nums">
                {k.value}
              </p>
            </div>
          ))}
        </div>

        <AnalyticsCharts funnelData={funnelData} pageData={pageData} />
      </div>
    </AdminShell>
  );
}
