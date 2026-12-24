import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/auth";

const invoiceSchema = z.object({
  clientName: z.string().trim().min(2),
  clientEmail: z.string().trim().email(),
  company: z.string().trim().min(2),
  title: z.string().trim().min(3),
  description: z.string().trim().min(4),
  amountInr: z.number().int().min(1000).max(50000000),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function GET() {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;
  const invoices = await prisma.invoice.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ invoices });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = invoiceSchema.safeParse({
    ...body,
    amountInr: Number(body.amountInr),
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid invoice payload." },
      { status: 400 }
    );
  }

  const count = await prisma.invoice.count();
  const invoiceNumber = `INV-${new Date().getFullYear()}-${String(1041 + count)}`;

  const linkedUser = await prisma.user.findUnique({
    where: { email: parsed.data.clientEmail.toLowerCase() },
    select: { id: true },
  });

  const created = await prisma.invoice.create({
    data: {
      invoiceNumber,
      userId: linkedUser?.id || null,
      clientName: parsed.data.clientName,
      clientEmail: parsed.data.clientEmail.toLowerCase(),
      company: parsed.data.company,
      title: parsed.data.title,
      description: parsed.data.description,
      amountInr: parsed.data.amountInr,
      dueDate: parsed.data.dueDate,
      status: "PENDING",
    },
  });

  return NextResponse.json({ invoice: created }, { status: 201 });
}
