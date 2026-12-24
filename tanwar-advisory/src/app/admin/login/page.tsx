import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-paper px-5 py-10">
      <div className="mx-auto w-full max-w-[1200px]">
        <Link href="/" className="inline-flex flex-col leading-none">
          <span className="font-serif text-[22px] text-ink">Tanwar &amp; Co.</span>
          <span className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted">
            Partner Console
          </span>
        </Link>
      </div>

      <div className="mx-auto w-full max-w-[440px] border border-rule bg-sheet p-8 sm:p-10">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-oxblood">
          Restricted Access
        </p>
        <h1 className="mt-2 font-serif text-[2rem] font-normal leading-tight text-ink">
          Partner Desk Sign-In
        </h1>
        <p className="mt-2 mb-7 text-sm leading-relaxed text-muted">
          Manage client inquiries, journal essays, case monographs, and outgoing
          email logs.
        </p>

        <LoginForm />

        <div className="mt-6 border-t border-rule pt-4 font-mono text-[10.5px] leading-relaxed text-muted">
          <p className="uppercase tracking-[0.1em] text-ink-soft">Local Demo Credentials</p>
          <p className="mt-1">Email: ayush@tanwaradvisory.in</p>
          <p>Password: ChangeMe2026!</p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1200px] text-center">
        <Link
          href="/"
          className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted hover:text-ink"
        >
          &larr; Return to Public Site
        </Link>
      </div>
    </div>
  );
}
