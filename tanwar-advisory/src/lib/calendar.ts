function parseSlotToUtcParts(dateStr: string, slot: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const timeMatch = slot.match(/(\d{1,2}):(\d{2})/);
  const hh = timeMatch ? Number(timeMatch[1]) : 11;
  const mm = timeMatch ? Number(timeMatch[2]) : 0;

  // Convert IST (UTC+5:30) to UTC Date object
  const istMillis = Date.UTC(y, m - 1, d, hh, mm, 0);
  const utcStart = new Date(istMillis - (5 * 60 + 30) * 60 * 1000);
  const utcEnd = new Date(utcStart.getTime() + 30 * 60 * 1000);
  return { utcStart, utcEnd };
}

function toIcsTimestamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcsText(val: string): string {
  return val
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

export function buildConsultationIcs(params: {
  referenceCode: string;
  title: string;
  description: string;
  dateStr: string;
  slot: string;
  location?: string;
}): string {
  const { utcStart, utcEnd } = parseSlotToUtcParts(params.dateStr, params.slot);
  const now = toIcsTimestamp(new Date());
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Tanwar & Co. Advisory//Booking Desk//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${params.referenceCode}@tanwaradvisory.in`,
    `DTSTAMP:${now}`,
    `DTSTART:${toIcsTimestamp(utcStart)}`,
    `DTEND:${toIcsTimestamp(utcEnd)}`,
    `SUMMARY:${escapeIcsText(params.title)}`,
    `DESCRIPTION:${escapeIcsText(params.description)}`,
    `LOCATION:${escapeIcsText(params.location || "Video Briefing / New Delhi NCR Desk")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
