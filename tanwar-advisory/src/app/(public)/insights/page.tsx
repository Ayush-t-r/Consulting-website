import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatShortDate, safeJsonParse } from "@/lib/utils";
import { SectionIndex } from "@/components/ui/editorial";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Journal & Working Notes",
  description:
    "Field essays from Tanwar & Co. partners on working capital, B2B pricing guardrails, unit economics, and internal systems hygiene.",
};

export default async function InsightsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const posts = await prisma.post.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });

  const categories = Array.from(new Set(posts.map((p) => p.category)));
  const filtered = category
    ? posts.filter((p) => p.category.toLowerCase() === category.toLowerCase())
    : posts;

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
      <div className="border-b border-rule pb-10">
        <SectionIndex index="04" label="Working Notes" />
        <h1 className="mt-4 max-w-3xl font-serif text-[2.5rem] font-normal leading-[1.08] tracking-[-0.025em] text-ink sm:text-[3.5rem]">
          The Journal
        </h1>
        <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-ink-soft">
          Short essays written out of active mandates. Published directly by the
          practice team whenever a recurring operating pattern is worth putting
          on paper.
        </p>

        <div className="mt-8 flex flex-wrap gap-2">
          <Link
            href="/insights"
            className={`rounded-[2px] border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] ${
              !category
                ? "border-ink bg-ink text-paper"
                : "border-rule text-ink-soft hover:border-ink"
            }`}
          >
            All Issues ({posts.length})
          </Link>
          {categories.map((cat) => {
            const active = category?.toLowerCase() === cat.toLowerCase();
            return (
              <Link
                key={cat}
                href={`/insights?category=${encodeURIComponent(cat)}`}
                className={`rounded-[2px] border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] ${
                  active
                    ? "border-ink bg-ink text-paper"
                    : "border-rule text-ink-soft hover:border-ink"
                }`}
              >
                {cat}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="divide-y divide-rule border-b border-rule">
        {filtered.map((post) => {
          const tags = safeJsonParse<string[]>(post.tags, []);
          return (
            <article
              key={post.id}
              className="group grid gap-6 py-11 lg:grid-cols-12 lg:items-start"
            >
              <div className="space-y-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted lg:col-span-3">
                <p className="text-oxblood">{post.issueNumber}</p>
                <p>{post.category}</p>
                <p>{formatShortDate(post.publishedAt)}</p>
              </div>
              <div className="lg:col-span-7">
                <h2 className="font-serif text-[1.9rem] font-normal leading-[1.18] text-ink">
                  <Link href={`/insights/${post.slug}`} className="group-hover:text-forest">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
                  {post.excerpt}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
                  <span>
                    {post.authorName}, {post.authorRole}
                  </span>
                  {tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted"
                    >
                      #{tag.replace(/\s+/g, "")}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex lg:col-span-2 lg:justify-end lg:pt-1">
                <Link
                  href={`/insights/${post.slug}`}
                  className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink underline underline-offset-4 hover:text-forest"
                >
                  Read ({post.readingMinutes}m)
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
