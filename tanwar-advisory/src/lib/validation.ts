import { z } from "zod";
import { BOOKING_SLOTS, CONSULTATION_STATUSES } from "@/lib/utils";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const consultationSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(120),
  email: z.string().trim().email("Enter a valid work email address.").max(160),
  company: z.string().trim().min(2, "Enter your organization name.").max(160),
  role: z.string().trim().min(2, "Enter your role or title.").max(120),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  companySize: z.string().trim().min(1, "Select team size.").max(60),
  serviceId: z.string().trim().min(1, "Select a practice area."),
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date (YYYY-MM-DD)."),
  preferredSlot: z.enum(BOOKING_SLOTS),
  challenge: z
    .string()
    .trim()
    .min(20, "Share a brief note on the issue (at least 20 characters).")
    .max(3000),
});

export const consultationUpdateSchema = z.object({
  status: z.enum(CONSULTATION_STATUSES).optional(),
  notes: z.string().max(4000).optional().nullable(),
});

export const postSchema = z.object({
  title: z.string().trim().min(4).max(200),
  slug: z.string().trim().min(2).max(160).optional(),
  issueNumber: z.string().trim().min(1).max(24).optional(),
  excerpt: z.string().trim().min(10).max(500),
  body: z.string().trim().min(20),
  authorName: z.string().trim().min(2).max(100).default("Ayush Tanwar"),
  authorRole: z.string().trim().min(2).max(100).default("Principal"),
  category: z.string().trim().min(2).max(60),
  tags: z.array(z.string().trim().min(1).max(40)).max(8).default([]),
  seoTitle: z.string().trim().max(160).optional().nullable(),
  seoDescription: z.string().trim().max(320).optional().nullable(),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
});

export const caseStudySchema = z.object({
  title: z.string().trim().min(6).max(220),
  slug: z.string().trim().min(2).max(160).optional(),
  code: z.string().trim().min(2).max(24),
  clientDescriptor: z.string().trim().min(4).max(180),
  sector: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  year: z.string().trim().min(4).max(8),
  duration: z.string().trim().min(2).max(40),
  summary: z.string().trim().min(10).max(600),
  situation: z.string().trim().min(10),
  diagnosis: z.string().trim().min(10),
  intervention: z.string().trim().min(10),
  outcome: z.string().trim().min(10),
  metrics: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        value: z.string().trim().min(1).max(40),
        note: z.string().trim().max(120).default(""),
      })
    )
    .min(1)
    .max(5),
  imageUrl: z.string().trim().min(1).default("/images/case-desk.jpg"),
  imageAlt: z.string().trim().min(2).default("Editorial photograph from advisory engagement"),
  serviceId: z.string().trim().optional().nullable(),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(10),
});

export const serviceUpdateSchema = z.object({
  title: z.string().trim().min(3).max(140),
  shortTitle: z.string().trim().min(2).max(60),
  summary: z.string().trim().min(10).max(500),
  description: z.string().trim().min(20),
  deliverables: z.array(z.string().trim().min(2).max(160)).min(1).max(8),
  typicalWeeks: z.string().trim().min(2).max(60),
  idealFor: z.string().trim().min(10).max(400),
  feeRange: z.string().trim().min(2).max(80),
  published: z.boolean().default(true),
});
