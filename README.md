# proj_c0a-s-mini
Tiny single-page static site: one index.html at repo root saying Hello World (plain HTML, no CSS, no JS). Also add scripts/db-user-report.js: a Node.js script using the `pg` package that produces a database user and access inventory report. IMPORTANT: run `npm install pg` in the repo root first and verify with `node -e "require('pg')"` before runni

## Database user report

1. Install the dependency: `npm install pg`
2. Smoke-test the install: `node -e "require('pg')"` (must exit 0)
3. Set these environment variables (names only; provide values through your environment, never commit them):
   - `APP_POSTGRES_SERVER`
   - `APP_POSTGRES_PORT`
   - `APP_POSTGRES_USER`
   - `APP_POSTGRES_PASSWORD`
   - `APP_POSTGRES_DB`
4. Run the report: `node scripts/db-user-report.js`

The script writes `db-user-report.json` at the repo root with these keys:

- `columns`: column metadata of the `"user"` table (name, type, nullability, position)
- `users`: up to 20 users (`id`, `email`, `is_system_admin`, `created_at`)
- `total_users`: total number of users, as a number
