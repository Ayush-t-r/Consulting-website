import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { SectionIndex } from "@/components/ui/editorial";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Case Studies",
  description:
    "Anonymized client monographs documenting measurable working-capital, margin, pricing, and systems outcomes.",
};

interface CaseMetric {
  label: string;
  value: string;
  note: string;
}

export default async function CaseStudiesPage({
  searchParams,
}: {
  searchParams: Promise<{ sector?: string }>;
}) {
  const { sector } = await searchParams;
  const allCases = await prisma.caseStudy.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    include: { service: { select: { title: true, slug: true } } },
  });

  const sectors = Array.from(new Set(allCases.map((c) => c.sector)));
  const filtered = sector
    ? allCases.filter((c) => c.sector.toLowerCase() === sector.toLowerCase())
    : allCases;

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
      <div className="border-b border-rule pb-10">
        <SectionIndex index="02" label="Client Archive" />
        <h1 className="mt-4 max-w-3xl font-serif text-[2.5rem] font-normal leading-[1.08] tracking-[-0.025em] text-ink sm:text-[3.5rem]">
          Case Monographs
        </h1>
        <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-ink-soft">
          Client names are omitted under standing confidentiality agreements. All
          metrics represent audited post-engagement movement.
        </p>

        <div className="mt-8 flex flex-wrap gap-2">
          <Link
            href="/case-studies"
            className={`rounded-[2px] border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
              !sector
                ? "border-ink bg-ink text-paper"
                : "border-rule bg-transparent text-ink-soft hover:border-ink"
            }`}
          >
            All ({allCases.length})
          </Link>
          {sectors.map((sec) => {
            const active = sector?.toLowerCase() === sec.toLowerCase();
            return (
              <Link
                key={sec}
                href={`/case-studies?sector=${encodeURIComponent(sec)}`}
                className={`rounded-[2px] border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                  active
                    ? "border-ink bg-ink text-paper"
                    : "border-rule bg-transparent text-ink-soft hover:border-ink"
                }`}
              >
                {sec}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="divide-y divide-rule border-b border-rule">
        {filtered.map((cs) => {
          const metrics = safeJsonParse<CaseMetric[]>(cs.metrics, []);
          return (
            <article key={cs.id} className="grid gap-10 py-14 lg:grid-cols-12 lg:items-start">
              <Link
                href={`/case-studies/${cs.slug}`}
                className="group relative aspect-[16/10] w-full overflow-hidden border border-rule bg-paper-warm lg:col-span-5"
              >
                <Image
                  src={cs.imageUrl}
                  alt={cs.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </Link>
              <div className="lg:col-span-7">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  <span className="text-oxblood">{cs.code}</span> &middot; {cs.sector} &middot;{" "}
                  {cs.location} &middot; {cs.year}
                </p>
                <h2 className="mt-3 font-serif text-[1.95rem] font-normal leading-[1.18] text-ink">
                  <Link href={`/case-studies/${cs.slug}`} className="hover:text-forest">
                    {cs.title}
                  </Link>
                </h2>
                <p className="mt-2 text-xs font-medium uppercase tracking-[0.06em] text-muted">
                  {cs.clientDescriptor}
                </p>
                <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
                  {cs.summary}
                </p>
                <dl className="mt-6 grid grid-cols-2 gap-5 border-t border-rule pt-5 sm:grid-cols-3">
                  {metrics.map((m) => (
                    <div key={m.label}>
                      <dd className="font-serif text-[1.4rem] text-ink tabular-nums">
                        {m.value}
                      </dd>
                      <dt className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                        {m.label}
                      </dt>
                    </div>
                  ))}
                </dl>
                <Link
                  href={`/case-studies/${cs.slug}`}
                  className="mt-6 inline-block border-b border-ink pb-0.5 text-sm font-medium text-ink hover:border-forest hover:text-forest"
                >
                  Read full monograph &rarr;
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
