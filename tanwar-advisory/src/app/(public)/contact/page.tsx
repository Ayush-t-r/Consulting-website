import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Mail, Phone, Clock } from "lucide-react";
import { SectionIndex } from "@/components/ui/editorial";
import { ContactFormClient } from "@/components/contact-form-client";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach the Tanwar & Co. advisory desk directly by message, email, or telephone. Office location in Ghaziabad / New Delhi NCR and remote worldwide.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
      <div className="mb-12 border-b border-rule pb-10">
        <SectionIndex index="06" label="Direct Correspondence" />
        <h1 className="mt-4 max-w-3xl font-serif text-[2.5rem] font-normal leading-[1.08] tracking-[-0.025em] text-ink sm:text-[3.5rem]">
          Contact the desk
        </h1>
        <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-ink-soft">
          For advisory mandates, press commentary, or institutional inquiries,
          write directly below or reserve a structured time slot on our booking
          calendar.
        </p>
      </div>

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactFormClient />
        </div>

        <aside className="space-y-8 lg:col-span-5">
          <div className="border border-rule bg-paper-warm p-7">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-oxblood">
              Office &amp; Channels
            </p>
            <dl className="mt-5 space-y-5 text-sm">
              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    Primary Desk
                  </dt>
                  <dd className="mt-0.5 text-ink">
                    Ghaziabad &amp; New Delhi NCR, Uttar Pradesh, India
                    <br />
                    <span className="text-muted">Remote mandates worldwide</span>
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    Email
                  </dt>
                  <dd className="mt-0.5">
                    <a href="mailto:ayush.t.r000@gmail.com" className="text-ink hover:text-forest">
                      ayush.t.r000@gmail.com
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    Telephone
                  </dt>
                  <dd className="mt-0.5 tabular-nums text-ink">+91 75053 41818</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    Desk Hours
                  </dt>
                  <dd className="mt-0.5 text-ink">Monday – Friday, 09:30 – 18:00 IST</dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="border-t border-rule pt-6">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">
              Looking for a Calendar Slot?
            </p>
            <p className="mt-2 text-sm text-ink-soft">
              View live availability and receive an instant `.ics` calendar
              invite after booking.
            </p>
            <Link
              href="/book"
              className="mt-4 inline-block border-b border-ink pb-0.5 text-sm font-medium text-ink hover:border-forest hover:text-forest"
            >
              Book a Consultation &rarr;
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
