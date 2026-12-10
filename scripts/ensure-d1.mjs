#!/usr/bin/env node
// Ensures the remote D1 database named in wrangler.jsonc exists before the
// migrations run. wrangler resolves the binding by database_name (no
// database_id needed) and `wrangler deploy` creates missing databases, but
// `wrangler d1 migrations apply --remote` cannot — so on a fresh account this
// creates the database first. Idempotent: a no-op when it already exists.
// Usage: node scripts/ensure-d1.mjs [database-name]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const shell = process.platform === 'win32';
const wrangler = (args, opts = {}) =>
  execFileSync('npx', ['wrangler', ...args], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    shell,
    ...opts,
  });

const config = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
const name = process.argv[2] ?? config.match(/"database_name"\s*:\s*"([^"]+)"/)?.[1];
if (!name) {
  console.error("ensure-d1: no database_name found in wrangler.jsonc — nothing to check.");
  process.exit(1);
}

let out;
try {
  out = wrangler(['d1', 'list', '--json']);
} catch (e) {
  console.error(
    `ensure-d1: could not list D1 databases (${e?.stderr?.trim() || e?.message || e}).\n` +
      '  Are you authenticated? Run `wrangler login`, or set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID.'
  );
  process.exit(1);
}

let databases;
try {
  databases = JSON.parse(out);
} catch {
  // Tolerate a notice printed before the JSON payload.
  const start = out.indexOf('[');
  const end = out.lastIndexOf(']');
  if (start < 0 || end <= start) {
    console.error(`ensure-d1: unexpected \`wrangler d1 list --json\` output:\n${out}`);
    process.exit(1);
  }
  databases = JSON.parse(out.slice(start, end + 1));
}

if (databases.some((db) => db.name === name)) {
  console.log(`ensure-d1: D1 database '${name}' already exists`);
  process.exit(0);
}

console.log(`ensure-d1: creating D1 database '${name}'...`);
wrangler(['d1', 'create', name], { stdio: ['ignore', 'inherit', 'inherit'] });
