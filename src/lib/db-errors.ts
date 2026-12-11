/**
 * Recognizes D1 "schema was never applied" failures (missing tables or
 * columns). They happen when the Worker is deployed without the migration
 * step — `wrangler deploy` auto-creates the database but only `npm run deploy`
 * (or `npm run db:migrate:remote`) applies `migrations/`. The error handler
 * shows setup instructions for these instead of a generic 500.
 */
export function isSchemaMissingError(err: unknown): boolean {
  const text = err instanceof Error ? `${err.name}: ${err.message}` : String(err ?? '');
  return /no such (table|column)|migration not applied/i.test(text);
}
