import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const subSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  name: z.string().trim().max(100).optional(),
  sector: z.string().trim().max(80).optional(),
});

export async function POST(req: NextRequest) {
  if (!checkRateLimit(`nl:${getClientIp(req)}`, 12, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please wait a minute." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = subSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
    if (existing) {
      if (existing.status === "UNSUBSCRIBED") {
        await prisma.newsletterSubscriber.update({
          where: { email },
          data: { status: "ACTIVE", name: parsed.data.name || existing.name },
        });
        return NextResponse.json({ message: "Welcome back — subscription reactivated." });
      }
      return NextResponse.json({ message: "You are already subscribed to our monthly notes." });
    }

    await prisma.newsletterSubscriber.create({
      data: {
        email,
        name: parsed.data.name || null,
        sector: parsed.data.sector || null,
        unsubscribeToken: crypto.randomBytes(16).toString("hex"),
      },
    });

    await prisma.analyticsEvent.create({
      data: { eventType: "NEWSLETTER_SUB", path: "/newsletter", label: email },
    });

    return NextResponse.json(
      { message: "Subscribed. Expect one concise note each month." },
      { status: 201 }
    );
  } catch (err) {
    console.error("Newsletter subscribe error:", err);
    return NextResponse.json({ error: "Subscription failed." }, { status: 500 });
  }
}
