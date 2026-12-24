import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/auth";
import { postSchema } from "@/lib/validation";
import { estimateReadingMinutes, slugify } from "@/lib/utils";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  const { id } = await params;
  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Article not found." }, { status: 404 });
  }

  const body = await req.json();
  const parsed = postSchema.safeParse({
    title: body.title ?? existing.title,
    slug: body.slug ?? existing.slug,
    issueNumber: body.issueNumber ?? existing.issueNumber,
    excerpt: body.excerpt ?? existing.excerpt,
    body: body.body ?? existing.body,
    authorName: body.authorName ?? existing.authorName,
    authorRole: body.authorRole ?? existing.authorRole,
    category: body.category ?? existing.category,
    tags: Array.isArray(body.tags) ? body.tags : JSON.parse(existing.tags || "[]"),
    seoTitle: body.seoTitle ?? existing.seoTitle,
    seoDescription: body.seoDescription ?? existing.seoDescription,
    featured: typeof body.featured === "boolean" ? body.featured : existing.featured,
    published: typeof body.published === "boolean" ? body.published : existing.published,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid article payload." },
      { status: 400 }
    );
  }

  const nextSlug = parsed.data.slug ? slugify(parsed.data.slug) : existing.slug;

  try {
    const updated = await prisma.post.update({
      where: { id },
      data: {
        slug: nextSlug,
        issueNumber: parsed.data.issueNumber || existing.issueNumber,
        title: parsed.data.title,
        excerpt: parsed.data.excerpt,
        body: parsed.data.body,
        authorName: parsed.data.authorName,
        authorRole: parsed.data.authorRole,
        category: parsed.data.category,
        tags: JSON.stringify(parsed.data.tags),
        readingMinutes: estimateReadingMinutes(parsed.data.body),
        seoTitle: parsed.data.seoTitle || parsed.data.title,
        seoDescription: parsed.data.seoDescription || parsed.data.excerpt,
        featured: parsed.data.featured,
        published: parsed.data.published,
        publishedAt: parsed.data.published
          ? existing.publishedAt || new Date()
          : null,
      },
    });

    revalidatePath("/");
    revalidatePath("/insights");
    revalidatePath(`/insights/${existing.slug}`);
    revalidatePath(`/insights/${updated.slug}`);

    return NextResponse.json({ post: updated });
  } catch (err) {
    console.error("Update post error:", err);
    return NextResponse.json({ error: "Slug may already be in use." }, { status: 409 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  const { id } = await params;
  try {
    const deleted = await prisma.post.delete({ where: { id } });
    revalidatePath("/");
    revalidatePath("/insights");
    revalidatePath(`/insights/${deleted.slug}`);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Article not found." }, { status: 404 });
  }
}
