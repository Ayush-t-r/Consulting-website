import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

async function main() {
  // Ensure client demo account exists (RBAC: CLIENT)
  const clientEmail = "client@vermapack.example.in";
  const clientPassword = process.env.DEMO_CLIENT_PASSWORD || "ClientDemo2026!";
  const clientHash = await bcrypt.hash(clientPassword, 12);

  const clientUser = await prisma.user.upsert({
    where: { email: clientEmail },
    update: {},
    create: {
      email: clientEmail,
      name: "Vikramaditya Joshi",
      role: "CLIENT",
      title: "Managing Director",
      companyName: "Verma Packaging Systems",
      passwordHash: clientHash,
    },
  });

  // Fetch existing services for relations
  const services = await prisma.service.findMany();
  const svcBySlug = Object.fromEntries(services.map((s) => [s.slug, s.id]));

  // 1. Industries
  const industries = [
    {
      slug: "manufacturing-industrial",
      code: "IND—01",
      title: "Manufacturing & Industrial",
      summary:
        "Working-capital release, raw-material reorder discipline, and dispatch throughput for multi-plant suppliers.",
      overview:
        "Mid-market manufacturers rarely stall from lack of plant capacity. Cash ties up inside undifferentiated safety-stock buffers, overdue Tier-1 inspection disputes, and erratic changeover scheduling. We work directly with plant heads and controllers to restore stock turns and shorten cash conversion.",
      challenges: JSON.stringify([
        "DSO stretching past 60 days from unlogged quality or quantity disputes",
        "Flat safety-stock policies holding excess bar stock and slow-moving cartons",
        "Hidden changeover losses driven by unpriced short-notice customer orders",
        "Manual Excel stitching delaying monthly plant contribution P&Ls",
      ]),
      solutions: JSON.stringify([
        "Invoice-level collections triage & Tuesday dispute-clearing cadence",
        "ABC/XYZ demand-variability inventory bands and reorder rules",
        "Minimum-order-quantity pricing floors for low-volume SKUs",
        "Automated weekly plant exceptions scorecard",
      ]),
      benchmarks: JSON.stringify([
        { label: "Typical DSO Drop", value: "18–28 days" },
        { label: "Slow-Stock Reduction", value: "22–30%" },
        { label: "Typical Mandate", value: "8–12 wks" },
      ]),
      imageUrl: "/images/case-manufacturing.jpg",
      sortOrder: 1,
    },
    {
      slug: "consumer-retail-d2c",
      code: "IND—02",
      title: "Consumer Retail & D2C",
      summary:
        "Four-wall store contribution ledgers, markdown discipline, and regional cross-dock replenishment.",
      overview:
        "Rapid store openings hide diverging economics between flagship mall leases and resilient neighborhood formats. We rebuild store-by-store P&Ls separating controllable execution from freight and lease drag, allowing founders to deploy expansion capex with precision.",
      challenges: JSON.stringify([
        "Blended retail EBITDA masking loss-making high-rent mall outlets",
        "Calendar-triggered seasonal markdowns eroding core evergreen SKUs",
        "Centralized warehouse freight dragging unit margin on regional routes",
      ]),
      solutions: JSON.stringify([
        "Four-wall contribution ledger before and after fully loaded rent & freight",
        "Three-cohort sell-through markdown engine instead of blanket sales",
        "Regional cross-dock routing for fast-turning replenishment lines",
      ]),
      benchmarks: JSON.stringify([
        { label: "Gross Margin Recovery", value: "300–520 bps" },
        { label: "Freight Savings", value: "12–18%" },
        { label: "Typical Mandate", value: "6–10 wks" },
      ]),
      imageUrl: "/images/case-retail.jpg",
      sortOrder: 2,
    },
    {
      slug: "b2b-software-saas",
      code: "IND—03",
      title: "B2B Software & SaaS",
      summary:
        "Usage-aligned packaging, enterprise discounting guardrails, and net-revenue-retention recovery.",
      overview:
        "Legacy seat-based pricing leaves money on the table with high-volume accounts while pushing sales reps toward ad-hoc quarter-end discounts. We examine historical contract waterfalls to align tiers with genuine buyer value and install lightweight deal-desk approvals.",
      challenges: JSON.stringify([
        "Wide variance in realized price across comparable enterprise customers",
        "Flat renewal cohorts dragging net revenue retention below 100%",
        "Sales commission structures rewarding headline ACV over net realization",
      ]),
      solutions: JSON.stringify([
        "Two-tier platform packaging with clear metered expansion blocks",
        "48-hour deal-desk memo and explicit scope/term concession trade-offs",
        "Realized-price commission modifiers aligned with CFO targets",
      ]),
      benchmarks: JSON.stringify([
        { label: "New Logo ACV Lift", value: "+18–30%" },
        { label: "Discount Variance Cut", value: "40–55%" },
        { label: "Typical Mandate", value: "5–8 wks" },
      ]),
      imageUrl: "/images/case-desk.jpg",
      sortOrder: 3,
    },
    {
      slug: "healthcare-clinic-networks",
      code: "IND—04",
      title: "Healthcare & Clinic Networks",
      summary:
        "Post-acquisition systems consolidation, billing hygiene, and same-day center profitability reporting.",
      overview:
        "Rolling up regional clinics creates fragmented billing software, inconsistent service codes, and month-end closes stretching past three weeks. We act as independent operational counsel—unifying service dictionaries and delivering automated daily MIS before growth capital rounds.",
      challenges: JSON.stringify([
        "Multiple incompatible billing systems delaying consolidated close",
        "Manual doctor payout accruals and unlogged consumable leakage",
        "Delayed center-level visibility into chair or room utilization",
      ]),
      solutions: JSON.stringify([
        "Unified chart of service codes and standardized payer mapping",
        "Vendor-neutral ERP/HMS RFP evaluation and migration governance",
        "Interim automated daily collections digest delivered by 08:30",
      ]),
      benchmarks: JSON.stringify([
        { label: "Close Cycle Cut", value: "22 → 5 days" },
        { label: "Finance Hours Saved", value: "100+ hrs/mo" },
        { label: "Typical Mandate", value: "6–10 wks" },
      ]),
      imageUrl: "/images/hero-office.jpg",
      sortOrder: 4,
    },
  ];

  for (const ind of industries) {
    await prisma.industry.upsert({
      where: { slug: ind.slug },
      update: ind,
      create: ind,
    });
  }

  // 2. Team Members
  const team = [
    {
      slug: "ayush-tanwar",
      name: "Ayush Tanwar",
      role: "Principal, Advisory & Systems",
      practiceFocus: "Digital Systems, Unit Economics & Mandate Delivery",
      education: "B.Tech, Information Technology — AKGEC, Ghaziabad",
      credentials: JSON.stringify([
        "Full-Stack Systems Architecture (Next.js, TypeScript, Node.js, SQL)",
        "Web Performance & Conversion Audits (90+ Lighthouse Delivery)",
        "1st Place — Inter-Branch Technical Leadership (Second Brain)",
        "100+ Algorithmic Problem Solving Benchmarks (C++)",
      ]),
      experienceYears: "4+ yrs",
      location: "Ghaziabad / New Delhi NCR",
      bio: "Ayush leads systems architecture, operational analytics, and end-to-end delivery across client mandates. Having shipped production platforms for growing small businesses and independent teams, he focuses on turning messy spreadsheet workflows into fast, reliable reporting systems that operators adopt on day one.",
      linkedinUrl: "https://www.linkedin.com/in/ayush-tanwar0312",
      portraitUrl: "/images/team-ayush.jpg",
      sortOrder: 1,
    },
    {
      slug: "rohan-deshmukh",
      name: "Rohan Deshmukh",
      role: "Senior Advisor, Commercial & Pricing",
      practiceFocus: "B2B Pricing Architecture, SaaS Packaging & Deal Desk",
      education: "MBA, Finance & Strategy — IIM Indore",
      credentials: JSON.stringify([
        "Enterprise Pricing & Revenue Operations",
        "B2B Renewal Cohort & NRR Modeling",
        "Sales Compensation Design",
      ]),
      experienceYears: "11 yrs",
      location: "Mumbai & Bengaluru",
      bio: "Rohan advises B2B software and industrial service companies on price realization, tiered packaging, and renewal economics. Prior to partnering with Tanwar & Co., he led commercial operations across two Series B/C logistics and supply-chain software vendors.",
      linkedinUrl: null,
      portraitUrl: "/images/team-rohan.jpg",
      sortOrder: 2,
    },
    {
      slug: "meera-nair",
      name: "Meera Nair",
      role: "Partner, Operations & Retail",
      practiceFocus: "Working Capital, Store Unit Economics & Supply Chain",
      education: "M.Sc. Economics — Madras School of Economics",
      credentials: JSON.stringify([
        "Multi-Site Working Capital Turnarounds",
        "Retail Four-Wall EBITDA Diagnostics",
        "Procurement & Cross-Dock Design",
      ]),
      experienceYears: "9 yrs",
      location: "New Delhi NCR",
      bio: "Meera oversees industrial working-capital programs and multi-unit retail margin resets across North and West India. Known for working directly on plant floors and warehouse aisles rather than behind boardroom slides, she helps operators release cash without disrupting service levels.",
      linkedinUrl: null,
      portraitUrl: "/images/team-meera.jpg",
      sortOrder: 3,
    },
  ];

  for (const member of team) {
    await prisma.teamMember.upsert({
      where: { slug: member.slug },
      update: member,
      create: member,
    });
  }

  // 3. Testimonials (only seed if empty to avoid duplicates)
  if ((await prisma.testimonial.count()) === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          quote:
            "Every prior firm handed us a 90-slide diagnosis and left. Tanwar & Co. sat with our quality lead and finance manager every Tuesday until our receivables dropped by twenty-seven days.",
          authorName: "S. Gokhale",
          authorRole: "Managing Director",
          companyDescriptor: "₹280 Cr Precision Component Supplier, Pune",
          sector: "Manufacturing",
          outcomeTag: "₹21.4 Cr Cash Released",
          serviceId: svcBySlug["operations-supply-chain"] || null,
          featured: true,
          sortOrder: 1,
        },
        {
          quote:
            "Their store-level contribution ledger stopped us from signing two disastrous mall leases. For the first time, merchandising and finance looked at the exact same number every Monday.",
          authorName: "K. Malhotra",
          authorRole: "Co-Founder",
          companyDescriptor: "42-Store Specialty Home-Goods Chain, NCR",
          sector: "Consumer Retail",
          outcomeTag: "+460 bps Gross Margin",
          serviceId: svcBySlug["strategy-unit-economics"] || null,
          featured: true,
          sortOrder: 2,
        },
        {
          quote:
            "Rebuilding our enterprise tiers without losing pipeline velocity felt risky. Two quarters after adopting their deal-desk matrix, our new-logo ACV rose 27% and quarter-end discounting vanished.",
          authorName: "P. Subramanian",
          authorRole: "VP Revenue",
          companyDescriptor: "Series B Freight Software Vendor, Bengaluru",
          sector: "B2B Software",
          outcomeTag: "96% → 114% NRR",
          serviceId: svcBySlug["commercial-pricing-gtm"] || null,
          featured: true,
          sortOrder: 3,
        },
        {
          quote:
            "They refused to recommend a massive ERP overhaul until we standardized our clinic service codes. That restraint alone saved us a year and brought month-end close down to five days.",
          authorName: "Dr. A. Reddy",
          authorRole: "Chief Operating Officer",
          companyDescriptor: "14-Clinic Outpatient Network, Hyderabad",
          sector: "Healthcare Services",
          outcomeTag: "22 → 5 Day Close",
          serviceId: svcBySlug["digital-systems-advisory"] || null,
          featured: true,
          sortOrder: 4,
        },
      ],
    });
  }

  // 4. Downloadable Reports & Resources
  const resources = [
    {
      slug: "working-capital-field-guide-2026",
      code: "RPT—04",
      title: "The Mid-Market Working Capital Field Guide (2026)",
      type: "Field Report",
      category: "Operations",
      summary:
        "A practical diagnostic playbook detailing the Tuesday 30-minute review cadence, ABC/XYZ stock rules, and invoice-dispute triage used across industrial plants.",
      pagesLabel: "18-section brief",
      fileName: "Tanwar-Co-Working-Capital-Field-Guide-2026.md",
      contentMarkdown: `# The Mid-Market Working Capital Field Guide (2026)
Published by Tanwar & Co. — Independent Strategy & Operations Advisory

## 1. Executive Thesis
EBITDA growth rarely protects liquidity during an expansion year. Most mid-market cash squeezes emerge from three unowned operational habits: undifferentiated safety stock, undocumented invoice disputes, and calendar-driven purchasing.

## 2. The 30-Minute Tuesday Cadence
Assemble Plant Head, Quality Lead, Collections, Procurement, and Controller weekly with two printed tables:
- Top 15 overdue invoices older than 45 days (with exact dispute code)
- Top 20 slowest-moving SKUs ranked by trapped rupee value

Assign one named owner and one Friday deadline per row. Never close the meeting without clearing blockers.

## 3. ABC / XYZ Inventory Segmentation
Classify parts by both annual consumption value (A/B/C) and demand variability (X/Y/Z). Reserve higher safety buffers strictly for A/Z bottleneck lines while trimming static buffers across steady X items.

## 4. 90-Day Target Checklist
- [ ] Baseline invoice aging split by pure delay vs quality/quantity dispute
- [ ] Tag top 10% dead stock consuming floor space > 180 days
- [ ] Freeze blanket reorder approvals above 4 weeks of cover
- [ ] Publish single cash-conversion tracker every Monday 09:00 IST

---
For a consultation request: https://tanwaradvisory.in/book | ayush.t.r000@gmail.com`,
      featured: true,
      sortOrder: 1,
    },
    {
      slug: "b2b-deal-desk-discount-playbook",
      code: "RPT—03",
      title: "B2B Deal-Desk & Discounting Guardrails Playbook",
      type: "Playbook",
      category: "Pricing",
      summary:
        "Exact concession trade-off matrices, approval escalation tiers, and commission modifiers to protect net realized price across software and services teams.",
      pagesLabel: "14-section brief",
      fileName: "Tanwar-Co-Deal-Desk-Playbook.md",
      contentMarkdown: `# B2B Deal-Desk & Discounting Guardrails Playbook
Published by Tanwar & Co. — Commercial Pricing & GTM Practice

## Rule 1: Never Move Price Without Moving Scope or Term
Every discount request must pair with one explicit buyer commitment:
- 24-month contract term with annual upfront billing
- Phased scope step-down (defer custom modules)
- Minimum contracted volume floor with quarterly true-up

## Rule 2: Three-Tier Approval SLA (Max 48 Hours)
- Up to 8% discount: Regional Sales Manager
- 8% to 15% discount: VP Revenue + Deal Desk Memo
- Above 15% discount: CFO & Founder sign-off with written rationale

## Rule 3: Align Rep Compensation to Realization
- >= 92% of target price: 1.0x–1.15x commission credit
- 82%–91% of target price: 0.75x commission credit
- < 82% of target price: 0.40x commission credit

---
Direct advisory inquiries: ayush.t.r000@gmail.com`,
      featured: true,
      sortOrder: 2,
    },
    {
      slug: "internal-systems-audit-checklist",
      code: "CHK—02",
      title: "Pre-ERP & Internal Software Readiness Checklist",
      type: "Checklist",
      category: "Systems",
      summary:
        "Twenty-four concrete checks operators should complete before hiring an agency or committing multi-quarter ERP budgets.",
      pagesLabel: "Checklist",
      fileName: "Tanwar-Co-Systems-Readiness-Checklist.md",
      contentMarkdown: `# Pre-ERP & Internal Software Readiness Checklist
Published by Tanwar & Co. — Digital & Systems Advisory

## Phase A: Metric & Data Hygiene
- [ ] Single agreed definition of Revenue (gross billed vs net realized)
- [ ] Unified SKU / Service code list across all branches or clinics
- [ ] Documented owner for master data edits

## Phase B: Workflow Mapping
- [ ] Map every WhatsApp / email handoff feeding Excel MIS sheets
- [ ] Identify top 2 manual reconciliations exceeding 20 staff hours/month
- [ ] Confirm one narrow 30-day pilot wedge before full rollout

## Phase C: Vendor & Security Discipline
- [ ] Fixed-scope RFP separating core MVP from wish-list modules
- [ ] Verified CSV/JSON data export rights in vendor contract
- [ ] Role-based access control and audit trail requirements signed off

---
Request an independent systems audit at /book`,
      featured: true,
      sortOrder: 3,
    },
  ];

  for (const res of resources) {
    await prisma.resource.upsert({
      where: { slug: res.slug },
      update: res,
      create: res,
    });
  }

  // 5. Client Portal Demo Engagement & Messages
  const engagement = await prisma.clientEngagement.upsert({
    where: { code: "ENG-2026-084" },
    update: {},
    create: {
      code: "ENG-2026-084",
      userId: clientUser.id,
      title: "Working Capital & Dispatch Cadence Reset",
      serviceTitle: "Operations & Supply Chain",
      status: "ACTIVE",
      progressPct: 62,
      startDate: "2026-11-16",
      targetEndDate: "2027-01-22",
      nextMilestone: "Floor rollout of ABC/XYZ reorder rules at Bhiwadi plant",
      nextCallDate: "2026-12-29 · 11:00 IST",
      partnerLead: "Ayush Tanwar & Meera Nair",
      summary:
        "Two-plant diagnostic covering Noida and Bhiwadi packaging facilities. Baseline invoice aging and slow-stock mapping are signed off; weekly dispute-clearing cadence is live.",
      sharedDeliverables: JSON.stringify([
        { title: "12-Month SKU Velocity & Dead-Stock Ledger", status: "DELIVERED", updatedAt: "2026-11-28" },
        { title: "Receivables Dispute Code Taxonomy", status: "DELIVERED", updatedAt: "2026-12-09" },
        { title: "Bhiwadi Replenishment Policy Draft", status: "IN REVIEW", updatedAt: "2026-12-21" },
        { title: "90-Day CFO Operating Scorecard", status: "UPCOMING", updatedAt: "Target Jan 2027" },
      ]),
    },
  });

  if ((await prisma.portalMessage.count({ where: { engagementId: engagement.id } })) === 0) {
    await prisma.portalMessage.createMany({
      data: [
        {
          engagementId: engagement.id,
          senderRole: "PARTNER",
          senderName: "Meera Nair",
          body: "Bhiwadi reorder policy draft is uploaded for review ahead of Tuesday's call. Please confirm safety-stock minimums on the 6 anchor carton SKUs.",
        },
        {
          engagementId: engagement.id,
          senderRole: "CLIENT",
          senderName: "Vikramaditya Joshi",
          body: "Reviewed with the plant manager—four of six look solid. We want to keep a 3-week buffer on the export liner until the mill clears January backlog.",
        },
      ],
    });
  }

  // 6. Demo Invoices (one PAID, one PENDING for checkout demo!)
  await prisma.invoice.upsert({
    where: { invoiceNumber: "INV-2026-1041" },
    update: {},
    create: {
      invoiceNumber: "INV-2026-1041",
      userId: clientUser.id,
      clientName: "Vikramaditya Joshi",
      clientEmail: clientEmail,
      company: "Verma Packaging Systems",
      title: "Phase 01 — Baseline & Stock Audit Deposit",
      description: "50% mobilization tranche for two-plant working-capital diagnostic.",
      amountInr: 450000,
      dueDate: "2026-11-25",
      status: "PAID",
      provider: "test",
      paymentRef: "TXN_TNC_849102",
      paidAt: new Date("2026-11-20T10:15:00Z"),
    },
  });

  await prisma.invoice.upsert({
    where: { invoiceNumber: "INV-2026-1042" },
    update: {},
    create: {
      invoiceNumber: "INV-2026-1042",
      userId: clientUser.id,
      clientName: "Vikramaditya Joshi",
      clientEmail: clientEmail,
      company: "Verma Packaging Systems",
      title: "Phase 02 — Operating Rules & Cadence Milestone",
      description: "Second milestone tranche covering ABC/XYZ inventory rollout and collections cadence.",
      amountInr: 450000,
      dueDate: "2027-01-05",
      status: "PENDING",
    },
  });

  // 7. Seed newsletter subscribers, CRM config & initial analytics events
  if ((await prisma.newsletterSubscriber.count()) === 0) {
    await prisma.newsletterSubscriber.createMany({
      data: [
        {
          email: "ops.director@nordicloom.example.in",
          name: "Harshvardhan Rao",
          sector: "Manufacturing",
          unsubscribeToken: crypto.randomBytes(16).toString("hex"),
        },
        {
          email: "finance@meridianclinics.example.in",
          name: "Shruti Menon",
          sector: "Healthcare Services",
          unsubscribeToken: crypto.randomBytes(16).toString("hex"),
        },
      ],
    });
  }

  await prisma.crmConfig.upsert({
    where: { key: "default" },
    update: {},
    create: {
      key: "default",
      providerName: "Webhook / HubSpot-compatible",
      webhookUrl: "",
      autoSync: false,
    },
  });

  if ((await prisma.analyticsEvent.count()) === 0) {
    const now = Date.now();
    const day = 86400000;
    const events = [
      ...Array.from({ length: 18 }, (_, i) => ({
        eventType: "PAGE_VIEW",
        path: i % 3 === 0 ? "/" : i % 3 === 1 ? "/services" : "/case-studies",
        label: "initial-seed",
        createdAt: new Date(now - (i % 7) * day),
      })),
      ...Array.from({ length: 5 }, (_, i) => ({
        eventType: "RESOURCE_DOWNLOAD",
        path: "/resources",
        label: i % 2 === 0 ? "working-capital-field-guide-2026" : "b2b-deal-desk-discount-playbook",
        createdAt: new Date(now - i * day),
      })),
      { eventType: "LEAD_CREATED", path: "/book", label: "BOOKING", createdAt: new Date(now - 2 * day) },
      { eventType: "LEAD_CREATED", path: "/book", label: "BOOKING", createdAt: new Date(now - 1 * day) },
      { eventType: "NEWSLETTER_SUB", path: "/insights", label: "Footer", createdAt: new Date(now - 3 * day) },
      { eventType: "PAYMENT_COMPLETED", path: "/pay", label: "INV-2026-1041", createdAt: new Date(now - 4 * day) },
    ];
    await prisma.analyticsEvent.createMany({ data: events });
  }

  console.log("Extended seed complete.");
  console.log(`Client Portal demo -> ${clientEmail} / ${clientPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
