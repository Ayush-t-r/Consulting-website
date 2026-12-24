import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildConsultationIcs } from "@/lib/calendar";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ref = req.nextUrl.searchParams.get("ref");

  const consultation = await prisma.consultation.findFirst({
    where: ref ? { id, referenceCode: ref } : { id },
    include: { service: { select: { title: true } } },
  });

  if (!consultation) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const ics = buildConsultationIcs({
    referenceCode: consultation.referenceCode,
    title: `Tanwar & Co. Briefing — ${consultation.service?.title || "Advisory"}`,
    description: `Introductory scoping review for ${consultation.company} (${consultation.referenceCode}). Contact: ${consultation.fullName}.`,
    dateStr: consultation.preferredDate,
    slot: consultation.preferredSlot,
  });

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${consultation.referenceCode}.ics"`,
    },
  });
}
