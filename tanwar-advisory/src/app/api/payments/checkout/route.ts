import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const checkoutSchema = z.object({
  invoiceNumber: z.string().trim().min(4),
  payerEmail: z.string().trim().email().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid invoice reference." }, { status: 400 });
    }

    const invoice = await prisma.invoice.findUnique({
      where: { invoiceNumber: parsed.data.invoiceNumber },
    });
    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }
    if (invoice.status === "PAID") {
      return NextResponse.json({ invoice, message: "Invoice is already settled." });
    }

    // If live Stripe key is present, return a Stripe Checkout Session URL
    if (process.env.STRIPE_SECRET_KEY) {
      const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
      const form = new URLSearchParams({
        mode: "payment",
        "success_url": `${origin}/pay?settled=${encodeURIComponent(invoice.invoiceNumber)}`,
        "cancel_url": `${origin}/pay?invoice=${encodeURIComponent(invoice.invoiceNumber)}`,
        "customer_email": parsed.data.payerEmail || invoice.clientEmail,
        "line_items[0][price_data][currency]": "inr",
        "line_items[0][price_data][unit_amount]": String(invoice.amountInr * 100),
        "line_items[0][price_data][product_data][name]": `${invoice.invoiceNumber} — ${invoice.title}`,
        "line_items[0][quantity]": "1",
      });

      const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      });

      if (stripeRes.ok) {
        const session = await stripeRes.json();
        return NextResponse.json({ checkoutUrl: session.url, provider: "stripe" });
      }
    }

    // Local test payment mode when Stripe key isn't set
    const paymentRef = `TXN_TNC_${Math.floor(100000 + Math.random() * 900000)}`;
    const updated = await prisma.invoice.update({
      where: { id: invoice.id },
      data: {
        status: "PAID",
        provider: "test",
        paymentRef,
        paidAt: new Date(),
      },
    });

    await Promise.all([
      prisma.emailLog.create({
        data: {
          recipient: updated.clientEmail,
          subject: `Receipt — ${updated.invoiceNumber} (${updated.company})`,
          bodyPreview: `Payment of INR ${updated.amountInr.toLocaleString("en-IN")} received under reference ${paymentRef}.`,
          htmlBody: `<p>Receipt for <strong>${updated.invoiceNumber}</strong>: INR ${updated.amountInr.toLocaleString("en-IN")} settled (${paymentRef}).</p>`,
          type: "PAYMENT_RECEIPT",
          status: "CAPTURED",
        },
      }),
      prisma.analyticsEvent.create({
        data: {
          eventType: "PAYMENT_COMPLETED",
          path: "/pay",
          label: updated.invoiceNumber,
        },
      }),
    ]);

    return NextResponse.json({
      invoice: updated,
      provider: "test",
      paymentRef,
    });
  } catch (err) {
    console.error("Payment checkout error:", err);
    return NextResponse.json({ error: "Payment processing failed." }, { status: 500 });
  }
}
