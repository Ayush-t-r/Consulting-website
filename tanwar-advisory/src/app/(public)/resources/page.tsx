import type { Metadata } from "next";
import { Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SectionIndex } from "@/components/ui/editorial";
import { NewsletterForm } from "@/components/newsletter-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reports & Resources",
  description:
    "Downloadable field guides, deal-desk playbooks, and systems readiness checklists published by Tanwar & Co.",
};

export default async function ResourcesPage() {
  const resources = await prisma.resource.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
      <div className="border-b border-rule pb-10">
        <SectionIndex index="05" label="Published Dossiers" />
        <h1 className="mt-4 max-w-3xl font-serif text-[2.5rem] font-normal leading-[1.08] tracking-[-0.025em] text-ink sm:text-[3.5rem]">
          Reports &amp; Working Guides
        </h1>
        <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-ink-soft">
          Direct operational playbooks, checklists, and benchmark memos drawn from
          our advisory practice. Free to download and share with your leadership
          team.
        </p>
      </div>

      <div className="divide-y divide-rule border-b border-rule">
        {resources.map((r) => (
          <article key={r.id} className="grid gap-6 py-12 lg:grid-cols-12 lg:items-center">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted lg:col-span-3">
              <p className="text-oxblood">{r.code}</p>
              <p className="mt-1">{r.type}</p>
              <p className="mt-1">{r.pagesLabel}</p>
            </div>
            <div className="lg:col-span-6">
              <h2 className="font-serif text-[1.85rem] font-normal leading-snug text-ink">
                {r.title}
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-ink-soft">
                {r.summary}
              </p>
              <p className="mt-3 font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">
                {r.category} &middot; {r.downloadCount} downloads recorded
              </p>
            </div>
            <div className="flex lg:col-span-3 lg:justify-end">
              <a
                href={`/api/resources/${r.slug}/download`}
                className="inline-flex items-center gap-2 rounded-[2px] border border-forest bg-forest px-5 py-3 text-xs font-medium uppercase tracking-[0.1em] text-paper transition-colors hover:bg-forest-hover"
              >
                <Download className="h-4 w-4" />
                Download Brief
              </a>
            </div>
          </article>
        ))}
      </div>

      <section className="mt-16 border border-rule bg-paper-warm p-8 sm:p-11">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-oxblood">
              New Releases
            </p>
            <h2 className="mt-2 font-serif text-[1.85rem] font-normal text-ink">
              Receive future guides on publication.
            </h2>
          </div>
          <div className="lg:col-span-7">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
