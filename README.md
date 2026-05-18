# Prowider — Mini Lead Distribution System

A Next.js full-stack application implementing a simplified lead generation and distribution platform.

## Live Demo

> Deploy to Vercel / Railway and add your live URL here.

## Tech Stack

| Layer      | Choice                    |
|------------|---------------------------|
| Frontend   | Next.js 16 (App Router)   |
| Database   | PostgreSQL                |
| ORM        | Prisma 7 (pg adapter)     |
| Real-time  | Server-Sent Events (SSE)  |
| Styling    | Tailwind CSS              |

## Setup Instructions

### 1. Clone & install

```bash
git clone https://github.com/Shree-svg/demo.git
cd demo
npm install
```

### 2. Environment

```bash
cp .env.example .env
# Edit .env and set DATABASE_URL to your PostgreSQL connection string
```

### 3. Database — migrate + seed

```bash
npx prisma db push          # creates tables from schema
npx prisma db seed          # inserts 3 services, 8 providers, allocation state
```

### 4. Run

```bash
npm run dev     # development
npm run build && npm start  # production
```

### Routes

| URL                   | Purpose                            |
|-----------------------|------------------------------------|
| `/`                   | Home / navigation                  |
| `/request-service`    | Public customer enquiry form       |
| `/dashboard`          | Real-time provider dashboard       |
| `/test-tools`         | Internal webhook & load testing    |

---

## Design Decisions

### Allocation Algorithm

Each lead must be assigned to **exactly 3 providers**:

1. **Mandatory providers** are assigned first (defined per service):
   - Service 1 → Provider 1 always gets the lead
   - Service 2 → Provider 5 always gets the lead
   - Service 3 → Providers 1 and 4 always get the lead

2. **Remaining slots** are filled by **persistent round-robin** over a fixed pool:
   - Service 1 pool: [2, 3, 4]
   - Service 2 pool: [6, 7, 8]
   - Service 3 pool: [2, 3, 5, 6, 7, 8]

   The `AllocationState` table stores a `lastIndex` pointer per service.
   On each new lead, the pointer advances through the full pool (skipping
   providers that have hit their monthly quota) and is saved back to the DB.
   This persists through server restarts and is truly fair over time.

### Concurrency Handling

The allocation transaction runs at `Serializable` isolation level **and** issues
a `SELECT … FOR UPDATE` on the `AllocationState` row for the given service.
This means concurrent requests for the same service serialize at the DB level —
they queue up, each seeing the latest pointer and the latest quota counts.
No in-memory locking is used, so this is safe across multiple server instances.

### Duplicate Lead Prevention

A PostgreSQL `UNIQUE(phone, serviceId)` constraint on the `Lead` table prevents
the same phone from submitting the same service twice. Prisma surfaces this as
error code `P2002`, which the API converts to a clear 409 response.
The constraint is enforced at the database level, not just in application code.

### Webhook Idempotency

`POST /api/webhook` requires an `idempotencyKey` in the body.
Before processing, the key is looked up in the `WebhookEvent` table.
If it already exists, the request returns 200 immediately with `idempotent: true` and
**no** quota reset is performed. The first successful call records the key (inside the
same transaction as the quota reset) so there is no race window.
