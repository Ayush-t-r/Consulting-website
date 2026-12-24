"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/industries", label: "Industries" },
  { href: "/case-studies", label: "Projects" },
  { href: "/insights", label: "Insights" },
  { href: "/contact", label: "Contact" },
];

export function BrandMark() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M16 2.5L27.7 9.25V22.75L16 29.5L4.3 22.75V9.25L16 2.5Z"
        stroke="#E3BC82"
        strokeWidth="1.25"
      />
      <path
        d="M16 7L23.8 11.5V20.5L16 25L8.2 20.5V11.5L16 7Z"
        stroke="#E3BC82"
        strokeWidth="1"
        strokeOpacity="0.65"
      />
      <path
        d="M16 2.5V29.5M4.3 9.25L27.7 22.75M27.7 9.25L4.3 22.75"
        stroke="#E3BC82"
        strokeWidth="0.9"
        strokeOpacity="0.55"
      />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isHome = pathname === "/";

  return (
    <header
      className={cn(
        "top-0 z-40 w-full transition-all duration-300",
        isHome ? "fixed" : "sticky",
        scrolled || !isHome
          ? "border-b border-white/10 bg-[#080B10]/88 backdrop-blur-md"
          : "border-b border-transparent bg-gradient-to-b from-[#080B10]/85 via-[#080B10]/45 to-transparent"
      )}
    >
      <div className="mx-auto flex h-[78px] max-w-[1360px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 focus-visible:outline-offset-4"
          aria-label="Tanwar & Co. Home"
        >
          <BrandMark />
          <span className="font-serif text-[19px] font-normal tracking-[0.14em] text-[#F4F1EA] uppercase">
            Tanwar
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex xl:gap-8" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative whitespace-nowrap py-1 text-[13.5px] transition-colors",
                  active
                    ? "font-medium text-[#F4F1EA]"
                    : "text-[#B8BCC4] hover:text-[#F4F1EA]"
                )}
              >
                {item.label}
                {active ? (
                  <span className="absolute right-0 -bottom-[3px] left-0 h-[1.5px] bg-[#E3BC82]" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-5 lg:flex">
          <Link
            href="/portal"
            className="whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#9DA3AE] transition-colors hover:text-[#E3BC82]"
          >
            Portal
          </Link>
          <Link
            href="/book"
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[6px] bg-[#E3BC82] px-5 py-2.5 text-[13px] font-medium text-[#0B0E13] transition-colors hover:bg-[#ECCB98]"
          >
            Let&rsquo;s Talk
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-[6px] border border-white/15 bg-white/[0.04] p-2 text-[#F4F1EA] lg:hidden cursor-pointer"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div
          id="mobile-nav"
          className="max-h-[82vh] overflow-y-auto border-t border-white/10 bg-[#0B0F16] px-5 py-6 lg:hidden"
        >
          <nav className="flex flex-col divide-y divide-white/10" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "py-3 text-[15px]",
                    active ? "font-medium text-[#E3BC82]" : "text-[#F4F1EA]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link href="/resources" className="py-3 text-[15px] text-[#F4F1EA]">
              Reports
            </Link>
            <Link href="/team" className="py-3 text-[15px] text-[#F4F1EA]">
              Our Team
            </Link>
            <Link
              href="/portal"
              className="py-3 font-mono text-xs uppercase tracking-[0.12em] text-[#9DA3AE]"
            >
              Client Portal
            </Link>
            <Link
              href="/admin"
              className="py-3 font-mono text-xs uppercase tracking-[0.12em] text-[#9DA3AE]"
            >
              Partner Console
            </Link>
          </nav>
          <Link
            href="/book"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#E3BC82] px-4 py-3 text-sm font-medium text-[#0B0E13]"
          >
            Let&rsquo;s Talk <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : null}
    </header>
  );
}
