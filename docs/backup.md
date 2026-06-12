# Backup Runbook

For a local/desktop deployment, PostgreSQL is the source of truth. Back up the database every night and copy the dump off the machine.

## Manual Backup

```bash
mkdir -p backups
pg_dump "$DATABASE_URL" --format=custom --file="backups/accounting-$(date +%Y%m%d-%H%M%S).dump"
```

## Restore Test

Always test restores into a separate database:

```bash
createdb accounting_restore_test
pg_restore --dbname="postgresql://accounting:accounting@localhost:5432/accounting_restore_test" backups/accounting-latest.dump
```

## Suggested Desktop Schedule

Add a nightly job that:

1. Runs `pg_dump`.
2. Keeps at least 14 daily backups.
3. Copies the latest dump to an external drive, cloud storage, or another machine.
4. Sends a visible failure notification if the backup command fails.

## Supabase / Hosted Postgres

If production uses Supabase, keep provider backups enabled and still export occasional manual dumps before major schema changes.
