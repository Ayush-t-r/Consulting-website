import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SectionIndex } from "@/components/ui/editorial";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About Us",
  description:
    "The story, mission, vision, and operating principles behind Tanwar & Co., an independent strategy and operations advisory practice.",
};

export default async function AboutPage() {
  const [team, testimonials] = await Promise.all([
    prisma.teamMember.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 2 }),
  ]);

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
      <div className="grid gap-12 border-b border-rule pb-16 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <SectionIndex index="01" label="About The Firm" />
          <h1 className="mt-4 font-serif text-[2.5rem] font-normal leading-[1.08] tracking-[-0.025em] text-ink sm:text-[3.6rem]">
            Built to sit beside operators, not above them.
          </h1>
          <p className="mt-6 max-w-2xl text-[15.5px] leading-[1.75] text-ink-soft">
            Tanwar &amp; Co. was founded on a straightforward observation: most
            growing mid-market businesses do not need larger slide decks or
            twelve-month transformation retainers. They need honest transaction-level
            analysis, pragmatic systems discipline, and a weekly cadence their
            own managers still run a year after handover.
          </p>
        </div>
        <div className="lg:col-span-4">
          <dl className="grid grid-cols-2 gap-6 border-t border-rule pt-5">
            <div>
              <dd className="font-serif text-[2rem] text-ink tabular-nums">4–12 wks</dd>
              <dt className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Mandate Length
              </dt>
            </div>
            <div>
              <dd className="font-serif text-[2rem] text-ink tabular-nums">Fixed Fee</dd>
              <dt className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Aligned Incentives
              </dt>
            </div>
          </dl>
        </div>
      </div>

      <div className="relative mt-12 aspect-[21/9] w-full overflow-hidden border border-rule bg-paper-warm">
        <Image
          src="/images/hero-office.jpg"
          alt="Tanwar & Co. briefing room"
          fill
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="object-cover"
        />
      </div>

      {/* Mission & Vision */}
      <section className="grid gap-12 border-b border-rule py-16 md:grid-cols-2">
        <div className="border-t border-ink pt-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-oxblood">
            Mission
          </p>
          <p className="mt-4 font-serif text-[1.55rem] leading-[1.42] text-ink">
            Replace guesswork inside growing businesses with clean ledgers,
            transparent operating rules, and reliable internal software.
          </p>
        </div>
        <div className="border-t border-rule-strong pt-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            Vision
          </p>
          <p className="mt-4 font-serif text-[1.55rem] leading-[1.42] text-ink-soft">
            To be the trusted independent counsel that founder-led industrial,
            retail, healthcare, and software firms call before raising capital,
            expanding sites, or resetting unit economics.
          </p>
        </div>
      </section>

      {/* Operating Principles */}
      <section className="border-b border-rule py-16">
        <SectionIndex index="02" label="How We Work" />
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {[
            {
              num: "01",
              title: "Data before opinions",
              text: "Every recommendation traces back to invoice lines, SKU turns, contract waterfalls, or reconciliation logs—never generic benchmarks.",
            },
            {
              num: "02",
              title: "Direct partner accountability",
              text: "The senior advisors who scope your mandate stay in your weekly reviews and hand over the final operating workbook personally.",
            },
            {
              num: "03",
              title: "Built to leave cleanly",
              text: "Success means your controllers, plant heads, and revenue leads own the cadence without needing us on indefinite retainer.",
            },
          ].map((p) => (
            <div key={p.num} className="border-t border-rule pt-5">
              <p className="font-mono text-xs text-oxblood">{p.num}</p>
              <h2 className="mt-2 font-serif text-[1.55rem] font-normal text-ink">
                {p.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
                {p.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Leadership Strip */}
      <section className="border-b border-rule py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <SectionIndex index="03" label="Leadership" />
            <h2 className="mt-3 font-serif text-[2rem] font-normal text-ink">
              Senior Practice Team
            </h2>
          </div>
          <Link
            href="/team"
            className="text-sm font-medium text-forest underline underline-offset-4 hover:text-ink"
          >
            Full profiles &amp; credentials &rarr;
          </Link>
        </div>
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {team.map((m) => (
            <Link key={m.id} href="/team" className="group">
              <div className="relative aspect-[4/5] w-full overflow-hidden border border-rule bg-paper-warm">
                <Image
                  src={m.portraitUrl}
                  alt={m.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </div>
              <h3 className="mt-4 font-serif text-[1.45rem] font-normal text-ink group-hover:text-forest">
                {m.name}
              </h3>
              <p className="text-xs font-medium text-oxblood">{m.role}</p>
              <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">
                {m.location}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Client Voices */}
      {testimonials.length > 0 ? (
        <section className="py-16">
          <div className="grid gap-10 md:grid-cols-2">
            {testimonials.map((t) => (
              <blockquote key={t.id} className="border-l-2 border-forest pl-6">
                <p className="font-serif text-[1.3rem] italic leading-[1.55] text-ink">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">
                  {t.authorName}, {t.authorRole} &mdash; {t.companyDescriptor}
                </footer>
              </blockquote>
            ))}
          </div>
          <div className="mt-14 flex flex-wrap gap-4">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-[2px] bg-forest px-6 py-3 text-sm font-medium text-paper hover:bg-forest-hover"
            >
              Schedule a Partner Briefing
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center rounded-[2px] border border-rule-strong px-6 py-3 text-sm font-medium text-ink hover:border-ink"
            >
              Contact Desk
            </Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}
