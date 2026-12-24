import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/auth";
import { escapeCsvCell } from "@/lib/utils";

export async function GET() {
  const auth = await requireApiSession();
  if (auth.error) return auth.error;

  const rows = await prisma.consultation.findMany({
    orderBy: { createdAt: "desc" },
    include: { service: { select: { title: true } } },
  });

  const headers = [
    "Reference",
    "Status",
    "Full Name",
    "Email",
    "Company",
    "Role",
    "Phone",
    "Team Size",
    "Practice Area",
    "Preferred Date",
    "Slot",
    "Challenge",
    "Partner Notes",
    "Created At",
  ];

  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((r) =>
      [
        r.referenceCode,
        r.status,
        r.fullName,
        r.email,
        r.company,
        r.role,
        r.phone || "",
        r.companySize,
        r.service?.title || "",
        r.preferredDate,
        r.preferredSlot,
        r.challenge,
        r.notes || "",
        r.createdAt.toISOString(),
      ]
        .map(escapeCsvCell)
        .join(",")
    ),
  ];

  return new NextResponse(lines.join("\r\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="tanwar-advisory-leads.csv"',
    },
  });
}
