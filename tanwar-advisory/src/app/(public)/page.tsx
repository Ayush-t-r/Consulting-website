import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Download,
  Globe2,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatShortDate, getSiteUrl, safeJsonParse } from "@/lib/utils";
import { SectionIndex } from "@/components/ui/editorial";
import { OutcomesChart } from "@/components/outcomes-chart";
import { Reveal } from "@/components/ui/reveal";

export const revalidate = 60;

interface CaseMetric {
  label: string;
  value: string;
  note: string;
}

const TRUST_MARKS = [
  { label: "Verma Packaging", icon: "hex" },
  { label: "Kestrel Freight", icon: "diamond" },
  { label: "Meridian Clinics", icon: "ring" },
  { label: "Nordic Loom", icon: "grid" },
  { label: "Deccan Precision", icon: "arch" },
];

function TrustGlyph({ type }: { type: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="opacity-70">
      {type === "hex" ? (
        <path d="M10 2L17 6V14L10 18L3 14V6L10 2Z" stroke="currentColor" strokeWidth="1.25" />
      ) : type === "diamond" ? (
        <path d="M10 2L18 10L10 18L2 10L10 2Z" stroke="currentColor" strokeWidth="1.25" />
      ) : type === "ring" ? (
        <>
          <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.1" />
        </>
      ) : type === "grid" ? (
        <>
          <rect x="3" y="3" width="6" height="6" stroke="currentColor" strokeWidth="1.2" />
          <rect x="11" y="11" width="6" height="6" stroke="currentColor" strokeWidth="1.2" />
          <path d="M11 6H17M3 14H9" stroke="currentColor" strokeWidth="1.2" />
        </>
      ) : (
        <path d="M4 17V9A6 6 0 0 1 16 9V17M7.5 17V10A2.5 2.5 0 0 1 12.5 10V17" stroke="currentColor" strokeWidth="1.2" />
      )}
    </svg>
  );
}

