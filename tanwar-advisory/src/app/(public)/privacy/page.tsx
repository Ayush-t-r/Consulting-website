import type { Metadata } from "next";
import { SectionIndex } from "@/components/ui/editorial";
import { PrivacyRequestForm } from "@/components/privacy-request-form";

export const metadata: Metadata = {
  title: "Privacy Policy & GDPR Rights",
  description:
    "How Tanwar & Co. handles client data, cookies, optional first-party analytics, retention schedules, and GDPR data subject requests.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[900px] px-5 py-16 sm:px-8 lg:py-22">
      <SectionIndex index="GDPR" label="Privacy & Data Protection" />
      <h1 className="mt-4 font-serif text-[2.4rem] font-normal leading-tight text-ink sm:text-[3.1rem]">
        Privacy Policy
      </h1>
      <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
        Effective December 2026 &middot; Zero third-party advertising trackers
      </p>

      <div className="editorial-prose mt-10">
        <h2>1. Data We Collect</h2>
        <p>
          When you submit a consultation booking, contact message, or
          newsletter subscription, we store only the fields you explicitly
          provide: name, work email, organization, optional phone, and the
          business context you share.
        </p>

        <h2>2. Cookies &amp; First-Party Analytics</h2>
        <p>
          Essential `httpOnly` session cookies are strictly used to authenticate
          users into the Client Portal and Partner Console. Optional first-party
          analytics record aggregate page paths and conversion events only when
          you click &ldquo;Accept Analytics&rdquo; on our privacy notice.
        </p>

        <h2>3. Confidentiality &amp; Retention</h2>
        <p>
          Client briefing notes and shared business context are treated as
          confidential advisory records and never sold or shared with ad
          networks. Inquiry records without active mandates are purged upon
          request or after 24 months.
        </p>

        <h2>4. Exercise Your Data Rights</h2>
        <p>
          Under GDPR and India&rsquo;s DPDP Act principles, you may request a
          copy, export, correction, or complete erasure of your personal records
          at any time using the form below.
        </p>
      </div>

      <div className="mt-8">
        <PrivacyRequestForm />
      </div>
    </div>
  );
}
