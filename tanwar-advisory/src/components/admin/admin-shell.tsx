"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Briefcase,
  CalendarDays,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/leads", label: "Leads & CRM", icon: Inbox },
  { href: "/admin/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/admin/posts", label: "Journal CMS", icon: FileText },
  { href: "/admin/case-studies", label: "Case Studies", icon: BookOpen },
  { href: "/admin/services", label: "Practices", icon: Briefcase },
  { href: "/admin/growth", label: "Growth & Billing", icon: SlidersHorizontal },
  { href: "/admin/emails", label: "Email Log", icon: Mail },
];

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string; title: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = React.useState(false);

  async function handleLogout() {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-paper">
      <header className="sticky top-0 z-30 border-b border-rule bg-paper-warm/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/admin" className="whitespace-nowrap font-serif text-[20px] leading-none text-ink">
              Tanwar &amp; Co.
            </Link>
            <span className="hidden h-4 w-px bg-rule-strong sm:block" aria-hidden="true" />
            <span className="hidden whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.14em] text-oxblood sm:inline">
              Partner Desk
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.1em] text-muted hover:text-ink sm:inline-flex"
            >
              Live Site <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/portal"
              target="_blank"
              className="hidden items-center gap-1 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.1em] text-muted hover:text-ink md:inline-flex"
            >
              Client Portal
            </Link>
            <div className="hidden text-right lg:block">
              <p className="whitespace-nowrap text-xs font-medium text-ink">{user.name}</p>
              <p className="whitespace-nowrap font-mono text-[10px] text-muted">{user.title}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[2px] border border-rule bg-sheet px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink hover:border-ink cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 py-7 sm:px-8 lg:flex-row lg:gap-8">
        <aside className="min-w-0 lg:w-52 lg:shrink-0">
          <nav
            aria-label="Admin navigation"
            className="flex flex-wrap gap-1.5 lg:sticky lg:top-24 lg:flex-col lg:flex-nowrap lg:gap-1"
          >
            {ADMIN_LINKS.map((link) => {
              const Icon = link.icon;
              const active = link.exact
                ? pathname === link.href
                : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex items-center gap-2 whitespace-nowrap rounded-[2px] px-3 py-2 text-[12.5px] transition-colors",
                    active
                      ? "bg-forest font-medium text-paper"
                      : "text-ink-soft hover:bg-paper-warm hover:text-ink"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
