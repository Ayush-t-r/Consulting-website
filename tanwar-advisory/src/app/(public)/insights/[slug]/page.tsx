import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatShortDate, getSiteUrl, safeJsonParse } from "@/lib/utils";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const posts = await prisma.post.findMany({
      where: { published: true },
      select: { slug: true },
    });
    return posts.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findUnique({ where: { slug } });
  if (!post) return {};
  const rawTitle = (post.seoTitle || post.title).replace(/\s*\|\s*Tanwar & Co\.?\s*$/i, "");
  return {
    title: rawTitle,
    description: post.seoDescription || post.excerpt,
    openGraph: {
      type: "article",
      title: rawTitle,
      description: post.seoDescription || post.excerpt,
      publishedTime: post.publishedAt?.toISOString(),
      authors: [post.authorName],
    },
  };
}

export default async function InsightDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.post.findFirst({
    where: { slug, published: true },
  });

  if (!post) notFound();

  const related = await prisma.post.findMany({
    where: { published: true, NOT: { id: post.id } },
    orderBy: { publishedAt: "desc" },
    take: 2,
  });

  const tags = safeJsonParse<string[]>(post.tags, []);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: {
      "@type": "Person",
      name: post.authorName,
      jobTitle: post.authorRole,
    },
    publisher: {
      "@type": "Organization",
      name: "Tanwar & Co.",
      url: getSiteUrl(),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="mx-auto max-w-[900px] px-5 py-14 sm:px-8 lg:py-22">
        <Link
          href="/insights"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Journal Issues
        </Link>

        <header className="mt-8 border-b border-rule pb-10">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            <span className="text-oxblood">{post.issueNumber}</span>
            <span>&middot;</span>
            <span>{post.category}</span>
            <span>&middot;</span>
            <span>{formatShortDate(post.publishedAt)}</span>
            <span>&middot;</span>
            <span>{post.readingMinutes} min read</span>
          </div>
          <h1 className="mt-5 font-serif text-[2.25rem] font-normal leading-[1.12] tracking-[-0.02em] text-ink sm:text-[3.1rem]">
            {post.title}
          </h1>
          <p className="mt-5 font-serif text-[1.28rem] leading-[1.55] text-muted">
            {post.excerpt}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5 text-sm">
            <div>
              <p className="font-medium text-ink">{post.authorName}</p>
              <p className="text-xs text-muted">{post.authorRole}, Tanwar &amp; Co.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-[2px] border border-rule bg-paper-warm px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </header>

        <div className="editorial-prose mt-10">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.body}</ReactMarkdown>
        </div>

        <div className="mt-14 border border-rule bg-paper-warm p-7 sm:p-9">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-oxblood">
            Working Note Follow-Up
          </p>
          <h2 className="mt-2 font-serif text-[1.65rem] font-normal text-ink">
            Seeing this pattern inside your own numbers?
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
            Reserve a confidential thirty-minute review with the practice lead to
            discuss how this applies to your team.
          </p>
          <div className="mt-5 flex flex-wrap gap-4">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-[2px] bg-forest px-5 py-2.5 text-sm font-medium text-paper hover:bg-forest-hover"
            >
              Request a briefing
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center border-b border-ink pb-0.5 text-sm font-medium text-ink hover:border-forest hover:text-forest"
            >
              Send a message
            </Link>
          </div>
        </div>

        {related.length > 0 ? (
          <section className="mt-16 border-t border-rule pt-10">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
              Further Reading
            </h2>
            <div className="mt-6 grid gap-8 sm:grid-cols-2">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/insights/${r.slug}`}
                  className="group border-t border-rule pt-4"
                >
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-oxblood">
                    {r.issueNumber} &middot; {r.category}
                  </p>
                  <h3 className="mt-2 font-serif text-[1.35rem] leading-snug text-ink group-hover:text-forest">
                    {r.title}
                  </h3>
                  <p className="mt-2 text-sm text-ink-soft">{r.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </>
  );
}
