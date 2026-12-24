import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/auth";

const configSchema = z.object({
  providerName: z.string().trim().min(2).max(100),
  webhookUrl: z.string().trim().max(500).optional().or(z.literal("")),
  autoSync: z.boolean().default(false),
});

export async function GET() {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  const config = await prisma.crmConfig.findUnique({ where: { key: "default" } });
  return NextResponse.json({ config });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  const body = await req.json();

  // Action: save CRM webhook config OR trigger lead sync
  if (body.action === "save") {
    const parsed = configSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid CRM configuration." }, { status: 400 });
    }
    const saved = await prisma.crmConfig.upsert({
      where: { key: "default" },
      update: {
        providerName: parsed.data.providerName,
        webhookUrl: parsed.data.webhookUrl || "",
        autoSync: parsed.data.autoSync,
      },
      create: {
        key: "default",
        providerName: parsed.data.providerName,
        webhookUrl: parsed.data.webhookUrl || "",
        autoSync: parsed.data.autoSync,
      },
    });
    return NextResponse.json({ config: saved });
  }

  // Trigger sync for one lead or all unsynced leads
  const leadId = typeof body.leadId === "string" ? body.leadId : null;
  const config = await prisma.crmConfig.findUnique({ where: { key: "default" } });
  const targets = await prisma.consultation.findMany({
    where: leadId ? { id: leadId } : { crmSyncStatus: { not: "SYNCED" } },
    include: { service: { select: { title: true } } },
    take: 25,
  });

  let syncedCount = 0;
  for (const lead of targets) {
    const payload = {
      source: "tanwar-advisory",
      referenceCode: lead.referenceCode,
      company: lead.company,
      contact: lead.fullName,
      email: lead.email,
      role: lead.role,
      practice: lead.service?.title || "General",
      status: lead.status,
      slot: `${lead.preferredDate} ${lead.preferredSlot}`,
    };

    let status: "SYNCED" | "FAILED" = "SYNCED";
    if (config?.webhookUrl && config.webhookUrl.startsWith("http")) {
      try {
        const res = await fetch(config.webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) status = "FAILED";
      } catch {
        status = "FAILED";
      }
    }

    await prisma.consultation.update({
      where: { id: lead.id },
      data: { crmSyncStatus: status, crmSyncedAt: new Date() },
    });
    if (status === "SYNCED") syncedCount += 1;
  }

  await prisma.crmConfig.upsert({
    where: { key: "default" },
    update: { lastSyncAt: new Date() },
    create: { key: "default", lastSyncAt: new Date() },
  });

  return NextResponse.json({
    ok: true,
    syncedCount,
    mode: config?.webhookUrl ? "webhook" : "local-audit-mark",
  });
}
