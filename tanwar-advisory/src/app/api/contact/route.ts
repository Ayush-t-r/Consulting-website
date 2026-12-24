import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(120),
  email: z.string().trim().email("Enter a valid email address.").max(160),
  company: z.string().trim().max(140).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Enter a subject.").max(160),
  message: z.string().trim().min(15, "Please share a short message (15+ characters).").max(3000),
});

export async function POST(req: NextRequest) {
  if (!checkRateLimit(`contact:${getClientIp(req)}`, 8, 60_000)) {
    return NextResponse.json({ error: "Too many submissions. Please try again shortly." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact fields." },
        { status: 400 }
      );
    }

    const msg = await prisma.contactMessage.create({
      data: {
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        company: parsed.data.company || null,
        phone: parsed.data.phone || null,
        subject: parsed.data.subject,
        message: parsed.data.message,
      },
    });

    await prisma.emailLog.create({
      data: {
        recipient: process.env.PARTNER_ALERT_EMAIL || "ayush@tanwaradvisory.in",
        subject: `Contact Form — ${parsed.data.subject} (${parsed.data.fullName})`,
        bodyPreview: parsed.data.message.slice(0, 200),
        htmlBody: `<p><strong>${parsed.data.fullName}</strong> (${parsed.data.email}): ${parsed.data.message}</p>`,
        type: "PARTNER_ALERT",
        status: "CAPTURED",
      },
    });

    await prisma.analyticsEvent.create({
      data: { eventType: "LEAD_CREATED", path: "/contact", label: "CONTACT" },
    });

    return NextResponse.json({ id: msg.id, ok: true }, { status: 201 });
  } catch (err) {
    console.error("Contact form error:", err);
    return NextResponse.json({ error: "Could not send message." }, { status: 500 });
  }
}
