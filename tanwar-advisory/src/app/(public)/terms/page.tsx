import type { Metadata } from "next";
import { SectionIndex } from "@/components/ui/editorial";

export const metadata: Metadata = {
  title: "Terms of Engagement",
  description:
    "Standard terms governing website usage, confidentiality, and fixed-fee client mandates.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-[900px] px-5 py-16 sm:px-8 lg:py-22">
      <SectionIndex index="LEGAL" label="Terms of Service" />
      <h1 className="mt-4 font-serif text-[2.4rem] font-normal leading-tight text-ink sm:text-[3.1rem]">
        Terms of Engagement
      </h1>
      <div className="editorial-prose mt-10">
        <h2>Mandates &amp; Fixed Fees</h2>
        <p>
          All consulting engagements proceed exclusively under a countersigned
          Statement of Work specifying deliverables, timeline, milestone billing
          tranches, and mutual confidentiality obligations.
        </p>
        <h2>Intellectual Property</h2>
        <p>
          Published essays, field reports, and case monographs remain the
          intellectual property of Tanwar &amp; Co. Advisory. Client deliverables
          transfer according to each executed engagement letter.
        </p>
      </div>
    </div>
  );
}
