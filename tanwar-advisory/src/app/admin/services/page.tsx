import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { ServicesManager } from "@/components/admin/services-manager";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const services = await prisma.service.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <AdminShell user={session}>
      <ServicesManager initialServices={services} />
    </AdminShell>
  );
}
