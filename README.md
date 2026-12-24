# Tanwar & Co. — Advisory Website

Full-stack business consulting website built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma**, and **SQLite**. Covers the public marketing site, case study archive, Markdown blog, downloadable field guides, consultation booking with `.ics` calendar invites, a role-based client portal, invoice payments, and an admin CMS.

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4, Framer Motion, Lucide Icons
- **Database:** Prisma ORM with SQLite (`file:./dev.db` locally; switchable to PostgreSQL)
- **Auth & Validation:** `jose` JWT in `httpOnly` cookies, `bcryptjs`, Zod
- **Content & Charts:** `react-markdown`, `remark-gfm`, Recharts
- **Email:** Nodemailer (with local DB email preview when SMTP is not configured)

## Features

- **Public site:** Home, About, Services & fixed-fee packages, Industries, Case Studies, Team, Insights blog (Markdown + SEO metadata), downloadable Reports, Contact form, Privacy/GDPR data request form, and Terms.
- **Consultation booking (`/book`):** Checks already-booked slots for the chosen date to prevent double booking, validates input with Zod on both client and server, sends confirmation and partner alert emails (or logs full HTML previews to `/admin/emails`), and generates downloadable `.ics` calendar invites.
- **Client Portal (`/portal`):** Role-based login where clients track engagement progress, shared deliverables, message threads, and invoices.
- **Admin CMS (`/admin`):** Manage leads (filter, notes, status updates, CSV export), appointments, blog posts, case studies, services, newsletter subscribers, contact messages, GDPR requests, invoices, outbound CRM webhook sync, and first-party analytics charts.
- **Payments (`/pay`):** Works in local test mode out of the box, or switches to Stripe Checkout when `STRIPE_SECRET_KEY` is set.
- **SEO:** Dynamic OpenGraph metadata, JSON-LD article schema, `robots.txt`, and XML `sitemap.xml`.

## Project Structure

```text
prisma/
  schema.prisma         # Database schema (18 models)
  seed.ts               # Core services, case studies, posts, team, sample lead
  seed-extended.ts      # Industries, testimonials, reports, client portal & invoices
src/
  app/
    (public)/           # Public pages (home, services, industries, insights, book, etc.)
    admin/              # Partner CMS & analytics dashboard
    portal/             # Client engagement portal
    api/                # REST endpoints (auth, consultations, CMS, payments, CSV, ICS)
  components/           # Shared UI, forms, charts, admin & portal views
  lib/                  # Auth, Prisma client, email, calendar, validation, rate limiting
  middleware.ts         # Route protection for /admin and /portal
```

## Getting Started

Requires **Node.js 20+** and `npm`.

```bash
git clone <your-repo-url>
cd tanwar-advisory
npm install
cp .env.example .env      # PowerShell: Copy-Item .env.example .env
npm run db:setup          # generates Prisma client, pushes schema, seeds sample data
npm run dev               # runs at http://localhost:3000
```

For a production build:

```bash
npm run build
npm run start
```

## Local Logins

Seeded automatically by `npm run db:setup`:

| Role | URL | Email | Password |
| :--- | :--- | :--- | :--- |
| Admin / Partner Console | `/admin/login` | `ayush@tanwaradvisory.in` | `ChangeMe2026!` |
| Client Portal | `/portal/login` | `client@vermapack.example.in` | `ClientDemo2026!` |

Override these in `.env` with `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `DEMO_CLIENT_PASSWORD` before running `db:seed`.

## Environment Variables

Everything runs locally with an unmodified `.env.example`.

| Variable | Description |
| :--- | :--- |
| `DATABASE_URL` | SQLite path (`file:./dev.db`) or PostgreSQL connection string |
| `JWT_SECRET` | Long random string used to sign `httpOnly` session cookies |
| `NEXT_PUBLIC_SITE_URL` | Public base URL for metadata, OpenGraph, and sitemap |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeded admin login credentials |
| `DEMO_CLIENT_PASSWORD` | Seeded demo client portal password |
| `STRIPE_SECRET_KEY` | Optional. Enables Stripe Checkout on `/pay` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `PARTNER_ALERT_EMAIL` | Optional. Enables real email delivery via Nodemailer |

## Scripts

```bash
npm run dev       # Start dev server with Turbopack
npm run build     # Generate Prisma client and build for production
npm run start     # Start production server
npm run lint      # Run Next.js lint
npm run db:push   # Push Prisma schema to the database
npm run db:seed   # Run seed.ts and seed-extended.ts
npm run db:setup  # Generate client, push schema, and seed data
```

## Resetting the Database

```bash
npx prisma db push --force-reset
npm run db:seed
```

## License

Built by [Ayush Tanwar](https://github.com/Ayush-t-r).
