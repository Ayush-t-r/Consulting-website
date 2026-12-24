import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { CasesManager } from "@/components/admin/cases-manager";

export const dynamic = "force-dynamic";

export default async function AdminCaseStudiesPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const [cases, services] = await Promise.all([
    prisma.caseStudy.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.service.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, title: true },
    }),
  ]);

  return (
    <AdminShell user={session}>
      <CasesManager initialCases={cases} services={services} />
    </AdminShell>
  );
}