export default async function HomePage() {
  const [services, industries, cases, posts, testimonials, resources] = await Promise.all([
    prisma.service.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
    prisma.industry.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
    prisma.caseStudy.findMany({
      where: { published: true, featured: true },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
    prisma.post.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take: 3,
    }),
    prisma.testimonial.findMany({
      where: { published: true, featured: true },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
    prisma.resource.findMany({
      where: { published: true, featured: true },
      orderBy: { sortOrder: "asc" },
      take: 2,
    }),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Tanwar & Co.",
    url: getSiteUrl(),
    description:
      "Independent strategy, operations, B2B pricing, and systems advisory for mid-market businesses.",
    areaServed: ["IN", "Global"],
    email: "ayush.t.r000@gmail.com",
    telephone: "+91 75053 41818",
  };

  const leadCase = cases[0];
  const secondaryCases = cases.slice(1, 3);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Full-Bleed Luxury Nocturnal Hero */}
      <section className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden border-b border-white/10 bg-[#080B10]">
        {/* Architectural Twilight Backdrop */}
        <div className="absolute inset-0">
          <Image
            src="/images/hero-pavilion.jpg"
            alt="Twilight architectural glass and cedar executive pavilion reflecting on dark water"
            fill
            priority
            sizes="100vw"
            className="object-cover object-right md:object-center"
          />
          {/* Deep left-to-right obsidian veil so ivory typography stays razor-sharp */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(95deg, rgba(8,11,16,0.96) 0%, rgba(8,11,16,0.88) 38%, rgba(8,11,16,0.42) 68%, rgba(8,11,16,0.22) 100%)",
            }}
          />
          {/* Soft bottom vignette anchoring the 4-column glass capability bar */}
          <div
            className="absolute inset-x-0 bottom-0 h-64"
            style={{
              background:
                "linear-gradient(180deg, rgba(8,11,16,0) 0%, rgba(8,11,16,0.78) 65%, rgba(8,11,16,0.98) 100%)",
            }}
          />
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 pt-32 pb-10 sm:px-8 lg:px-10 lg:pt-36">
          <div className="max-w-[590px]">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#E3BC82]">
              Strategy &amp; Operations Advisory
            </p>
            <h1 className="mt-5 font-serif text-[clamp(3rem,6.2vw,5.25rem)] font-normal leading-[1.03] tracking-[-0.025em] text-[#F4F1EA]">
              Better Decisions,
              <br />
              Built on Your
              <br />
              <span className="text-[#E3BC82]">Own Numbers.</span>
            </h1>
            <p className="mt-6 max-w-[460px] text-[15.5px] leading-[1.7] text-[#B8BCC4]">
              Tanwar &amp; Co. works with founders, COOs, and finance heads on
              fixed-scope mandates: fixing margin leaks, freeing tied-up cash,
              tightening pricing, and cleaning up internal reporting.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/services"
                className="inline-flex items-center gap-2.5 rounded-[6px] bg-[#E3BC82] px-6 py-3.5 text-[13.5px] font-medium text-[#0B0E13] transition-colors hover:bg-[#ECCB98]"
              >
                Our Services
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/case-studies"
                className="inline-flex items-center gap-2.5 rounded-[6px] border border-white/25 bg-[#0B0F16]/55 px-6 py-3.5 text-[13.5px] font-medium text-[#F4F1EA] backdrop-blur-sm transition-colors hover:border-[#E3BC82] hover:text-[#E3BC82]"
              >
                Explore Work
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Trusted By Strip */}
          <div className="mt-14 lg:mt-16">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8B929E]">
              Trusted By Growing Mid-Market Operators
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3 text-[#8E95A2]">
              {TRUST_MARKS.map((m) => (
                <span key={m.label} className="inline-flex items-center gap-2 text-[13px] tracking-[0.02em]">
                  <TrustGlyph type={m.icon} />
                  <span>{m.label}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Translucent 4-Column Pillar Strip */}
        <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 pb-8 sm:px-8 lg:px-10 lg:pb-10">
          <div className="grid gap-5 rounded-[12px] border border-white/12 bg-[#0D1119]/78 p-6 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-white/10 lg:p-7">
            {[
              {
                icon: TrendingUp,
                title: "Strategic Planning",
                desc: "Unit economics and operating plans tied to real invoices.",
              },
              {
                icon: Globe2,
                title: "Sector Expertise",
                desc: "Deep operating experience across plants, retail, and SaaS.",
              },
              {
                icon: BarChart3,
                title: "Proven Results",
                desc: "₹21.4 Cr cash released and +460 bps margin recovery.",
              },
              {
                icon: ShieldCheck,
                title: "Trusted Partnership",
                desc: "Partner-led mandates built on clean handover and trust.",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`flex items-start gap-4 ${idx > 0 ? "lg:pl-7" : ""} ${idx < 3 ? "lg:pr-5" : ""}`}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] border border-[#E3BC82]/30 bg-[#E3BC82]/[0.07] text-[#E3BC82]">
                    <Icon className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h2 className="text-[14.5px] font-medium text-[#F4F1EA]">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[#9DA3AE]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 01 / Practice Areas */}
      <section className="border-b border-white/10 bg-[#080B10]">
        <Reveal className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <SectionIndex index="01" label="Practice Areas" />
                <h2 className="mt-4 font-serif text-[2.1rem] font-normal leading-[1.12] tracking-[-0.02em] text-[#F4F1EA] sm:text-[2.6rem]">
                  Four focused disciplines. Fixed-fee packages.
                </h2>
                <p className="mt-4 max-w-xs text-[14.5px] leading-relaxed text-[#9DA3AE]">
                  Every mandate begins with clean transaction-level data and ends
                  with an operating cadence your internal team owns.
                </p>
                <Link
                  href="/services"
                  className="mt-7 inline-flex items-center gap-1.5 text-sm font-medium text-[#E3BC82] hover:text-[#F4F1EA]"
                >
                  View services &amp; pricing
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="divide-y divide-white/10 border-t border-b border-white/10 lg:col-span-8">
              {services.map((service) => (
                <Link
                  key={service.id}
                  href={`/services/${service.slug}`}
                  className="group grid gap-4 py-8 transition-colors hover:bg-white/[0.025] sm:grid-cols-12 sm:items-start sm:px-5"
                >
                  <span className="font-mono text-xs tracking-[0.14em] text-[#E3BC82] tabular-nums sm:col-span-2 sm:pt-1.5">
                    {service.indexCode}
                  </span>
                  <div className="sm:col-span-7">
                    <h3 className="font-serif text-[1.6rem] font-normal leading-tight text-[#F4F1EA] transition-colors group-hover:text-[#E3BC82]">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#B8BCC4]">
                      {service.summary}
                    </p>
                    <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[#8B929E]">
                      {service.typicalWeeks} &middot; {service.feeRange}
                    </p>
                  </div>
                  <div className="flex items-center justify-start sm:col-span-3 sm:justify-end sm:pt-2">
                    <span className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.1em] text-[#9DA3AE] transition-colors group-hover:text-[#E3BC82]">
                      View scope
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 02 / Interactive Benchmarks + Industries */}
      <section className="border-b border-white/10 bg-[#0B0F16]">
        <Reveal className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <OutcomesChart />
            </div>
            <div className="lg:col-span-5">
              <SectionIndex index="02" label="Industries Served" />
              <h2 className="mt-4 font-serif text-[2rem] font-normal leading-[1.15] text-[#F4F1EA]">
                Specialized sector playbooks
              </h2>
              <div className="mt-6 divide-y divide-white/10 border-t border-b border-white/10">
                {industries.map((ind) => (
                  <Link
                    key={ind.id}
                    href={`/industries/${ind.slug}`}
                    className="group flex items-center justify-between gap-4 py-4 transition-colors hover:bg-white/[0.025]"
                  >
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#E3BC82]">
                        {ind.code}
                      </p>
                      <p className="mt-0.5 font-serif text-[1.28rem] text-[#F4F1EA] group-hover:text-[#E3BC82]">
                        {ind.title}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#8B929E] transition-transform group-hover:translate-x-1 group-hover:text-[#E3BC82]" />
                  </Link>
                ))}
              </div>
              <Link
                href="/industries"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#E3BC82] hover:text-[#F4F1EA]"
              >
                Explore all sectors <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 03 / Case Studies */}
      <section className="border-b border-white/10 bg-[#080B10]">
        <Reveal className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <div className="flex flex-col gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <SectionIndex index="03" label="Selected Projects" />
              <h2 className="mt-4 font-serif text-[2.1rem] font-normal leading-[1.12] tracking-[-0.02em] text-[#F4F1EA] sm:text-[2.65rem]">
                Measured work on live operating problems
              </h2>
            </div>
            <Link
              href="/case-studies"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#E3BC82] hover:text-[#F4F1EA]"
            >
              Full case archive <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {leadCase ? (
            <article className="mt-12 grid gap-10 border-b border-white/10 pb-14 lg:grid-cols-12 lg:items-center">
              <Link
                href={`/case-studies/${leadCase.slug}`}
                className="group relative aspect-[16/10] w-full overflow-hidden rounded-[8px] border border-white/10 bg-[#121720] lg:col-span-7"
              >
                <Image
                  src={leadCase.imageUrl}
                  alt={leadCase.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </Link>
              <div className="lg:col-span-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8B929E]">
                  <span className="text-[#E3BC82]">{leadCase.code}</span> &middot;{" "}
                  {leadCase.sector} &middot; {leadCase.year}
                </p>
                <h3 className="mt-4 font-serif text-[1.95rem] font-normal leading-[1.18] text-[#F4F1EA]">
                  <Link href={`/case-studies/${leadCase.slug}`} className="hover:text-[#E3BC82]">
                    {leadCase.title}
                  </Link>
                </h3>
                <p className="mt-4 text-[14.5px] leading-relaxed text-[#B8BCC4]">
                  {leadCase.summary}
                </p>
                <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
                  {safeJsonParse<CaseMetric[]>(leadCase.metrics, [])
                    .slice(0, 3)
                    .map((m) => (
                      <div key={m.label}>
                        <dd className="font-serif text-[1.35rem] leading-tight text-[#E3BC82] tabular-nums">
                          {m.value}
                        </dd>
                        <dt className="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#8B929E]">
                          {m.label}
                        </dt>
                      </div>
                    ))}
                </dl>
                <Link
                  href={`/case-studies/${leadCase.slug}`}
                  className="mt-7 inline-flex items-center gap-1.5 border-b border-[#E3BC82]/60 pb-0.5 text-sm font-medium text-[#E3BC82] hover:border-[#F4F1EA] hover:text-[#F4F1EA]"
                >
                  Read the case monograph
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ) : null}

          <div className="mt-12 grid gap-10 md:grid-cols-2">
            {secondaryCases.map((cs) => (
              <article key={cs.id} className="group flex flex-col">
                <Link
                  href={`/case-studies/${cs.slug}`}
                  className="relative aspect-[16/10] w-full overflow-hidden rounded-[8px] border border-white/10 bg-[#121720]"
                >
                  <Image
                    src={cs.imageUrl}
                    alt={cs.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </Link>
                <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8B929E]">
                  <span className="text-[#E3BC82]">{cs.code}</span> &middot; {cs.sector} &middot; {cs.duration}
                </p>
                <h3 className="mt-2.5 font-serif text-[1.55rem] font-normal leading-[1.22] text-[#F4F1EA]">
                  <Link href={`/case-studies/${cs.slug}`} className="hover:text-[#E3BC82]">
                    {cs.title}
                  </Link>
                </h3>
                <p className="mt-2.5 flex-1 text-[14px] leading-relaxed text-[#B8BCC4]">
                  {cs.summary}
                </p>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      {/* 04 / Client Voices */}
      {testimonials.length > 0 ? (
        <section className="border-b border-white/10 bg-[#0B0F16]">
          <Reveal className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
            <SectionIndex index="04" label="Client Voices" />
            <div className="mt-8 grid gap-7 md:grid-cols-3">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="flex flex-col justify-between rounded-[10px] border border-white/10 bg-[#10151E] p-7"
                >
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#E3BC82]">
                      {t.outcomeTag}
                    </p>
                    <p className="mt-4 font-serif text-[1.2rem] italic leading-[1.55] text-[#F4F1EA]">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <footer className="mt-6 border-t border-white/10 pt-4 text-xs">
                    <p className="font-medium text-[#F4F1EA]">
                      {t.authorName}, {t.authorRole}
                    </p>
                    <p className="mt-0.5 text-[#8B929E]">{t.companyDescriptor}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </Reveal>
        </section>
      ) : null}

      {/* 05 / Insights + Reports */}
      <section className="border-b border-white/10 bg-[#080B10]">
        <Reveal className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 lg:px-10 lg:py-26">
          <div className="flex flex-col gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <SectionIndex index="05" label="Insights & Reports" />
              <h2 className="mt-4 font-serif text-[2.1rem] font-normal leading-[1.12] tracking-[-0.02em] text-[#F4F1EA] sm:text-[2.5rem]">
                Essays &amp; downloadable field guides
              </h2>
            </div>
            <div className="flex items-center gap-6">
              <Link href="/resources" className="text-sm font-medium text-[#B8BCC4] hover:text-[#F4F1EA]">
                All reports
              </Link>
              <Link
                href="/insights"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#E3BC82] hover:text-[#F4F1EA]"
              >
                All insights <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="divide-y divide-white/10">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/insights/${post.slug}`}
                className="group grid gap-4 py-8 transition-colors hover:bg-white/[0.025] lg:grid-cols-12 lg:items-baseline lg:px-3"
              >
                <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8B929E] lg:col-span-3">
                  <span className="text-[#E3BC82]">{post.issueNumber}</span> &middot; {post.category}
                </div>
                <div className="lg:col-span-6">
                  <h3 className="font-serif text-[1.5rem] font-normal leading-[1.24] text-[#F4F1EA] group-hover:text-[#E3BC82]">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#B8BCC4]">{post.excerpt}</p>
                </div>
                <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.1em] text-[#8B929E] lg:col-span-3 lg:justify-end">
                  <span>{formatShortDate(post.publishedAt)}</span>
                  <span>{post.readingMinutes} min</span>
                </div>
              </Link>
            ))}
          </div>

          {resources.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {resources.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-col justify-between gap-5 rounded-[10px] border border-white/10 bg-[#10151E] p-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#E3BC82]">
                      {r.code} &middot; {r.type}
                    </p>
                    <h3 className="mt-1 font-serif text-[1.3rem] text-[#F4F1EA]">{r.title}</h3>
                  </div>
                  <a
                    href={`/api/resources/${r.slug}/download`}
                    className="inline-flex shrink-0 items-center gap-2 rounded-[6px] border border-[#E3BC82]/45 bg-[#E3BC82]/10 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#E3BC82] transition-colors hover:bg-[#E3BC82] hover:text-[#0B0E13]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                </div>
              ))}
            </div>
          ) : null}
        </Reveal>
      </section>

      {/* Final CTA */}
      <section className="bg-[#0B0F16]">
        <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#E3BC82]">
                Start a Conversation
              </p>
              <h2 className="mt-3 font-serif text-[2.2rem] font-normal leading-[1.12] tracking-[-0.02em] text-[#F4F1EA] sm:text-[3.1rem]">
                Every mandate starts with a candid thirty-minute review.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-[6px] bg-[#E3BC82] px-7 py-3.5 text-sm font-medium text-[#0B0E13] transition-colors hover:bg-[#ECCB98]"
              >
                Let&rsquo;s Talk
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
