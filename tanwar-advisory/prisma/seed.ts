import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "ayush@tanwaradvisory.in").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe2026!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Ayush Tanwar",
      role: "PARTNER",
      title: "Principal, Advisory & Systems",
      passwordHash,
    },
  });

  const servicesData = [
    {
      slug: "strategy-unit-economics",
      indexCode: "01",
      title: "Strategy & Unit Economics",
      shortTitle: "Unit Economics",
      summary:
        "Margin reconstruction, capital allocation, and operating plans built from transaction-level numbers.",
      description:
        "Most mid-market growth stalls not from a shortage of demand, but from hidden margin leakage across products, channels, and customer cohorts. We audit contribution margins at the invoice level, surface where cash is quietly consumed, and build a crisp 18-month operating plan leadership can execute week by week.",
      deliverables: JSON.stringify([
        "Cohort and SKU-level contribution margin ledger",
        "Working-capital and cash-conversion bridge",
        "Capital allocation framework for the next 6 quarters",
        "Board-ready quarterly operating review cadence",
      ]),
      typicalWeeks: "6–10 weeks",
      idealFor: "Founder-led businesses between ₹40 Cr and ₹800 Cr revenue preparing for a raise, expansion, or margin reset.",
      feeRange: "₹6L – ₹14L fixed fee",
      featured: true,
      published: true,
      sortOrder: 1,
    },
    {
      slug: "operations-supply-chain",
      indexCode: "02",
      title: "Operations & Supply Chain",
      shortTitle: "Operations",
      summary:
        "Inventory discipline, fulfillment throughput, and vendor renegotiations that free trapped cash inside existing plants and warehouses.",
      description:
        "Growth exposes every manual handoff inside procurement, warehousing, and dispatch. Working alongside floor leads rather than above them, we redesign replenishment rules, rationalize slow-moving SKUs, and install simple weekly control metrics that keep stock turns high without risking stockouts.",
      deliverables: JSON.stringify([
        "SKU velocity segmentation and reorder-point policy",
        "Warehouse pick-pack-dispatch throughput redesign",
        "Top-25 vendor contract benchmark and negotiation brief",
        "Weekly plant & fulfillment exceptions scorecard",
      ]),
      typicalWeeks: "8–12 weeks",
      idealFor: "Multi-site manufacturers, distributors, and brick-and-mortar retail networks facing rising freight or working-capital drag.",
      feeRange: "₹8L – ₹18L fixed fee",
      featured: true,
      published: true,
      sortOrder: 2,
    },
    {
      slug: "commercial-pricing-gtm",
      indexCode: "03",
      title: "Commercial Pricing & GTM",
      shortTitle: "Pricing & GTM",
      summary:
        "B2B pricing architecture, sales discounting guardrails, and account coverage models built to lift realized price without losing win rate.",
      description:
        "Discounts compound quietly. Across B2B services and software teams, ad-hoc deal structuring routinely leaves 8 to 14 points of net realization on the table. We examine closed-won and closed-lost deal data, rebuild packaging around genuine buyer willingness to pay, and train sales teams on clear escalation rules.",
      deliverables: JSON.stringify([
        "Price waterfall and discounting leakage diagnostic",
        "Tiered packaging and contract-renewal architecture",
        "Sales territory, quota, and approval matrix",
        "90-day pilot rollout plan with live deal desk review",
      ]),
      typicalWeeks: "5–8 weeks",
      idealFor: "B2B software vendors, industrial suppliers, and services firms seeing flat margins despite healthy pipeline volume.",
      feeRange: "₹5L – ₹11L fixed fee",
      featured: true,
      published: true,
      sortOrder: 3,
    },
    {
      slug: "digital-systems-advisory",
      indexCode: "04",
      title: "Digital & Systems Advisory",
      shortTitle: "Systems & Data",
      summary:
        "Pragmatic software architecture reviews, ERP/CRM readiness, and applied workflow automation without oversized vendor retainers.",
      description:
        "Technology projects fail when committees buy features before agreeing on the underlying workflow. We act as independent technical counsel—auditing existing stacks, defining lean data models, scoping build-versus-buy decisions, and deploying focused internal tools that cut manual reporting hours immediately.",
      deliverables: JSON.stringify([
        "Application stack, performance, and technical-debt audit",
        "Data model and reporting architecture specification",
        "Vendor shortlist with fixed-scope RFP evaluation",
        "Focused workflow automation prototype and handover",
      ]),
      typicalWeeks: "4–8 weeks",
      idealFor: "Operators outgrowing spreadsheets, preparing an ERP transition, or evaluating practical internal automation.",
      feeRange: "₹4L – ₹10L fixed fee",
      featured: true,
      published: true,
      sortOrder: 4,
    },
  ];

  const services: Record<string, string> = {};
  for (const s of servicesData) {
    const record = await prisma.service.upsert({
      where: { slug: s.slug },
      update: s,
      create: s,
    });
    services[s.slug] = record.id;
  }

  const caseStudiesData = [
    {
      slug: "pune-precision-working-capital",
      code: "CS—014",
      title: "Releasing ₹21.4 Cr of trapped cash across two precision-machining plants",
      clientDescriptor: "Privately held automotive & industrial component manufacturer",
      sector: "Manufacturing",
      location: "Pune & Aurangabad",
      year: "2026",
      duration: "11 weeks",
      summary:
        "A ₹280 Cr component supplier was growing top-line revenue 19% year on year while relying continuously on short-term working capital lines. We restructured receivables, raw-material reorder buffers, and dispatch scheduling.",
      situation:
        "Revenue had climbed steadily after winning two export Tier-1 contracts, yet free cash flow remained negative for five consecutive quarters. Shop-floor supervisors held extra bar-stock buffers out of fear of late mill deliveries, while finance lacked SKU-level aging visibility.",
      diagnosis:
        "Invoice-level reconciliation revealed that 14% of active part numbers consumed 43% of warehouse floor space while turning fewer than 2.2 times per year. On the receivables side, unlogged inspection disputes routinely delayed Tier-1 payouts by 24 to 38 days past contract terms.",
      intervention:
        "We replaced blanket safety-stock rules with three demand-variability bands, introduced a weekly Tuesday dispute-clearing huddle between quality and collections, and renegotiated staggered billing milestones on four flagship export contracts.",
      outcome:
        "Within two quarters, Days Sales Outstanding dropped from 68 to 41 days, slow-moving raw stock fell by 28%, and the firm retired its short-term credit overhang without delaying a single scheduled shipment.",
      metrics: JSON.stringify([
        { label: "DSO Reduction", value: "68 → 41d", note: "Collected across top 18 OEM accounts" },
        { label: "Cash Released", value: "₹21.4 Cr", note: "Applied directly to revolving debt" },
        { label: "On-Time Dispatch", value: "98.4%", note: "Up from 91.2% baseline" },
      ]),
      imageUrl: "/images/case-manufacturing.jpg",
      imageAlt: "Daylit architectural interior of a precision industrial manufacturing and warehousing facility",
      featured: true,
      published: true,
      sortOrder: 1,
      serviceId: services["operations-supply-chain"],
    },
    {
      slug: "north-india-retail-margin-reset",
      code: "CS—013",
      title: "Restoring store-level EBITDA across 42 specialty home-goods outlets",
      clientDescriptor: "Multi-region specialty retail chain",
      sector: "Consumer Retail",
      location: "Delhi NCR & Jaipur",
      year: "2025",
      duration: "9 weeks",
      summary:
        "Rapid store expansion masked diverging unit economics across mall and high-street formats. We built a store contribution ledger, trimmed markdown bloat, and re-tiered regional replenishment.",
      situation:
        "Over twenty-four months the founders added seventeen new outlets across NCR, Chandigarh, and Jaipur. Consolidated revenue rose sharply, yet blended store EBITDA slipped from 14.1% to 7.8% with no clear attribution.",
      diagnosis:
        "Freight costs from a single central warehouse were being allocated flat across every store, disguising heavy losses on low-density Jaipur and Ludhiana routes. Meanwhile, end-of-season markdowns fired automatically at calendar cutoffs even on core linen and tableware lines with steady sell-through.",
      intervention:
        "We deployed a transparent store-by-store P&L separating controllable margin from rent resets, shifted 19% of fast-turning replenishment to a regional cross-dock, and split seasonal markdowns into three performance cohorts rather than store-wide sales.",
      outcome:
        "Four chronically negative locations were renegotiated or exited, blended gross margin recovered by 460 basis points inside two quarters, and the chain re-entered expansion mode with clear payback hurdles.",
      metrics: JSON.stringify([
        { label: "Gross Margin Lift", value: "+460 bps", note: "Markdown discipline + mix shift" },
        { label: "Store EBITDA", value: "7.8% → 13.4%", note: "Blended across 38 retained stores" },
        { label: "Freight Savings", value: "16.2%", note: "Regional cross-dock routing" },
      ]),
      imageUrl: "/images/case-retail.jpg",
      imageAlt: "Minimalist specialty retail interior with natural stone plinths and oak shelving",
      featured: true,
      published: true,
      sortOrder: 2,
      serviceId: services["strategy-unit-economics"],
    },
    {
      slug: "bengaluru-logistics-saas-pricing",
      code: "CS—012",
      title: "Rebuilding enterprise pricing and deal-desk governance for a freight SaaS vendor",
      clientDescriptor: "Series B B2B logistics software provider",
      sector: "B2B Software",
      location: "Bengaluru & Mumbai",
      year: "2025",
      duration: "7 weeks",
      summary:
        "Legacy seat-based pricing forced reps into heavy quarter-end discounts while undercharging high-volume fleet operators. We redesigned packaging around shipment volume and installed clear approval rules.",
      situation:
        "Annual recurring revenue had reached ₹52 Cr, but net revenue retention stalled at 96% and average sales cycles stretched past 115 days as procurement teams pushed for flat all-you-can-eat renewals.",
      diagnosis:
        "Analysis of 190 closed contracts showed a 4.7× gap in realized price per thousand tracked shipments between comparable enterprise customers. Unstructured onboarding waivers also delayed value realization by six weeks.",
      intervention:
        "We replaced four overlapping legacy SKUs with two transparent platform tiers plus metered lane packs, tied sales commission modifiers to realized net price rather than list ACV, and introduced a 48-hour deal desk memo for exceptions above 12%.",
      outcome:
        "Average contract value on new logos climbed 27% over the subsequent two quarters, discount variance narrowed by more than half, and net revenue retention crossed 114% on renewal cohorts.",
      metrics: JSON.stringify([
        { label: "New Logo ACV", value: "+27%", note: "Measured over 2 consecutive quarters" },
        { label: "Net Retention", value: "96% → 114%", note: "Renewal cohort uplift" },
        { label: "Discount Variance", value: "−54%", note: "After deal-desk guardrails" },
      ]),
      imageUrl: "/images/case-desk.jpg",
      imageAlt: "Overhead view of an editorial oak desk with linen notebook, fountain pen, and espresso cup",
      featured: true,
      published: true,
      sortOrder: 3,
      serviceId: services["commercial-pricing-gtm"],
    },
    {
      slug: "hyderabad-clinic-network-systems",
      code: "CS—011",
      title: "Consolidating scheduling, billing, and MIS reporting across 14 outpatient clinics",
      clientDescriptor: "Regional diagnostic and outpatient clinic group",
      sector: "Healthcare Services",
      location: "Hyderabad",
      year: "2024",
      duration: "8 weeks",
      summary:
        "Three regional acquisitions left the group running four incompatible billing systems and waiting until the 22nd of each month for basic center-level profitability numbers.",
      situation:
        "Leadership could not reconcile doctor payout accruals or consumable leakage across clinics without manual spreadsheet stitching by six finance staff every month-end.",
      diagnosis:
        "A systems audit found 62% of delayed closes stemmed from unstandardized service codes and manual referral tracking across two legacy desktop packages rather than core clinical volume.",
      intervention:
        "We defined a unified chart of service codes, led the vendor evaluation for a single cloud practice backend, and shipped an interim automated close pipeline that published daily center collections by 08:30.",
      outcome:
        "Month-end close shrank from 22 days to 5 days, duplicate consumable orders fell sharply, and leadership gained same-day visibility into doctor utilization before raising growth capital.",
      metrics: JSON.stringify([
        { label: "Close Cycle", value: "22 → 5 days", note: "Automated daily reconciliation" },
        { label: "Manual Hours", value: "−140 hrs/mo", note: "Reallocated from finance stitching" },
        { label: "Reporting Lag", value: "Same Day", note: "Published automatically at 08:30" },
      ]),
      imageUrl: "/images/hero-office.jpg",
      imageAlt: "Sunlit modernist strategy conference room with oak table and limestone walls",
      featured: false,
      published: true,
      sortOrder: 4,
      serviceId: services["digital-systems-advisory"],
    },
  ];

  for (const cs of caseStudiesData) {
    await prisma.caseStudy.upsert({
      where: { slug: cs.slug },
      update: cs,
      create: cs,
    });
  }

  const postsData = [
    {
      slug: "why-working-capital-hides-inside-fast-growth",
      issueNumber: "NO. 09",
      title: "Why working capital quietly breaks profitable mid-market firms",
      excerpt:
        "Positive EBITDA rarely rescues a company running short of cash during an expansion year. Most squeezes begin in three mundane ledgers nobody reviews weekly.",
      body: `Revenue growth flatters almost every income statement. When shipments rise twenty percent year on year, overhead ratios tighten, utilization looks healthy, and quarterly board packs read comfortably. Yet inside the balance sheet, the same growth often drains liquidity faster than profit can replenish it.

## The three silent cash leaks

Across the industrial and distribution businesses we have advised over the past four years, cash shortages rarely trace back to a single bad quarter. They accumulate inside three operational habits that nobody owns end to end:

1. **Unclassified safety stock.** Floor managers protect against supplier delays by doubling orders across *every* raw material, not only the volatile twenty percent. Slow-moving stock quietly sits behind forklifts for eleven months.
2. **Undocumented billing disputes.** A missing test certificate or minor quantity variance stops an entire ₹40 lakh invoice from entering the customer's payment run. Finance flags it as overdue; quality thinks it was settled verbally two weeks earlier.
3. **Calendar-driven purchasing.** Reorder cycles run monthly regardless of lead-time shifts or seasonal demand pauses.

> Working capital is not a treasury metric. It is the physical shadow cast by how tightly sales, quality, and procurement talk to one another.

## A simpler weekly cadence

Before buying expensive forecasting software, put five people in one room for thirty minutes every Tuesday with two printed lists: the fifteen largest overdue invoices older than forty-five days, and the twenty slowest-moving inventory lines by rupee value. Assign a single named owner and a next Friday deadline to every row.

Companies that sustain that discipline for ninety days routinely free more cash than they would raise from a mid-sized debt facility—with zero interest expense and far better floor accountability.`,
      authorName: "Ayush Tanwar",
      authorRole: "Principal",
      category: "Operations",
      tags: JSON.stringify(["Working Capital", "Manufacturing", "Cash Flow"]),
      readingMinutes: 5,
      seoTitle: "Why Working Capital Breaks Profitable Mid-Market Firms | Tanwar & Co.",
      seoDescription:
        "How growing Indian manufacturers and distributors free trapped cash by fixing safety stock, invoice disputes, and weekly operating cadence.",
      featured: true,
      published: true,
      publishedAt: new Date("2026-11-18T09:00:00Z"),
    },
    {
      slug: "fixing-b2b-discounting-without-slowing-sales",
      issueNumber: "NO. 08",
      title: "Discounting guardrails that protect margin without stalling your pipeline",
      excerpt:
        "Most sales teams discount because their packaging leaves no honest middle ground between a steep price cut and losing the deal.",
      body: `When a founder asks why net realization dropped nine points over twelve months, the reflex answer is usually competitive pressure. When we plot every closed-won deal against contract size and sales rep, a very different picture shows up: two identical buyers signed in the same month at wildly different prices.

## Price variance reveals structural ambiguity

Random discounting is rarely a negotiation problem. It happens when list prices lose credibility and buyers learn that waiting until the final week of the quarter triggers an automatic concession.

### Replace percentage cuts with explicit trade-offs

The cleanest rule a deal desk can adopt is simple: *never move price without moving scope or commitment.* If a buyer asks for a fifteen percent reduction, the quote responds with one of three structured options:

- **Term commitment:** 24-month agreement with annual upfront billing.
- **Scope step-down:** Defer secondary modules or custom integrations to phase two.
- **Reference or volume floor:** Contracted minimum usage tier with quarterly true-up.

## Change the commission conversation

Paying representatives solely on headline contract value encourages early price concessions whenever a deal feels tight. Introducing a modest multiplier—full credit at or above ninety percent of target price, reduced credit below—aligns daily negotiation behavior faster than any memo from leadership.

Margin recovery should feel fair to the sales floor and predictable to the CFO. Clear guardrails remove late-night Slack escalations and let reps focus on closing fit-for-purpose accounts.`,
      authorName: "Rohan Deshmukh",
      authorRole: "Senior Advisor, Commercial",
      category: "Pricing",
      tags: JSON.stringify(["B2B Pricing", "SaaS", "Deal Desk"]),
      readingMinutes: 4,
      seoTitle: "B2B Discounting Guardrails Without Slowing Sales | Tanwar & Co.",
      seoDescription:
        "Practical deal-desk rules, scope trade-offs, and commission modifiers to cut price leakage across B2B software and services teams.",
      featured: true,
      published: true,
      publishedAt: new Date("2026-10-29T09:00:00Z"),
    },
    {
      slug: "what-operators-get-wrong-about-internal-software",
      issueNumber: "NO. 07",
      title: "Before commissioning another dashboard, fix the spreadsheet underneath it",
      excerpt:
        "Automating an inconsistent workflow only produces wrong numbers faster. A field guide to scoping lean internal tools that teams actually adopt.",
      body: `Every few months we inherit a half-finished internal portal that cost forty lakhs and sits unused beside the same shared Excel workbook it was meant to replace. The software itself rarely broke. The trouble started in week one, when nobody paused to agree on what a single row represents.

## Standardize definitions before writing code

Consider a multi-clinic operator or retail chain trying to automate daily MIS reporting. One branch counts gross billed amount including GST; another posts net realized receipts after insurance adjustments. Putting those two feeds into a clean dashboard does not reconcile them—it merely hides the disagreement behind nicer typography.

## Scope the smallest reliable wedge

Good internal software starts boring and narrow:

- **One authoritative input:** eliminate double entry between WhatsApp, email, and the ERP.
- **Sub-second read paths:** operators close a tab the moment a table takes four seconds to filter.
- **Exception queues over vanity charts:** show the manager the six rows that need a phone call today, not a twelve-widget wall of green arrows.

When the core workflow earns trust in thirty days, expanding reporting and automation becomes straightforward. Skip that discipline, and the next software budget buys the same frustration at double the maintenance cost.`,
      authorName: "Ayush Tanwar",
      authorRole: "Principal",
      category: "Systems",
      tags: JSON.stringify(["Systems Architecture", "Data Hygiene", "Operations"]),
      readingMinutes: 4,
      seoTitle: "Fix the Spreadsheet Before Building the Dashboard | Tanwar & Co.",
      seoDescription:
        "How mid-market operators scope internal software and automation projects that actually replace spreadsheets and speed up decisions.",
      featured: true,
      published: true,
      publishedAt: new Date("2026-10-08T09:00:00Z"),
    },
    {
      slug: "notes-on-store-payback-math",
      issueNumber: "NO. 06",
      title: "Why blended retail EBITDA hides your weakest lease decisions",
      excerpt:
        "Average store performance comforts growth plans right up until three expensive mall leases consume the profits of twelve quiet neighborhood outlets.",
      body: `Multi-unit retailers love quoting store-level averages. Yet an average constructed from twenty-four high-performing outlets and six bleeding flagships tells an incomplete story about where the next rupee of capex belongs.

## Separate controllable execution from real estate

Every monthly review should display two numbers side by side: four-wall contribution before rent, and net EBITDA after fully loaded logistics and lease obligations. A store with weak margin *before* rent has a merchandising or staffing problem. A store with strong margin before rent and red bottom-line ink has a lease problem.

Conflating the two wastes months coaching store managers who are already executing well.`,
      authorName: "Meera Nair",
      authorRole: "Advisor, Consumer & Retail",
      category: "Strategy",
      tags: JSON.stringify(["Retail", "Unit Economics", "Leases"]),
      readingMinutes: 3,
      seoTitle: "Blended Retail EBITDA & Lease Decisions | Tanwar & Co.",
      seoDescription:
        "Separating controllable four-wall store margin from lease and freight drag before committing new retail expansion capex.",
      featured: false,
      published: true,
      publishedAt: new Date("2026-09-14T09:00:00Z"),
    },
  ];

  for (const post of postsData) {
    await prisma.post.upsert({
      where: { slug: post.slug },
      update: post,
      create: post,
    });
  }

  // Seed sample consultations and email log if database is empty
  const existingCount = await prisma.consultation.count();
  if (existingCount === 0) {
    const c1 = await prisma.consultation.create({
      data: {
        referenceCode: "TNC-2026-0411",
        fullName: "Vikramaditya Joshi",
        email: "v.joshi@vermapack.example.in",
        company: "Verma Packaging Systems",
        role: "Managing Director",
        phone: "+91 98110 44210",
        companySize: "200–500",
        preferredDate: "2026-12-29",
        preferredSlot: "11:00 IST",
        challenge:
          "Working capital strain across Noida and Bhiwadi plants. Receivables at 72 days and slow-moving cartons filling floor space.",
        status: "BOOKED",
        notes: "Strong operational fit. Review Pune working-capital teardown before the call.",
        serviceId: services["operations-supply-chain"],
      },
    });

    await prisma.emailLog.create({
      data: {
        recipient: c1.email,
        subject: "Briefing confirmed — Tanwar & Co. [TNC-2026-0411]",
        bodyPreview:
          "Thank you, Vikramaditya. Your introductory briefing on Operations & Supply Chain is reserved for 29 Dec 2026 at 11:00 IST.",
        htmlBody: `<div style="font-family:Georgia,serif;color:#161614;max-width:560px;padding:24px;">
          <p style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#5C5A52;">Tanwar &amp; Co. — Advisory</p>
          <h2 style="font-weight:400;margin:12px 0;">Briefing Request Received</h2>
          <p style="font-family:sans-serif;font-size:14px;line-height:1.6;">Dear Vikramaditya, your introductory scoping call regarding <strong>Operations &amp; Supply Chain</strong> is logged under dossier <code>TNC-2026-0411</code> for <strong>29 Dec 2026, 11:00 IST</strong>.</p>
          <p style="font-family:sans-serif;font-size:14px;line-height:1.6;">A partner will confirm calendar details within one business day.</p>
        </div>`,
        type: "CLIENT_CONFIRMATION",
        status: "CAPTURED",
        consultationId: c1.id,
      },
    });

    await prisma.consultation.create({
      data: {
        referenceCode: "TNC-2026-0412",
        fullName: "Nandini Kulkarni",
        email: "nandini@kestrelfreight.example.in",
        company: "Kestrel Freight Software",
        role: "VP Revenue",
        phone: "+91 98450 31892",
        companySize: "50–200",
        preferredDate: "2026-12-30",
        preferredSlot: "15:00 IST",
        challenge:
          "Looking to restructure enterprise pricing tiers ahead of Q1 renewals to reduce ad-hoc discounting.",
        status: "NEW",
        notes: "",
        serviceId: services["commercial-pricing-gtm"],
      },
    });
  }

  console.log("Seed completed successfully.");
  console.log(`Admin login -> ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
