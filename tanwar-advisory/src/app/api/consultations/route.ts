import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { consultationSchema } from "@/lib/validation";
import { getSession, isStaffRole } from "@/lib/auth";
import { generateReferenceCode } from "@/lib/utils";
import { sendConsultationNotifications } from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const dateParam = req.nextUrl.searchParams.get("date");

  if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
    const existing = await prisma.consultation.findMany({
      where: {
        preferredDate: dateParam,
        status: { not: "ARCHIVED" },
      },
      select: { preferredSlot: true },
    });
    return NextResponse.json({
      date: dateParam,
      bookedSlots: existing.map((e) => e.preferredSlot),
    });
  }

  const session = await getSession();
  if (!session || !isStaffRole(session.role)) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const consultations = await prisma.consultation.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      service: { select: { id: true, title: true, slug: true } },
      emailLogs: { orderBy: { createdAt: "desc" } },
    },
  });
  return NextResponse.json({ consultations });
}

export async function POST(req: NextRequest) {
  if (!checkRateLimit(`book:${getClientIp(req)}`, 10, 60_000)) {
    return NextResponse.json(
      { error: "Too many booking requests. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = consultationSchema.safeParse(body);

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking request.", fieldErrors },
        { status: 400 }
      );
    }

    const service = await prisma.service.findUnique({
      where: { id: parsed.data.serviceId },
    });
    if (!service) {
      return NextResponse.json(
        { error: "Selected practice area was not found." },
        { status: 400 }
      );
    }

    const conflict = await prisma.consultation.findFirst({
      where: {
        preferredDate: parsed.data.preferredDate,
        preferredSlot: parsed.data.preferredSlot,
        status: { not: "ARCHIVED" },
      },
      select: { id: true },
    });
    if (conflict) {
      return NextResponse.json(
        {
          error: "That time slot was just reserved. Please pick another slot on the calendar.",
          fieldErrors: { preferredSlot: "Slot unavailable" },
        },
        { status: 409 }
      );
    }

    const referenceCode = generateReferenceCode();
    const created = await prisma.consultation.create({
      data: {
        referenceCode,
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        company: parsed.data.company,
        role: parsed.data.role,
        phone: parsed.data.phone || null,
        companySize: parsed.data.companySize,
        preferredDate: parsed.data.preferredDate,
        preferredSlot: parsed.data.preferredSlot,
        challenge: parsed.data.challenge,
        serviceId: service.id,
        source: "BOOKING",
        status: "NEW",
      },
    });

    await Promise.all([
      sendConsultationNotifications({
        consultationId: created.id,
        referenceCode: created.referenceCode,
        fullName: created.fullName,
        email: created.email,
        company: created.company,
        role: created.role,
        serviceName: service.title,
        preferredDate: created.preferredDate,
        preferredSlot: created.preferredSlot,
        challenge: created.challenge,
      }),
      prisma.analyticsEvent.create({
        data: {
          eventType: "LEAD_CREATED",
          path: "/book",
          label: "BOOKING",
        },
      }),
    ]);

    return NextResponse.json(
      {
        id: created.id,
        referenceCode: created.referenceCode,
        preferredDate: created.preferredDate,
        preferredSlot: created.preferredSlot,
        serviceName: service.title,
        email: created.email,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Consultation booking error:", err);
    return NextResponse.json(
      { error: "Unable to log your request right now." },
      { status: 500 }
    );
  }
}
