import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import { formatBookingDate } from "@/lib/utils";

function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  );
}

export function getEmailProviderStatus() {
  return {
    configured: isSmtpConfigured(),
    mode: isSmtpConfigured() ? "SMTP Live Transport" : "Local Dev Inbox (DB Capture)",
    from: process.env.SMTP_FROM || "Tanwar & Co. Advisory <advisory@tanwaradvisory.in>",
    alertEmail: process.env.PARTNER_ALERT_EMAIL || process.env.ADMIN_EMAIL || "ayush@tanwaradvisory.in",
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function deliverOrLogEmail(input: {
  recipient: string;
  subject: string;
  bodyPreview: string;
  htmlBody: string;
  type: "CLIENT_CONFIRMATION" | "PARTNER_ALERT" | "STATUS_UPDATE";
  consultationId?: string;
}) {
  let status: "SENT" | "CAPTURED" | "FAILED" = "CAPTURED";

  if (isSmtpConfigured()) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || "Tanwar & Co. Advisory <advisory@tanwaradvisory.in>",
        to: input.recipient,
        subject: input.subject,
        text: input.bodyPreview,
        html: input.htmlBody,
      });
      status = "SENT";
    } catch (err) {
      console.error("SMTP send failed, logging email record:", err);
      status = "FAILED";
    }
  }

  return prisma.emailLog.create({
    data: {
      recipient: input.recipient,
      subject: input.subject,
      bodyPreview: input.bodyPreview,
      htmlBody: input.htmlBody,
      type: input.type,
      status,
      consultationId: input.consultationId,
    },
  });
}

export async function sendConsultationNotifications(params: {
  consultationId: string;
  referenceCode: string;
  fullName: string;
  email: string;
  company: string;
  role: string;
  serviceName: string;
  preferredDate: string;
  preferredSlot: string;
  challenge: string;
}) {
  const readableDate = formatBookingDate(params.preferredDate);
  const firstName = params.fullName.split(" ")[0] || params.fullName;

  const clientSubject = `Briefing confirmed — Tanwar & Co. [${params.referenceCode}]`;
  const clientPreview = `Dear ${firstName}, your introductory briefing on ${params.serviceName} is logged for ${readableDate} at ${params.preferredSlot}.`;
  const clientHtml = `
    <div style="background:#F7F5F0;padding:32px 20px;font-family:Georgia,'Times New Roman',serif;color:#161614;">
      <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #D9D4C9;padding:32px;">
        <p style="font-family:ui-monospace,monospace;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#5C5A52;margin:0 0 18px;">
          Tanwar &amp; Co. &mdash; Independent Advisory
        </p>
        <h1 style="font-size:24px;font-weight:400;line-height:1.25;margin:0 0 16px;">
          Your briefing request is logged.
        </h1>
        <p style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:14px;line-height:1.65;color:#2C2B27;margin:0 0 20px;">
          Dear ${escapeHtml(firstName)}, thank you for reaching out regarding <strong>${escapeHtml(params.serviceName)}</strong>. A partner will review your notes and issue a calendar invitation within one business day.
        </p>
        <table style="width:100%;border-top:1px solid #D9D4C9;border-bottom:1px solid #D9D4C9;margin:20px 0;font-family:ui-monospace,monospace;font-size:12px;">
          <tr><td style="padding:10px 0;color:#5C5A52;">Reference</td><td style="padding:10px 0;text-align:right;color:#161614;">${escapeHtml(params.referenceCode)}</td></tr>
          <tr><td style="padding:10px 0;color:#5C5A52;border-top:1px solid #EFECE5;">Requested Window</td><td style="padding:10px 0;text-align:right;color:#161614;border-top:1px solid #EFECE5;">${escapeHtml(readableDate)} &middot; ${escapeHtml(params.preferredSlot)}</td></tr>
          <tr><td style="padding:10px 0;color:#5C5A52;border-top:1px solid #EFECE5;">Organization</td><td style="padding:10px 0;text-align:right;color:#161614;border-top:1px solid #EFECE5;">${escapeHtml(params.company)}</td></tr>
        </table>
        <p style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:12px;line-height:1.6;color:#5C5A52;margin:20px 0 0;">
          All materials shared ahead of the briefing are treated as strictly confidential.
        </p>
      </div>
    </div>`;

  const partnerEmail =
    process.env.PARTNER_ALERT_EMAIL || process.env.ADMIN_EMAIL || "ayush@tanwaradvisory.in";
  const partnerSubject = `New Inquiry [${params.referenceCode}] — ${params.company} (${params.serviceName})`;
  const partnerPreview = `${params.fullName} (${params.role}, ${params.company}) requested ${readableDate} at ${params.preferredSlot}.`;
  const partnerHtml = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#161614;max-width:560px;padding:24px;border:1px solid #D9D4C9;background:#FFFFFF;">
      <p style="font-family:ui-monospace,monospace;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#8C3B2B;margin:0 0 10px;">
        Partner Desk Alert &middot; ${escapeHtml(params.referenceCode)}
      </p>
      <h2 style="font-family:Georgia,serif;font-weight:400;margin:0 0 14px;">${escapeHtml(params.company)}</h2>
      <p style="font-size:14px;line-height:1.6;margin:0 0 12px;">
        <strong>Contact:</strong> ${escapeHtml(params.fullName)}, ${escapeHtml(params.role)}<br/>
        <strong>Email:</strong> ${escapeHtml(params.email)}<br/>
        <strong>Practice:</strong> ${escapeHtml(params.serviceName)}<br/>
        <strong>Slot:</strong> ${escapeHtml(readableDate)} at ${escapeHtml(params.preferredSlot)}
      </p>
      <div style="background:#F7F5F0;padding:14px;border-left:2px solid #1E3A2F;font-size:13px;line-height:1.55;">
        ${escapeHtml(params.challenge)}
      </div>
    </div>`;

  await Promise.all([
    deliverOrLogEmail({
      recipient: params.email,
      subject: clientSubject,
      bodyPreview: clientPreview,
      htmlBody: clientHtml,
      type: "CLIENT_CONFIRMATION",
      consultationId: params.consultationId,
    }),
    deliverOrLogEmail({
      recipient: partnerEmail,
      subject: partnerSubject,
      bodyPreview: partnerPreview,
      htmlBody: partnerHtml,
      type: "PARTNER_ALERT",
      consultationId: params.consultationId,
    }),
  ]);
}
