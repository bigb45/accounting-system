# Deployment and Database Strategy

## Recommended Choices

Use one of these paths:

| Use case | Recommendation |
| --- | --- |
| Single clinic machine / LAN | Local PostgreSQL with Docker Compose or Postgres.app, plus nightly backups |
| Public URL / Vercel | Vercel plus hosted PostgreSQL such as Supabase or Neon |
| Cloud backup with desktop primary | Local PostgreSQL plus scheduled `pg_dump` copied off-machine |

## Supabase

Supabase is worth using if the app is deployed to Vercel or another cloud host. Use Supabase as hosted PostgreSQL through Prisma. Do not rewrite the app to use `@supabase/supabase-js`; Prisma already owns the data layer.

For serverless deployments:

- Use the Supabase transaction pooler URL for `DATABASE_URL`.
- Run migrations from CI or your machine with a direct database URL if pooler migrations fail.
- Keep `BASIC_AUTH_PASSWORD` set until a full user/auth system exists.

## Desktop / Local App Mode

This app can run like a local desktop/LAN app:

```bash
docker compose up -d postgres
npm run db:migrate:deploy
npm run build
npm run start
```

Then open `http://localhost:3000` on the machine. If other devices on the LAN need access, use the machine's local IP and keep Basic Auth enabled.

## Production Checklist

- `BASIC_AUTH_PASSWORD` is set.
- `DATABASE_URL` points at the production database, not a dev/test database.
- `npm run db:migrate:deploy` succeeds.
- `npm run build` succeeds.
- `npm run test:ci` succeeds.
- `npm run test:e2e` succeeds against staging.
- Load tests meet thresholds on a staging or production-like database.
- Backups are configured and restore-tested.
