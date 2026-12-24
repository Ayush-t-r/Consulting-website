import Link from "next/link";
import { BrandMark } from "@/components/site-header";
import { NewsletterForm } from "@/components/newsletter-form";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#0A0E14]">
      <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        {/* Newsletter Band */}
        <div className="grid gap-8 border-b border-white/10 pb-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#E3BC82]">
              Monthly Briefing
            </p>
            <h2 className="mt-2 font-serif text-[1.8rem] font-normal leading-tight text-[#F4F1EA]">
              Field dispatches on strategy, margin, and systems.
            </h2>
          </div>
          <div className="lg:col-span-7">
            <NewsletterForm compact />
          </div>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <BrandMark />
              <span className="font-serif text-[21px] tracking-[0.14em] text-[#F4F1EA] uppercase">
                Tanwar &amp; Co.
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#9DA3AE]">
              Independent strategy, operations, and systems advisory delivering
              measurable outcomes for founder-led and mid-market enterprises.
            </p>
            <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-[#7D8593]">
              Ghaziabad &middot; New Delhi NCR &middot; Remote
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            <div>
              <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#E3BC82]">
                Advisory
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#B8BCC4]">
                <li><Link href="/services" className="hover:text-[#F4F1EA]">Services</Link></li>
                <li><Link href="/industries" className="hover:text-[#F4F1EA]">Industries</Link></li>
                <li><Link href="/case-studies" className="hover:text-[#F4F1EA]">Projects</Link></li>
                <li><Link href="/resources" className="hover:text-[#F4F1EA]">Reports</Link></li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#E3BC82]">
                Firm
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#B8BCC4]">
                <li><Link href="/about" className="hover:text-[#F4F1EA]">About Us</Link></li>
                <li><Link href="/team" className="hover:text-[#F4F1EA]">Our Team</Link></li>
                <li><Link href="/insights" className="hover:text-[#F4F1EA]">Insights</Link></li>
                <li><Link href="/privacy" className="hover:text-[#F4F1EA]">Privacy</Link></li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#E3BC82]">
                Access
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#B8BCC4]">
                <li><Link href="/book" className="hover:text-[#F4F1EA]">Book Consultation</Link></li>
                <li><Link href="/contact" className="hover:text-[#F4F1EA]">Contact</Link></li>
                <li><Link href="/portal" className="hover:text-[#F4F1EA]">Client Portal</Link></li>
                <li><Link href="/pay" className="hover:text-[#F4F1EA]">Invoice Desk</Link></li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#E3BC82]">
                Direct
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#B8BCC4]">
                <li>
                  <a href="mailto:ayush.t.r000@gmail.com" className="break-all hover:text-[#F4F1EA]">
                    ayush.t.r000@gmail.com
                  </a>
                </li>
                <li className="tabular-nums">+91 75053 41818</li>
                <li>
                  <a href="https://github.com/Ayush-t-r" target="_blank" rel="noreferrer" className="hover:text-[#F4F1EA]">
                    GitHub
                  </a>
                  <span className="mx-1.5 text-white/25">/</span>
                  <a href="https://www.linkedin.com/in/ayush-tanwar0312" target="_blank" rel="noreferrer" className="hover:text-[#F4F1EA]">
                    LinkedIn
                  </a>
                </li>
                <li className="pt-1">
                  <Link
                    href="/admin"
                    className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#9DA3AE] hover:text-[#E3BC82]"
                  >
                    Partner Console &rarr;
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 pb-8 text-xs text-[#7D8593] sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} Tanwar &amp; Co. Advisory. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5 font-mono text-[10.5px] uppercase tracking-[0.1em]">
            <Link href="/privacy" className="hover:text-[#E3BC82]">Privacy &amp; GDPR</Link>
            <Link href="/terms" className="hover:text-[#E3BC82]">Terms</Link>
            <span>Fixed-scope mandates</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
