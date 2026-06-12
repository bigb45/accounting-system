# Accounting System

Arabic RTL clinic accounting app built with Next.js, Prisma, and PostgreSQL.

## Quick Start

1. Copy environment variables:

   ```bash
   cp .env.example .env
   ```

2. Start local Postgres:

   ```bash
   docker compose up -d postgres
   ```

3. Install and migrate:

   ```bash
   npm install
   npm run db:migrate
   npm run db:seed
   ```

4. Run the app:

   ```bash
   npm run dev
   ```

## Production Notes

- Set `AUTH_PASSWORD` and `AUTH_SECRET` before deploying publicly. Production requests return `503` until `AUTH_PASSWORD` is configured.
- Sign in at `/login` — the same page works in every browser (no native Basic Auth popup).
- Use `npm run db:migrate:deploy` during deployment to apply committed migrations.
- Keep Prisma in the app. If deploying to Vercel, use Supabase, Neon, Railway, or another hosted PostgreSQL provider through `DATABASE_URL`.
- For Vercel plus Supabase, use the Supabase pooler URL for runtime connections. Use the direct database URL for migrations outside serverless if needed.

## Testing

```bash
npm run test:ci
npm run test:e2e
```

E2E and integration tests refuse to reset the database unless `NODE_ENV=test` and `DATABASE_URL` points to localhost, `127.0.0.1`, or a URL containing `test`.

For the provided test database:

```bash
docker compose up -d postgres-test
DATABASE_URL="postgresql://accounting:accounting@localhost:5433/accounting_test?schema=public" npm run db:migrate:deploy
DATABASE_URL="postgresql://accounting:accounting@localhost:5433/accounting_test?schema=public" npm run test:ci
DATABASE_URL="postgresql://accounting:accounting@localhost:5433/accounting_test?schema=public" npm run test:e2e
```

## Load Testing

Seed a large local/test database:

```bash
DATABASE_URL="postgresql://accounting:accounting@localhost:5433/accounting_test?schema=public" npm run test:load:seed
```

Run read/export load tests against a production-mode local server:

```bash
npm run build
npm run start
BASE_URL="http://127.0.0.1:3000" npm run test:load
BASE_URL="http://127.0.0.1:3000" npm run test:load:export
```

Payment race testing requires `QA_API_TOKEN` and the race invoice ID printed by `npm run test:load:seed`:

```bash
QA_API_TOKEN="replace-me" BASE_URL="http://127.0.0.1:3000" INVOICE_ID="race_invoice_id" npm run test:load:payment-race
```

## Backup

For local/desktop deployment, run a nightly `pg_dump` and store the dump off the machine. See `docs/backup.md`.
