import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { LeadsManager } from "@/components/admin/leads-manager";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const leads = await prisma.consultation.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      service: { select: { title: true, slug: true } },
    },
  });

  const serialized = leads.map((l) => ({
    ...l,
    createdAt: l.createdAt.toISOString(),
  }));

  return (
    <AdminShell user={session}>
      <LeadsManager initialLeads={serialized} />
    </AdminShell>
  );
}
