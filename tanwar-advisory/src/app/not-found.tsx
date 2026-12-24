import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[760px] flex-col justify-center px-5 py-20">
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-oxblood">
        404 &mdash; Page Not Found
      </p>
      <h1 className="mt-4 font-serif text-[2.6rem] font-normal leading-tight text-ink">
        This dossier could not be located.
      </h1>
      <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink-soft">
        The link may be outdated or the essay may have been moved to draft status
        inside the partner console.
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          href="/"
          className="inline-flex items-center rounded-[2px] bg-forest px-5 py-2.5 text-sm font-medium text-paper hover:bg-forest-hover"
        >
          Return Home
        </Link>
        <Link
          href="/insights"
          className="inline-flex items-center border-b border-ink pb-0.5 text-sm font-medium text-ink hover:text-forest"
        >
          Browse Journal
        </Link>
      </div>
    </div>
  );
}
