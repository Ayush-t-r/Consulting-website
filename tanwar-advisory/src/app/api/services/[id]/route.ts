import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/auth";
import { serviceUpdateSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  const { id } = await params;
  const existing = await prisma.service.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Practice area not found." }, { status: 404 });
  }

  const body = await req.json();
  const parsed = serviceUpdateSchema.safeParse({
    title: body.title ?? existing.title,
    shortTitle: body.shortTitle ?? existing.shortTitle,
    summary: body.summary ?? existing.summary,
    description: body.description ?? existing.description,
    deliverables: Array.isArray(body.deliverables)
      ? body.deliverables
      : JSON.parse(existing.deliverables || "[]"),
    typicalWeeks: body.typicalWeeks ?? existing.typicalWeeks,
    idealFor: body.idealFor ?? existing.idealFor,
    feeRange: body.feeRange ?? existing.feeRange,
    published: typeof body.published === "boolean" ? body.published : existing.published,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid practice fields." },
      { status: 400 }
    );
  }

  const updated = await prisma.service.update({
    where: { id },
    data: {
      title: parsed.data.title,
      shortTitle: parsed.data.shortTitle,
      summary: parsed.data.summary,
      description: parsed.data.description,
      deliverables: JSON.stringify(parsed.data.deliverables),
      typicalWeeks: parsed.data.typicalWeeks,
      idealFor: parsed.data.idealFor,
      feeRange: parsed.data.feeRange,
      published: parsed.data.published,
    },
  });

  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath(`/services/${updated.slug}`);

  return NextResponse.json({ service: updated });
}
