# Tanwar & Co. — Consulting Website

Full-stack business consulting website I built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma**, and **SQLite**. Includes service/industry pages, case studies, a Markdown blog, downloadable guides, consultation booking with calendar invites, a client portal, and an admin CMS.

## Running Locally

You'll need **Node.js 20+** and npm.

```bash
npm install
cp .env.example .env      # PowerShell: Copy-Item .env.example .env
npm run db:setup          # generates Prisma client, pushes schema, seeds data
npm run dev               # starts at http://localhost:3000
```

For a production build:

```bash
npm run build
npm run start
```

## Local Logins

These accounts are created when you run `npm run db:setup`:

- **Admin / Partner Console** (`/admin/login`): `ayush@tanwaradvisory.in` / `ChangeMe2026!`
- **Client Portal** (`/portal/login`): `client@vermapack.example.in` / `ClientDemo2026!`

You can change them with `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `DEMO_CLIENT_PASSWORD` in `.env` before seeding.

## Main Features

- **Public site:** Home, About, Services & fixed-fee packages, Industries, Case Studies, Team, Insights blog (Markdown + SEO metadata), Reports downloads, Contact form, Privacy/GDPR request form, and Terms.
- **Consultation booking (`/book`):** Checks already-booked slots on the selected date to avoid double booking, validates input with Zod on both client and server, sends confirmation/alert emails (or saves previews to `/admin/emails` if SMTP isn't set), and generates a `.ics` calendar file.
- **Client Portal (`/portal`):** Role-based login (`CLIENT` vs `PARTNER`/`ADMIN`) where clients see active engagement progress, deliverables, messages, and invoices.
- **Admin CMS (`/admin`):** Manage leads (filter, notes, status updates, CSV export), appointments, blog posts, case studies, services, newsletter subscribers, contact messages, GDPR requests, invoices, outbound CRM webhook sync, and first-party analytics charts.
- **Payments (`/pay`):** Works in local test mode out of the box, or switches to Stripe Checkout when `STRIPE_SECRET_KEY` is added to `.env`.

## Environment Variables

Everything works locally with an unmodified `.env.example`. Optional keys:

- `STRIPE_SECRET_KEY` — live Stripe Checkout on `/pay`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `PARTNER_ALERT_EMAIL` — real email sending via Nodemailer
- `DATABASE_URL` — SQLite (`file:./dev.db`) by default; switch the Prisma datasource provider to `postgresql` if deploying to Postgres

## Resetting the Database

```bash
npx prisma db push --force-reset
npm run db:seed
```
