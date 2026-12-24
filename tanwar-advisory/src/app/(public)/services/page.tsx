import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { SectionIndex } from "@/components/ui/editorial";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Practice Areas & Engagement Packages",
  description:
    "Four fixed-scope consulting practices and transparent engagement packages covering diagnostic sprints, core mandates, and partner retainers.",
};

export default async function ServicesPage() {
  const services = await prisma.service.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    include: {
      caseStudies: {
        where: { published: true },
        select: { slug: true, code: true, title: true },
      },
    },
  });

  const packages = [
    {
      code: "PKG—01",
      name: "Diagnostic Sprint",
      fee: "₹3.5L – ₹5L",
      horizon: "3–4 weeks",
      fit: "For leadership teams wanting invoice-level truth before committing larger capital.",
      includes: [
        "Baseline margin, cash, or systems audit",
        "Ranked leakage ledger & root-cause memo",
        "90-day prioritized action sequence",
        "Executive board readout workshop",
      ],
    },
    {
      code: "PKG—02",
      name: "Core Mandate",
      fee: "₹6L – ₹18L",
      horizon: "6–12 weeks",
      featured: true,
      fit: "Our flagship engagement—fixing operations, pricing, or internal systems alongside your team.",
      includes: [
        "Everything in Diagnostic Sprint",
        "Policy, pricing, or workflow redesign",
        "Weekly cross-functional operating reviews",
        "Documented playbook & internal handover",
      ],
    },
    {
      code: "PKG—03",
      name: "Partner Retainer",
      fee: "₹2L / month",
      horizon: "Quarterly rolling",
      fit: "Post-handover counsel for quarterly operating reviews, pricing exceptions, and hiring.",
      includes: [
        "Monthly leadership P&L & KPI review",
        "Deal-desk & pricing memo sign-off",
        "Vendor & ERP implementation oversight",
        "Direct Client Portal & Partner Desk access",
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
      <div className="border-b border-rule pb-12">
        <SectionIndex index="01" label="Practice Directory" />
        <h1 className="mt-4 max-w-3xl font-serif text-[2.5rem] font-normal leading-[1.08] tracking-[-0.025em] text-ink sm:text-[3.5rem]">
          Advisory organized around operating decisions, not billable hours.
        </h1>
        <p className="mt-5 max-w-2xl text-[15.5px] leading-relaxed text-ink-soft">
          We accept a limited number of concurrent mandates so senior partners stay
          in the data, inside the plant or sales review, and accountable for the
          handover.
        </p>
      </div>

      {/* Practice Rows */}
      <div className="divide-y divide-rule border-b border-rule">
        {services.map((service) => {
          const deliverables = safeJsonParse<string[]>(service.deliverables, []);
          return (
            <section key={service.id} className="grid gap-10 py-14 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="font-mono text-xs tracking-[0.14em] text-oxblood tabular-nums">
                  PRACTICE {service.indexCode}
                </p>
                <h2 className="mt-3 font-serif text-[2rem] font-normal leading-[1.15] text-ink">
                  <Link href={`/services/${service.slug}`} className="hover:text-forest">
                    {service.title}
                  </Link>
                </h2>
                <p className="mt-4 text-[14.5px] leading-relaxed text-ink-soft">
                  {service.description}
                </p>
                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-rule pt-4 font-mono text-[11px] uppercase tracking-[0.1em]">
                  <div>
                    <dt className="text-muted">Duration</dt>
                    <dd className="mt-1 text-ink">{service.typicalWeeks}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Typical Fee</dt>
                    <dd className="mt-1 text-ink">{service.feeRange}</dd>
                  </div>
                </dl>
                <div className="mt-7 flex flex-wrap gap-4">
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex items-center gap-2 rounded-[2px] border border-ink px-4 py-2.5 text-xs font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:bg-ink hover:text-paper"
                  >
                    Full Scope
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/book?service=${service.slug}`}
                    className="inline-flex items-center gap-1 border-b border-forest pb-0.5 text-sm font-medium text-forest hover:text-ink"
                  >
                    Book briefing
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 lg:pl-8">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
                  Core Deliverables
                </p>
                <ul className="mt-4 divide-y divide-rule border-t border-b border-rule">
                  {deliverables.map((item, idx) => (
                    <li key={item} className="flex items-baseline gap-4 py-3.5 text-[14.5px] text-ink">
                      <span className="font-mono text-[11px] text-oxblood tabular-nums">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-6 text-[13.5px] leading-relaxed text-muted">
                  <strong className="font-medium text-ink">Best suited for:</strong>{" "}
                  {service.idealFor}
                </p>

                {service.caseStudies.length > 0 ? (
                  <div className="mt-5 flex flex-wrap items-center gap-3 font-mono text-[11px]">
                    <span className="uppercase tracking-[0.1em] text-muted">Precedent:</span>
                    {service.caseStudies.map((cs) => (
                      <Link
                        key={cs.slug}
                        href={`/case-studies/${cs.slug}`}
                        className="border border-rule bg-paper-warm px-2.5 py-1 text-ink hover:border-forest hover:text-forest"
                      >
                        {cs.code} &rarr;
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>

      {/* Fixed-Fee Engagement Packages */}
      <section className="pt-20">
        <div className="mb-10">
          <SectionIndex index="02" label="Indicative Fee Structures" />
          <h2 className="mt-3 font-serif text-[2.1rem] font-normal text-ink sm:text-[2.6rem]">
            Engagement Packages
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            Every mandate is priced upfront against clear deliverables and
            milestones. Final quotes follow a complimentary thirty-minute review.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {packages.map((pkg) => (
            <div
              key={pkg.code}
              className={`flex flex-col rounded-[10px] border p-8 ${
                pkg.featured
                  ? "border-[#E3BC82]/60 bg-[#141A24] text-[#F4F1EA] shadow-lg"
                  : "border-white/10 bg-[#0E131B] text-[#F4F1EA]"
              }`}
            >
              <p
                className={`font-mono text-[10.5px] uppercase tracking-[0.14em] ${
                  pkg.featured ? "text-[#E3BC82]" : "text-[#9DA3AE]"
                }`}
              >
                {pkg.code} &middot; {pkg.horizon}
              </p>
              <h3 className="mt-3 font-serif text-[1.8rem] font-normal">
                {pkg.name}
              </h3>
              <p className="mt-2 font-serif text-[2rem] leading-none text-[#E3BC82] tabular-nums">
                {pkg.fee}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#B8BCC4]">
                {pkg.fit}
              </p>
              <ul className="mt-6 flex-1 space-y-2.5 border-t border-white/10 pt-5 text-sm text-[#D0D4DC]">
                {pkg.includes.map((inc) => (
                  <li key={inc} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E3BC82]" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/book"
                className={`mt-8 inline-flex items-center justify-center rounded-[6px] px-4 py-3 text-xs font-medium uppercase tracking-[0.1em] transition-colors ${
                  pkg.featured
                    ? "bg-[#E3BC82] text-[#0B0E13] hover:bg-[#ECCB98]"
                    : "border border-white/20 text-[#F4F1EA] hover:border-[#E3BC82] hover:text-[#E3BC82]"
                }`}
              >
                Scope This Package
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
