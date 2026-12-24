import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const resource = await prisma.resource.findUnique({ where: { slug } });
  if (!resource || !resource.published) {
    return NextResponse.json({ error: "Report not found." }, { status: 404 });
  }

  await Promise.all([
    prisma.resource.update({
      where: { id: resource.id },
      data: { downloadCount: { increment: 1 } },
    }),
    prisma.analyticsEvent.create({
      data: {
        eventType: "RESOURCE_DOWNLOAD",
        path: `/resources/${slug}`,
        label: slug,
      },
    }),
  ]);

  return new NextResponse(resource.contentMarkdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${resource.fileName}"`,
    },
  });
}
