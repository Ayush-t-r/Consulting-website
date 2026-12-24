import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const privacySchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  requestType: z.enum(["ACCESS", "EXPORT", "DELETE"]),
  details: z.string().trim().max(1000).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = privacySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid request." },
        { status: 400 }
      );
    }

    const saved = await prisma.privacyRequest.create({
      data: {
        email: parsed.data.email.toLowerCase(),
        requestType: parsed.data.requestType,
        details: parsed.data.details || null,
      },
    });

    return NextResponse.json({ id: saved.id, ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not record privacy request." }, { status: 500 });
  }
}
