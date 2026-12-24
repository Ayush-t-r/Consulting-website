import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const list = await prisma.industry.findMany({ where: { published: true }, select: { slug: true } });
    return list.map((i) => ({ slug: i.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const ind = await prisma.industry.findUnique({ where: { slug } });
  if (!ind) return {};
  return { title: `${ind.title} Advisory`, description: ind.summary };
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const ind = await prisma.industry.findFirst({ where: { slug, published: true } });
  if (!ind) notFound();

  const challenges = safeJsonParse<string[]>(ind.challenges, []);
  const solutions = safeJsonParse<string[]>(ind.solutions, []);
  const benchmarks = safeJsonParse<Array<{ label: string; value: string }>>(ind.benchmarks, []);

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-14 sm:px-8 lg:px-10 lg:py-20">
      <Link
        href="/industries"
        className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All Industries
      </Link>

      <header className="mt-8 border-b border-rule pb-12">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-oxblood">{ind.code}</p>
        <h1 className="mt-3 font-serif text-[2.4rem] font-normal leading-[1.1] tracking-[-0.02em] text-ink sm:text-[3.4rem]">
          {ind.title}
        </h1>
        <p className="mt-5 max-w-3xl text-[15.5px] leading-[1.75] text-ink-soft">
          {ind.overview}
        </p>
        <dl className="mt-8 grid gap-6 border-t border-rule pt-6 sm:grid-cols-3">
          {benchmarks.map((b) => (
            <div key={b.label} className="border-l-2 border-forest pl-4">
              <dd className="font-serif text-[1.9rem] leading-none text-ink tabular-nums">{b.value}</dd>
              <dt className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{b.label}</dt>
            </div>
          ))}
        </dl>
      </header>

      <div className="relative mt-10 aspect-[16/8] w-full overflow-hidden border border-rule bg-paper-warm">
        <Image src={ind.imageUrl} alt={ind.title} fill sizes="1180px" className="object-cover" />
      </div>

      <div className="mt-14 grid gap-12 md:grid-cols-2">
        <section className="border-t border-rule pt-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-oxblood">
            Recurring Sector Pressures
          </p>
          <ul className="mt-4 space-y-3.5 text-[15px] leading-relaxed text-ink-soft">
            {challenges.map((c, idx) => (
              <li key={c} className="flex gap-3">
                <span className="font-mono text-xs text-muted">0{idx + 1}</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-forest pt-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-forest">
            Specialized Solutions
          </p>
          <ul className="mt-4 space-y-3.5 text-[15px] leading-relaxed text-ink">
            {solutions.map((s, idx) => (
              <li key={s} className="flex gap-3">
                <span className="font-mono text-xs text-forest">0{idx + 1}</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-14 flex flex-wrap gap-4 border-t border-rule pt-10">
        <Link
          href="/book"
          className="inline-flex items-center gap-2 rounded-[2px] bg-forest px-6 py-3 text-sm font-medium text-paper hover:bg-forest-hover"
        >
          Request Briefing
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center rounded-[2px] border border-rule-strong px-6 py-3 text-sm font-medium text-ink hover:border-ink"
        >
          Contact Desk
        </Link>
      </div>
    </div>
  );
}
