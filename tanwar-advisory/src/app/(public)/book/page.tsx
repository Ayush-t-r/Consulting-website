import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SectionIndex } from "@/components/ui/editorial";
import { BookingFormClient } from "@/components/booking-form-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Request a Briefing",
  description:
    "Schedule an introductory 30-minute consultation with Tanwar & Co. Live slot availability, confidential dossier logging, and instant confirmation.",
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  const services = await prisma.service.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      title: true,
      indexCode: true,
      feeRange: true,
      typicalWeeks: true,
    },
  });

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
      <div className="mb-12 border-b border-rule pb-10">
        <SectionIndex index="05" label="Introductory Consultation" />
        <h1 className="mt-4 max-w-3xl font-serif text-[2.5rem] font-normal leading-[1.08] tracking-[-0.025em] text-ink sm:text-[3.4rem]">
          Request a partner briefing
        </h1>
        <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-ink-soft">
          Reserve a thirty-minute window directly with our practice lead. Slots
          already held on your chosen date are blocked on the calendar.
        </p>
      </div>

      <BookingFormClient
        services={services}
        initialServiceSlug={service}
      />
    </div>
  );
}
