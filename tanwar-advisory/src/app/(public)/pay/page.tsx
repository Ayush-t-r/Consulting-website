import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SectionIndex } from "@/components/ui/editorial";
import { PayClient } from "@/components/pay-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Invoice & Retainer Desk",
  description:
    "Settle fixed-scope diagnostic deposits and milestone invoices online.",
};

export default async function PayPage() {
  const invoices = await prisma.invoice.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      invoiceNumber: true,
      clientName: true,
      clientEmail: true,
      company: true,
      title: true,
      description: true,
      amountInr: true,
      dueDate: true,
      status: true,
      paymentRef: true,
      provider: true,
    },
  });

  return (
    <div className="mx-auto max-w-[1100px] px-5 pt-16 pb-28 sm:px-8 lg:px-10 lg:pt-24 lg:pb-32">
      <div className="mb-10 border-b border-rule pb-8">
        <SectionIndex index="BILLING" label="Payment Desk" />
        <h1 className="mt-4 font-serif text-[2.4rem] font-normal leading-tight text-ink sm:text-[3.2rem]">
          Invoices &amp; Milestone Settlements
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
          Settle fixed-scope diagnostic deposits and project milestones securely.
          Live card and UPI checkout activates automatically when{" "}
          <code className="bg-paper-warm px-1">STRIPE_SECRET_KEY</code> is set.
        </p>
      </div>

      <PayClient invoices={invoices} stripeLive={Boolean(process.env.STRIPE_SECRET_KEY)} />
    </div>
  );
}
