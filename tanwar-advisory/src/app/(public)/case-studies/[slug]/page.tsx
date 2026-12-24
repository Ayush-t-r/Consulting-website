import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";

export const revalidate = 60;

interface CaseMetric {
  label: string;
  value: string;
  note: string;
}

export async function generateStaticParams() {
  try {
    const cases = await prisma.caseStudy.findMany({
      where: { published: true },
      select: { slug: true },
    });
    return cases.map((c) => ({ slug: c.slug }));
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
  const cs = await prisma.caseStudy.findUnique({ where: { slug } });
  if (!cs) return {};
  return {
    title: `${cs.code} — ${cs.title}`,
    description: cs.summary,
    openGraph: {
      title: cs.title,
      description: cs.summary,
      images: [{ url: cs.imageUrl, alt: cs.imageAlt }],
    },
  };
}

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cs = await prisma.caseStudy.findFirst({
    where: { slug, published: true },
    include: { service: true },
  });

  if (!cs) notFound();
  const metrics = safeJsonParse<CaseMetric[]>(cs.metrics, []);

  return (
    <article className="mx-auto max-w-[1160px] px-5 py-14 sm:px-8 lg:px-10 lg:py-20">
      <Link
        href="/case-studies"
        className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Case Archive
      </Link>

      <header className="mt-8 border-b border-rule pb-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          <span className="text-oxblood">{cs.code}</span> &middot; {cs.sector} &middot;{" "}
          {cs.location} &middot; {cs.year}
        </p>
        <h1 className="mt-4 max-w-4xl font-serif text-[2.3rem] font-normal leading-[1.1] tracking-[-0.02em] text-ink sm:text-[3.3rem]">
          {cs.title}
        </h1>
        <p className="mt-4 text-sm text-muted">Client: {cs.clientDescriptor}</p>

        <dl className="mt-10 grid gap-6 border-t border-rule pt-7 sm:grid-cols-3">
          {metrics.map((m) => (
            <div key={m.label} className="border-l-2 border-forest pl-5">
              <dd className="font-serif text-[2.1rem] leading-none text-ink tabular-nums">
                {m.value}
              </dd>
              <dt className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">
                {m.label}
              </dt>
              {m.note ? (
                <p className="mt-1 text-xs text-ink-soft">{m.note}</p>
              ) : null}
            </div>
          ))}
        </dl>
      </header>

      <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden border border-rule bg-paper-warm">
        <Image
          src={cs.imageUrl}
          alt={cs.imageAlt}
          fill
          priority
          sizes="(max-width: 1160px) 100vw, 1160px"
          className="object-cover"
        />
      </div>

      <div className="mt-14 grid gap-12 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <dl className="space-y-4 border-t border-rule pt-5 text-sm lg:sticky lg:top-28">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Duration
              </dt>
              <dd className="mt-1 text-ink">{cs.duration}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Sector
              </dt>
              <dd className="mt-1 text-ink">{cs.sector}</dd>
            </div>
            {cs.service ? (
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Practice Area
                </dt>
                <dd className="mt-1">
                  <Link
                    href={`/services/${cs.service.slug}`}
                    className="text-forest underline underline-offset-4 hover:text-ink"
                  >
                    {cs.service.title}
                  </Link>
                </dd>
              </div>
            ) : null}
            <div className="border-t border-rule pt-5">
              <p className="text-xs leading-relaxed text-muted">
                Facing a similar bottleneck? Request a confidential thirty-minute
                briefing with our practice lead.
              </p>
              <Link
                href={cs.service ? `/book?service=${cs.service.slug}` : "/book"}
                className="mt-4 inline-flex items-center gap-2 rounded-[2px] bg-forest px-4 py-2.5 text-xs font-medium uppercase tracking-[0.08em] text-paper hover:bg-forest-hover"
              >
                Discuss a Mandate
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </dl>
        </aside>

        <div className="space-y-10 lg:col-span-8">
          {[
            { num: "01", heading: "Situation", text: cs.situation },
            { num: "02", heading: "Diagnosis", text: cs.diagnosis },
            { num: "03", heading: "Intervention", text: cs.intervention },
            { num: "04", heading: "Measured Outcome", text: cs.outcome },
          ].map((sec) => (
            <section key={sec.num} className="border-t border-rule pt-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-oxblood">
                {sec.num} / {sec.heading}
              </p>
              <p className="mt-3 font-serif text-[1.22rem] leading-[1.72] text-ink-soft">
                {sec.text}
              </p>
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
