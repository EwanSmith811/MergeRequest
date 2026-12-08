# Neon setup

Connect a dedicated Neon database to the Vercel project with Neon Auth enabled. Use separate databases or isolated Neon branches for production and previews. Set the exact site origin for each environment in Neon Auth’s trusted domains.

The server uses the integration’s `DATABASE_URL` and `NEON_AUTH_BASE_URL`. Generate independent random values of at least 32 characters for `NEON_AUTH_COOKIE_SECRET` and `DEMO_COOKIE_SECRET` in each environment. Keep these and all connection strings on the server. Locally, use an ignored `.env.local` containing development credentials.

Run `npm run db:migrate` on each new database. The command applies pending SQL files in one transaction. The application queries Postgres on the server. Application tables have row-level security enabled and grant no access policies to browser clients. Photo and voice uploads go through authenticated routes and are stored in Postgres. Each file is limited to 4 MiB.

## Start with demo data

Run `npm run seed` after migration. It fills missing demo profiles and scenarios and preserves existing rows.

## Restore a Supabase SQL backup

Run `npm run db:restore -- /absolute/path/to/backup.gz` after migration and before seeding. The restore requires empty application tables. It copies the named application tables in dependency order, verifies row counts, and reserves the existing verified email identities in managed Neon Auth with the same IDs. A failed import rolls back. Unsupported account states, including MFA, require individual review.

Migrated members choose **Forgot password?** on the sign-in page and enter the code from their email to choose a new password. Existing sessions expire. The SQL backup contains storage metadata. Recover any referenced legacy uploads separately from the original object files. Generated speech is disposable and can be regenerated.

## Database regression test

Set `TEST_DATABASE_URL` to a migrated test database and run `npm test`. The integration test creates its own users and scenario, exercises profile edits, practice, intros and messaging, and removes its fixtures.
