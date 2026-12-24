import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession, requireApiSession } from "@/lib/auth";
import { postSchema } from "@/lib/validation";
import { estimateReadingMinutes, slugify } from "@/lib/utils";

export async function GET() {
  const session = await getSession();
  const posts = await prisma.post.findMany({
    where: session ? undefined : { published: true },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ posts });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = postSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid article fields." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(parsed.data.slug || parsed.data.title);
    const existing = await prisma.post.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const totalPosts = await prisma.post.count();
    const issueNumber =
      parsed.data.issueNumber?.trim() ||
      `NO. ${String(totalPosts + 6).padStart(2, "0")}`;

    const post = await prisma.post.create({
      data: {
        slug,
        issueNumber,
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
        publishedAt: parsed.data.published ? new Date() : null,
      },
    });

    revalidatePath("/");
    revalidatePath("/insights");
    revalidatePath(`/insights/${post.slug}`);

    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    console.error("Create post failed:", err);
    return NextResponse.json({ error: "Could not create article." }, { status: 500 });
  }
}
