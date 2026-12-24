import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const eventSchema = z.object({
  eventType: z.enum([
    "PAGE_VIEW",
    "LEAD_CREATED",
    "RESOURCE_DOWNLOAD",
    "NEWSLETTER_SUB",
    "PAYMENT_COMPLETED",
  ]),
  path: z.string().max(240),
  label: z.string().max(160).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    await prisma.analyticsEvent.create({
      data: {
        eventType: parsed.data.eventType,
        path: parsed.data.path,
        label: parsed.data.label || null,
      },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
