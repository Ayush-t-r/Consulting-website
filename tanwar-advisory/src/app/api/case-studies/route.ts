import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession, requireApiSession } from "@/lib/auth";
import { caseStudySchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";

export async function GET() {
  const session = await getSession();
  const caseStudies = await prisma.caseStudy.findMany({
    where: session ? undefined : { published: true },
    orderBy: { sortOrder: "asc" },
    include: { service: { select: { id: true, title: true, slug: true } } },
  });
  return NextResponse.json({ caseStudies });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = caseStudySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid case study fields." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(parsed.data.slug || parsed.data.title);
    const exists = await prisma.caseStudy.findUnique({ where: { slug: baseSlug } });
    const slug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const cs = await prisma.caseStudy.create({
      data: {
        slug,
        code: parsed.data.code,
        title: parsed.data.title,
        clientDescriptor: parsed.data.clientDescriptor,
        sector: parsed.data.sector,
        location: parsed.data.location,
        year: parsed.data.year,
        duration: parsed.data.duration,
        summary: parsed.data.summary,
        situation: parsed.data.situation,
        diagnosis: parsed.data.diagnosis,
        intervention: parsed.data.intervention,
        outcome: parsed.data.outcome,
        metrics: JSON.stringify(parsed.data.metrics),
        imageUrl: parsed.data.imageUrl,
        imageAlt: parsed.data.imageAlt,
        serviceId: parsed.data.serviceId || null,
        featured: parsed.data.featured,
        published: parsed.data.published,
        sortOrder: parsed.data.sortOrder,
      },
    });

    revalidatePath("/");
    revalidatePath("/case-studies");
    revalidatePath(`/case-studies/${cs.slug}`);

    return NextResponse.json({ caseStudy: cs }, { status: 201 });
  } catch (err) {
    console.error("Create case study failed:", err);
    return NextResponse.json({ error: "Could not create case study." }, { status: 500 });
  }
}
