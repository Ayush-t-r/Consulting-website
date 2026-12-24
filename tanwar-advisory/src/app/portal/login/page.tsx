import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { PortalLoginForm } from "@/components/portal/portal-login-form";

export const dynamic = "force-dynamic";

export default async function PortalLoginPage() {
  const session = await getSession();
  if (session) redirect(session.role === "CLIENT" ? "/portal" : "/admin");

  return (
    <div className="flex min-h-screen flex-col justify-between bg-paper px-5 py-10">
      <div className="mx-auto w-full max-w-[1200px]">
        <Link href="/" className="inline-flex flex-col leading-none">
          <span className="font-serif text-[22px] text-ink">Tanwar &amp; Co.</span>
          <span className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted">
            Client Engagement Portal
          </span>
        </Link>
      </div>

      <div className="mx-auto w-full max-w-[440px] border border-rule bg-sheet p-8 sm:p-10">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-forest">
          Confidential Workspace
        </p>
        <h1 className="mt-2 font-serif text-[2rem] font-normal text-ink">
          Client Portal Sign-In
        </h1>
        <p className="mt-2 mb-7 text-sm leading-relaxed text-muted">
          Track live mandate milestones, review deliverables, message your
          engagement partner, and manage milestone invoices.
        </p>
        <PortalLoginForm />

        <div className="mt-6 border-t border-rule pt-4 font-mono text-[10.5px] leading-relaxed text-muted">
          <p className="uppercase tracking-[0.1em] text-ink-soft">Demo Client Account</p>
          <p className="mt-1">Email: client@vermapack.example.in</p>
          <p>Password: ClientDemo2026!</p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1200px] text-center">
        <Link href="/" className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted hover:text-ink">
          &larr; Return to Public Site
        </Link>
      </div>
    </div>
  );
}
