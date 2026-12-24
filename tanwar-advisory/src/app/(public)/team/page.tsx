import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { SectionIndex } from "@/components/ui/editorial";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Our Team",
  description:
    "Meet the partners and senior advisors leading Tanwar & Co. engagements across strategy, operations, pricing, and systems architecture.",
};

export default async function TeamPage() {
  const members = await prisma.teamMember.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
      <div className="border-b border-rule pb-10">
        <SectionIndex index="03" label="Partners & Advisors" />
        <h1 className="mt-4 max-w-3xl font-serif text-[2.5rem] font-normal leading-[1.08] tracking-[-0.025em] text-ink sm:text-[3.5rem]">
          The people doing the work.
        </h1>
        <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-ink-soft">
          We keep our partnership deliberately compact so clients work directly
          with senior operators and engineers from day one through handover.
        </p>
      </div>

      <div className="divide-y divide-rule border-b border-rule">
        {members.map((m) => {
          const creds = safeJsonParse<string[]>(m.credentials, []);
          return (
            <article key={m.id} className="grid gap-10 py-14 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-4">
                <div className="relative aspect-[4/5] w-full overflow-hidden border border-rule bg-paper-warm">
                  <Image
                    src={m.portraitUrl}
                    alt={`${m.name}, ${m.role}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover object-top"
                  />
                </div>
              </div>
              <div className="lg:col-span-8 lg:pl-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-oxblood">
                  {m.role} &middot; {m.experienceYears} experience
                </p>
                <h2 className="mt-2 font-serif text-[2.2rem] font-normal text-ink">
                  {m.name}
                </h2>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
                  {m.education} &middot; {m.location}
                </p>
                <p className="mt-5 max-w-2xl text-[15.5px] leading-[1.75] text-ink-soft">
                  {m.bio}
                </p>

                <div className="mt-7 border-t border-rule pt-5">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
                    Qualifications &amp; Track Record
                  </p>
                  <ul className="mt-3 grid gap-2 text-sm text-ink sm:grid-cols-2">
                    {creds.map((c) => (
                      <li key={c} className="border-l-2 border-forest pl-3">
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-6">
                  {m.linkedinUrl ? (
                    <a
                      href={m.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.12em] text-ink underline underline-offset-4 hover:text-forest"
                    >
                      LinkedIn Profile
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                  <Link
                    href="/book"
                    className="font-mono text-[11px] uppercase tracking-[0.12em] text-forest hover:text-ink"
                  >
                    Request a briefing &rarr;
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
