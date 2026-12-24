import { redirect } from "next/navigation";
import { CalendarDays, Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { formatBookingDate } from "@/lib/utils";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/editorial";

export const dynamic = "force-dynamic";

export default async function AdminAppointmentsPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const bookings = await prisma.consultation.findMany({
    where: { status: { not: "ARCHIVED" } },
    orderBy: [{ preferredDate: "asc" }, { preferredSlot: "asc" }],
    include: { service: { select: { title: true } } },
  });

  const grouped = bookings.reduce<Record<string, typeof bookings>>((acc, item) => {
    acc[item.preferredDate] = acc[item.preferredDate] || [];
    acc[item.preferredDate].push(item);
    return acc;
  }, {});

  const dates = Object.keys(grouped).sort();

  return (
    <AdminShell user={session}>
      <div className="space-y-6">
        <div className="border-b border-rule pb-5">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
            Calendar Agenda
          </p>
          <h1 className="mt-1 font-serif text-[2rem] font-normal text-ink">
            Appointments &amp; Slots
          </h1>
        </div>

        <div className="space-y-6">
          {dates.map((date) => (
            <section key={date} className="border border-rule bg-sheet">
              <div className="flex items-center gap-2 border-b border-rule bg-paper-warm px-6 py-3">
                <CalendarDays className="h-4 w-4 text-oxblood" />
                <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-ink">
                  {formatBookingDate(date)} ({grouped[date].length} booked)
                </h2>
              </div>
              <div className="divide-y divide-rule">
                {grouped[date].map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-mono text-xs text-forest">{b.preferredSlot}</p>
                      <p className="mt-0.5 text-sm font-medium text-ink">
                        {b.company} &mdash; {b.fullName} ({b.role})
                      </p>
                      <p className="text-xs text-muted">
                        {b.referenceCode} &middot; {b.service?.title || "General Advisory"} &middot;{" "}
                        {b.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone={b.status === "BOOKED" ? "forest" : "oxblood"}>
                        {b.status}
                      </Badge>
                      <a
                        href={`/api/consultations/${b.id}/ics?ref=${encodeURIComponent(b.referenceCode)}`}
                        className="inline-flex items-center gap-1 rounded-[2px] border border-rule-strong px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink hover:border-ink"
                      >
                        <Download className="h-3 w-3" />
                        .ics
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
          {dates.length === 0 ? (
            <p className="border border-rule bg-sheet p-8 text-sm text-muted">
              No active appointments on the calendar.
            </p>
          ) : null}
        </div>
      </div>
    </AdminShell>
  );
}
