import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getEmailProviderStatus } from "@/lib/email";
import { formatShortDate } from "@/lib/utils";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/editorial";

export const dynamic = "force-dynamic";

export default async function AdminEmailsPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const logs = await prisma.emailLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { consultation: { select: { referenceCode: true, company: true } } },
  });
  const provider = getEmailProviderStatus();

  return (
    <AdminShell user={session}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
              Automated Notifications
            </p>
            <h1 className="mt-1 font-serif text-[2rem] font-normal text-ink">
              Email Delivery Log
            </h1>
          </div>
          <Badge tone={provider.configured ? "forest" : "default"}>
            {provider.mode}
          </Badge>
        </div>

        <div className="divide-y divide-rule border border-rule bg-sheet">
          {logs.map((log) => (
            <details key={log.id} className="group">
              <summary className="flex cursor-pointer list-none flex-col gap-2 px-6 py-4 transition-colors hover:bg-paper-warm sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {log.subject}
                  </p>
                  <p className="mt-0.5 font-mono text-[10.5px] text-muted">
                    To: {log.recipient} &middot; {log.type} &middot;{" "}
                    {formatShortDate(log.createdAt)}
                    {log.consultation ? ` · ${log.consultation.referenceCode}` : ""}
                  </p>
                </div>
                <Badge tone={log.status === "SENT" ? "forest" : log.status === "FAILED" ? "oxblood" : "default"}>
                  {log.status}
                </Badge>
              </summary>
              <div className="border-t border-rule bg-paper-warm/50 p-6">
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Rendered Preview
                </p>
                <p className="border border-rule bg-sheet p-4 text-sm leading-relaxed text-ink-soft">
                  {log.bodyPreview}
                </p>
              </div>
            </details>
          ))}
          {logs.length === 0 ? (
            <p className="p-8 text-sm text-muted">
              No notification emails logged yet. Submit a consultation booking on
              /book to see automated confirmation emails appear here.
            </p>
          ) : null}
        </div>
      </div>
    </AdminShell>
  );
}
