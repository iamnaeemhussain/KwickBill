import { env, exports } from 'cloudflare:workers';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  createClient,
  createInvoice,
  deleteLogo,
  getInvoice,
  getLogo,
  markInvoiceSent,
  setLogo,
} from '../src/db/queries';

const DB = env.DB;

// Minimal valid 1x1 PNG.
const PNG_1X1 = Uint8Array.from(
  atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='),
  (c) => c.charCodeAt(0)
);

beforeEach(async () => {
  await deleteLogo(DB);
});

describe('uploaded logo', () => {
  it('round-trips bytes and mime through D1', async () => {
    await setLogo(DB, PNG_1X1, 'image/png');
    const logo = await getLogo(DB);
    expect(logo?.mime).toBe('image/png');
    expect(logo?.bytes.length).toBe(PNG_1X1.length);
    expect([...logo!.bytes.slice(0, 4)]).toEqual([...PNG_1X1.slice(0, 4)]); // PNG magic
  });

  it('replaces the previous logo on re-upload', async () => {
    await setLogo(DB, PNG_1X1, 'image/png');
    await setLogo(DB, PNG_1X1.slice(0, 20), 'image/jpeg');
    const logo = await getLogo(DB);
    expect(logo?.mime).toBe('image/jpeg');
    expect(logo?.bytes.length).toBe(20);
  });

  it('serves /logo publicly with the right headers, 404 when absent', async () => {
    expect((await exports.default.fetch(new Request('https://invoice.test/logo'))).status).toBe(404);

    await setLogo(DB, PNG_1X1, 'image/png');
    const res = await exports.default.fetch(new Request('https://invoice.test/logo'));
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('image/png');
    expect(res.headers.get('Cache-Control')).toContain('public');
    expect(new Uint8Array(await res.arrayBuffer()).length).toBe(PNG_1X1.length);
  });
});

async function seedSentInvoice(): Promise<string> {
  const clientId = await createClient(DB, {
    name: 'Acme',
    email: 'ap@acme.test',
    address: null,
    default_rate_cents: null,
    payment_terms_days: null,
  });
  const id = await createInvoice(DB, {
    client_id: clientId,
    issue_date: '2026-07-01',
    due_date: '2026-07-10',
    subject: 'Test',
    notes: null,
    items: [{ description: 'Work', quantity: 1, unit_price_cents: 10000 }],
  });
  await markInvoiceSent(DB, id);
  return (await getInvoice(DB, id))!.public_token;
}

describe('logo on client-facing pages', () => {
  it('renders the uploaded logo on the pay page and the print view', async () => {
    const token = await seedSentInvoice();
    await setLogo(DB, PNG_1X1, 'image/png');

    const pay = await exports.default.fetch(new Request(`https://invoice.test/pay/${token}`));
    expect(pay.status).toBe(200);
    expect(await pay.text()).toContain('src="/logo"');

    const print = await exports.default.fetch(
      new Request(`https://invoice.test/pay/${token}/print`)
    );
    expect(print.status).toBe(200);
    expect(await print.text()).toContain('src="/logo"');
  });

  it('falls back to the settings logo URL when nothing is uploaded', async () => {
    const token = await seedSentInvoice();
    await DB.prepare('UPDATE settings SET logo_url = ?')
      .bind('https://cdn.example.com/logo.png')
      .run();

    const pay = await exports.default.fetch(new Request(`https://invoice.test/pay/${token}`));
    expect(await pay.text()).toContain('src="https://cdn.example.com/logo.png"');
  });

  it('renders no logo image when neither source is set', async () => {
    const token = await seedSentInvoice();
    await DB.prepare('UPDATE settings SET logo_url = NULL').run();

    const pay = await exports.default.fetch(new Request(`https://invoice.test/pay/${token}`));
    const html = await pay.text();
    expect(html).not.toContain('class="page-logo"');
    expect(html).not.toContain('class="biz-logo"');
  });
});
