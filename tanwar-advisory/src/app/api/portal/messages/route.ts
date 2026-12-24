import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isStaffRole, requireApiSession } from "@/lib/auth";

const msgSchema = z.object({
  engagementId: z.string().min(1),
  body: z.string().trim().min(2, "Enter a message.").max(2000),
});

export async function POST(req: NextRequest) {
  const auth = await requireApiSession(["CLIENT", "PARTNER", "ADMIN"]);
  if (auth.error) return auth.error;

  const raw = await req.json();
  const parsed = msgSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid message." },
      { status: 400 }
    );
  }

  const engagement = await prisma.clientEngagement.findUnique({
    where: { id: parsed.data.engagementId },
  });
  if (!engagement) {
    return NextResponse.json({ error: "Engagement not found." }, { status: 404 });
  }

  // Enforce ownership for CLIENT accounts
  if (!isStaffRole(auth.session.role) && engagement.userId !== auth.session.sub) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const created = await prisma.portalMessage.create({
    data: {
      engagementId: engagement.id,
      senderRole: isStaffRole(auth.session.role) ? "PARTNER" : "CLIENT",
      senderName: auth.session.name,
      body: parsed.data.body,
    },
  });

  return NextResponse.json({ message: created }, { status: 201 });
}
