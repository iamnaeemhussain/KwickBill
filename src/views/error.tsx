import { Layout } from './layout';

/**
 * Public 404 — no DB reads (bots hit this constantly) and no admin nav,
 * since most visitors are clients following a stale or mistyped pay link.
 */
export function NotFoundPage() {
  return (
    <Layout title="Page not found" variant="public">
      <div class="pay-card card error-card">
        <p class="error-code">404</p>
        <h1 class="error-title">This page doesn't exist</h1>
        <p class="error-note">
          The address may have been mistyped, or the link has expired. If you followed a payment
          link from an email, ask whoever sent the invoice for a fresh one.
        </p>
      </div>
    </Layout>
  );
}

/**
 * Migration guard — shown when a request hits a missing table/column: the
 * Worker is deployed but the D1 schema was never applied (the deploy ran
 * without `npm run deploy`, the step that migrates). Deliberately DB-free
 * (public Layout) since the database is exactly what's broken. Operator
 * instructions only — every page fails until this is fixed, so there is
 * nothing sensitive to hide.
 */
export function SchemaMissingPage() {
  return (
    <Layout title="Database setup required" variant="public">
      <div class="pay-card card error-card">
        <p class="error-code">Setup</p>
        <h1 class="error-title">The database schema hasn't been applied</h1>
        <p class="error-note">
          KwickBill is deployed, but its D1 database has no tables yet — the deployment that
          created the database ran without the migration step. Every page that reads data fails
          until the migrations run.
        </p>
        <p class="error-note">
          Fix it — either way takes a minute:
        </p>
        <p class="error-note">
          1. Cloudflare dashboard → Workers &amp; Pages → <code>kwickbill</code> → Settings →
          Build configuration → set the <strong>Deploy command</strong> to{' '}
          <code>npm run deploy</code>, then redeploy. That command creates the database if
          needed, applies the migrations, and deploys.
        </p>
        <p class="error-note">
          2. Or from a checkout of the repository: <code>npm run db:migrate:remote</code>.
        </p>
        <p class="error-note">
          Reload this page afterwards. You can confirm the state anytime at <code>/health</code>.
        </p>
      </div>
    </Layout>
  );
}
