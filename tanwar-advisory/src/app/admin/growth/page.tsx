import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { GrowthManager } from "@/components/admin/growth-manager";

export const dynamic = "force-dynamic";

export default async function AdminGrowthPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const [subscribers, contacts, privacyRequests, invoices, crm] = await Promise.all([
    prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.privacyRequest.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.invoice.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.crmConfig.findUnique({ where: { key: "default" } }),
  ]);

  return (
    <AdminShell user={session}>
      <div className="mb-6 border-b border-rule pb-5">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
          Enterprise Operations
        </p>
        <h1 className="mt-1 font-serif text-[2rem] font-normal text-ink">
          Growth, CRM &amp; Billing
        </h1>
      </div>
      <GrowthManager
        subscribers={subscribers.map((s) => ({ ...s, createdAt: s.createdAt.toISOString() }))}
        contacts={contacts.map((c) => ({ ...c, createdAt: c.createdAt.toISOString() }))}
        privacyRequests={privacyRequests.map((p) => ({ ...p, createdAt: p.createdAt.toISOString() }))}
        initialInvoices={invoices}
        initialCrm={crm ? { ...crm, lastSyncAt: crm.lastSyncAt?.toISOString() || null } : null}
      />
    </AdminShell>
  );
}
