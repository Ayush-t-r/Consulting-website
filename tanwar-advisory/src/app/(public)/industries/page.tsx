import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { SectionIndex } from "@/components/ui/editorial";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Industries Served",
  description:
    "Sector-specific advisory solutions across Manufacturing, Consumer Retail & D2C, B2B Software, and Healthcare & Clinic Networks.",
};

export default async function IndustriesPage() {
  const industries = await prisma.industry.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
      <div className="border-b border-rule pb-10">
        <SectionIndex index="02" label="Sector Expertise" />
        <h1 className="mt-4 max-w-3xl font-serif text-[2.5rem] font-normal leading-[1.08] tracking-[-0.025em] text-ink sm:text-[3.5rem]">
          Industries we advise
        </h1>
        <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-ink-soft">
          Operational bottlenecks differ sharply between a Pune component plant,
          a 42-store retail chain, and a Bengaluru SaaS team. Our diagnostics
          start from sector-specific unit economics.
        </p>
      </div>

      <div className="divide-y divide-rule border-b border-rule">
        {industries.map((ind) => {
          const benchmarks = safeJsonParse<Array<{ label: string; value: string }>>(
            ind.benchmarks,
            []
          );
          return (
            <article key={ind.id} className="grid gap-10 py-14 lg:grid-cols-12 lg:items-center">
              <Link
                href={`/industries/${ind.slug}`}
                className="group relative aspect-[16/10] w-full overflow-hidden border border-rule bg-paper-warm lg:col-span-5"
              >
                <Image
                  src={ind.imageUrl}
                  alt={ind.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </Link>
              <div className="lg:col-span-7">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-oxblood">
                  {ind.code}
                </p>
                <h2 className="mt-2 font-serif text-[2rem] font-normal text-ink">
                  <Link href={`/industries/${ind.slug}`} className="hover:text-forest">
                    {ind.title}
                  </Link>
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
                  {ind.overview}
                </p>
                <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-rule pt-5">
                  {benchmarks.map((b) => (
                    <div key={b.label}>
                      <dd className="font-serif text-[1.35rem] text-ink tabular-nums">
                        {b.value}
                      </dd>
                      <dt className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                        {b.label}
                      </dt>
                    </div>
                  ))}
                </dl>
                <Link
                  href={`/industries/${ind.slug}`}
                  className="mt-6 inline-flex items-center gap-1.5 border-b border-ink pb-0.5 text-sm font-medium text-ink hover:border-forest hover:text-forest"
                >
                  Explore sector playbook
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
