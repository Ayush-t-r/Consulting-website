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
    const services = await prisma.service.findMany({
      where: { published: true },
      select: { slug: true },
    });
    return services.map((s) => ({ slug: s.slug }));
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
  const service = await prisma.service.findUnique({ where: { slug } });
  if (!service) return {};
  return {
    title: service.title,
    description: service.summary,
    openGraph: {
      title: `${service.title} | Tanwar & Co.`,
      description: service.summary,
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await prisma.service.findFirst({
    where: { slug, published: true },
    include: {
      caseStudies: {
        where: { published: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!service) notFound();

  const deliverables = safeJsonParse<string[]>(service.deliverables, []);

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:px-10 lg:py-20">
      <Link
        href="/services"
        className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All Practices
      </Link>

      <div className="mt-8 grid gap-12 border-b border-rule pb-14 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-oxblood">
            Practice {service.indexCode}
          </p>
          <h1 className="mt-4 font-serif text-[2.5rem] font-normal leading-[1.08] tracking-[-0.025em] text-ink sm:text-[3.5rem]">
            {service.title}
          </h1>
          <p className="mt-6 max-w-2xl font-serif text-[1.35rem] leading-[1.5] text-ink-soft">
            {service.summary}
          </p>
          <p className="mt-6 max-w-2xl text-[15.5px] leading-[1.75] text-ink-soft">
            {service.description}
          </p>
        </div>

        <aside className="border border-rule bg-paper-warm p-7 lg:col-span-4 lg:self-start">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
            Engagement Terms
          </p>
          <dl className="mt-5 space-y-4 border-t border-rule pt-5 text-sm">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Typical Horizon
              </dt>
              <dd className="mt-1 font-medium text-ink">{service.typicalWeeks}</dd>
            </div>
            <div className="border-t border-rule pt-4">
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Indicative Fee Band
              </dt>
              <dd className="mt-1 font-medium text-ink">{service.feeRange}</dd>
            </div>
            <div className="border-t border-rule pt-4">
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Format
              </dt>
              <dd className="mt-1 text-ink-soft">
                Partner-led fixed scope, weekly leadership reviews, documented handover.
              </dd>
            </div>
          </dl>
          <div className="mt-7 flex flex-col gap-2.5">
            <Link
              href={`/book?service=${service.slug}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-[2px] bg-forest px-4 py-3 text-sm font-medium text-paper hover:bg-forest-hover"
            >
              Request Briefing
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex w-full items-center justify-center rounded-[2px] border border-rule-strong bg-sheet px-4 py-2.5 text-xs font-medium uppercase tracking-[0.08em] text-ink hover:border-ink"
            >
              Send an Inquiry
            </Link>
          </div>
        </aside>
      </div>

      <section className="grid gap-12 border-b border-rule py-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="font-serif text-[1.75rem] font-normal text-ink">
            Tangible Outputs
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Every engagement concludes with working ledgers, policies, or
            specifications your team continues using long after we step back.
          </p>
        </div>
        <div className="divide-y divide-rule border-t border-b border-rule lg:col-span-8">
          {deliverables.map((item, idx) => (
            <div key={item} className="flex items-baseline gap-5 py-5">
              <span className="font-mono text-xs text-oxblood tabular-nums">
                0{idx + 1}
              </span>
              <p className="text-[15.5px] text-ink">{item}</p>
            </div>
          ))}
        </div>
      </section>

      {service.caseStudies.length > 0 ? (
        <section className="py-14">
          <h2 className="font-serif text-[1.85rem] font-normal text-ink">
            Related Case Studies
          </h2>
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            {service.caseStudies.map((cs) => (
              <Link
                key={cs.id}
                href={`/case-studies/${cs.slug}`}
                className="group border border-rule bg-sheet transition-colors hover:border-ink"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-rule bg-paper-warm">
                  <Image
                    src={cs.imageUrl}
                    alt={cs.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="p-6">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
                    <span className="text-oxblood">{cs.code}</span> &middot; {cs.sector} &middot; {cs.duration}
                  </p>
                  <h3 className="mt-2 font-serif text-[1.45rem] font-normal leading-snug text-ink group-hover:text-forest">
                    {cs.title}
                  </h3>
                  <p className="mt-2 text-sm text-ink-soft">{cs.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
