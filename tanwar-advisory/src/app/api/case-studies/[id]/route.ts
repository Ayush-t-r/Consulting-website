import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/auth";
import { caseStudySchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  const { id } = await params;
  const existing = await prisma.caseStudy.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Case study not found." }, { status: 404 });
  }

  const body = await req.json();
  const parsed = caseStudySchema.safeParse({
    ...existing,
    ...body,
    metrics: Array.isArray(body.metrics)
      ? body.metrics
      : JSON.parse(existing.metrics || "[]"),
    serviceId: body.serviceId !== undefined ? body.serviceId : existing.serviceId,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid case study payload." },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.caseStudy.update({
      where: { id },
      data: {
        slug: parsed.data.slug ? slugify(parsed.data.slug) : existing.slug,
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
    revalidatePath(`/case-studies/${existing.slug}`);
    revalidatePath(`/case-studies/${updated.slug}`);

    return NextResponse.json({ caseStudy: updated });
  } catch {
    return NextResponse.json({ error: "Could not update case study." }, { status: 409 });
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
    const deleted = await prisma.caseStudy.delete({ where: { id } });
    revalidatePath("/");
    revalidatePath("/case-studies");
    revalidatePath(`/case-studies/${deleted.slug}`);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Case study not found." }, { status: 404 });
  }
}
