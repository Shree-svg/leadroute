# LeadRoute

Lead distribution for service providers. A customer submits a request, and LeadRoute assigns it to up to three providers using per-service rules, round-robin rotation and monthly quotas.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · PostgreSQL · Prisma 7 · Zod · Tailwind CSS 4

## Features

- Public request form with validation and duplicate blocking (one lead per phone number per service)
- Round-robin allocation inside a `Serializable` transaction with a row lock
- Dashboard that updates live over Server-Sent Events
- Token-protected admin endpoints and an HMAC-signed, idempotent quota-reset webhook
- Test tools page for generating concurrent leads

## How allocation works

| Service | Always assigned | Rotating pool |
|---|---|---|
| Service 1 | Provider 1 | 2, 3, 4 |
| Service 2 | Provider 5 | 6, 7, 8 |
| Service 3 | Providers 1, 4 | 2, 3, 5, 6, 7, 8 |

Each lead has three slots. Fixed providers are filled first, and the rest come from the pool, continuing where the last lead stopped. Providers at quota (default 10) are skipped, so a lead can receive fewer than three.

The logic is in [`lib/allocation.ts`](lib/allocation.ts).

## Getting started

Requires Node.js 20.19+ and a PostgreSQL database.

```bash
git clone https://github.com/Shree-svg/leadroute.git
cd leadroute
npm install
cp .env.example .env      # set DATABASE_URL
npm run db:push           # create the tables
npm run db:seed           # 3 services, 8 providers
npm run dev
```

Open http://localhost:3000.

| Page | Purpose |
|---|---|
| `/request-service` | Customer request form |
| `/dashboard` | Providers, quotas and assigned leads |
| `/test-tools` | Load generation and quota reset |

## Configuration

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `ADMIN_TOKEN` | In production | Protects admin endpoints. Without it they return 503 |
| `WEBHOOK_SECRET` | No | Verifies `x-webhook-signature: sha256=<hmac of raw body>` |
| `ALLOW_PUBLIC_DEMO` | No | `true` opens admin endpoints when no token is set. Use with fake data only |

Enter the admin token on the Test Tools page to use the dashboard when a token is set.

## API

| Method | Route | Auth |
|---|---|---|
| POST | `/api/leads` | Public, rate limited |
| GET | `/api/services` | Public |
| GET | `/api/providers` | Admin |
| GET | `/api/sse` | Public (sends change notices only) |
| POST | `/api/webhook` | HMAC signature or admin |
| POST | `/api/test/generate-leads` | Admin, rate limited |

> **Warning:** the `reset-quota` webhook action deletes **all leads and assignments**, not only the quota counters.

```json
{ "idempotencyKey": "reset-2027-01", "action": "reset-quota" }
```

## Known limitations

- Serialization conflicts are not retried. Under concurrent load, a lead can be saved with no providers assigned.
- Live updates and rate limits are held in memory, so they do not span multiple or serverless instances.
- Services, pools and provider names are hard-coded to match the seed data.
- Quotas do not reset on a schedule; something has to call the webhook.
