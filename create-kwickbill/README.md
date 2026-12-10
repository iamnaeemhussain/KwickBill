# create-kwickbill

Scaffold a self-hosted [KwickBill](https://github.com/iamnaeemhussain/KwickBill) deployment — minimal
single-business invoicing that runs entirely on Cloudflare (Workers, D1, Stripe & PayPal
hosted checkout, PDF invoices, payment reminders).

```sh
npm create kwickbill            # scaffolds into ./kwickbill
npm create kwickbill my-books   # or pick a directory
```

Downloads the latest KwickBill, installs dependencies, starts a fresh git history, and prints
the two-step deploy (set an admin password, `npm run deploy` — which creates the D1 database).

No dependencies; needs Node 18+ and `tar` (preinstalled on macOS, Linux, and Windows 10+).

Full setup — payments, email, Cloudflare Access, custom domains, staging:
https://github.com/iamnaeemhussain/KwickBill#setup
