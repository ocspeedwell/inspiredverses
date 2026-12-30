# Inspired Verses International
A mission-first Next.js website for Gospel outreach, humanitarian initiatives, inspiring content and sustainable income.
## Start locally
```bash
npm install
npm run dev
```
Set the environment values in `.env.local` based on `.env.example`.
## Pages
- / and /about: vision and founding history
- /projects and /projects/[slug]: Project Freeman, Redemption Wings and Harmony Shelters
- /inspiration: Christian reflection and original teaching
- /shop: books, courses and event enquiries, no payment checkout yet
- /give: donations, disabled by default
- /contact: consent-based partnership enquiry (closed by default)
- /privacy: initial disclosure and policy checklist
## Donations
`NEXT_PUBLIC_DONATIONS_ENABLED=true` **must not be set** until the organisation, receiving account, merchant compliance, tax / charity claims, privacy and financial reconciliation are reviewed. Configure `PAYSTACK_SECRET_KEY` server-side and `NEXT_PUBLIC_SITE_URL` before enabling. Initial flow supports only NGN, one-time TEST donations. Live API keys are rejected. The v2 callback and webhook verify test transactions against the durable ledger. Before live payments add refund/dispute handling, settlement reconciliation, receipt delivery, finance roles and a refund policy. Do not use an unrelated merchant account without disclosure and processor approval.
## Important content notes
Programme descriptions express charitable intentions, not completed activities. Project photographs are illustrative. Publication and event inventory, titles and availability must be verified before sale. Publish verified monitored contact information before launch. Remove or replace external Unsplash images with owned or appropriately licensed assets before production.
## Roadmap
1. Confirm legal organisation name, board and banking / compliance.
2. Configure database (Postgres), authenticated admin and editorial CMS.
3. Implement durable donation accounting, Paystack webhooks, receipts and transparency reporting.
4. Add a proper shop checkout and fulfilment, inventory and digital download protection.
5. Add newsletter with double opt-in, CRM, volunteer registration and consent tracking.
6. Add editorial workflow, sermons with reuse permissions and impact stories with documented evidence.

## Operational foundation (v2)
- Apply `db/migrations/001_foundation.sql` to a dedicated development database via a direct connection before testing.
- Configure a server-only `DATABASE_URL` for the application. NEVER use a public environment variable or commit a credential.
- The donation routes enforce a test-only Paystack key, unique local reference, amount/currency/mode/email comparison, and unique verified provider ID. Both callback and signed webhook converge on the same idempotent update. Use the current Paystack webhook signature documentation: https://paystack.com/docs/payments/webhooks/
- Test checkout is disabled by default. It intentionally rejects live secret keys. Add live-mode financial controls (refunds, disputes, settlement reconciliation, receipts, role-based access, monitoring, security review) before implementing live processing.
- The partner enquiry endpoint stores an enquiry only after consent. It is disabled until privacy/contact information and a review team are in place. Implement data retention and scheduled rate-limit bucket cleanup before opening public forms.
- `/admin` is a temporary read-only single-operator test dashboard. Set distinct random high-entropy `ADMIN_ACCESS_SECRET` and `ADMIN_SESSION_SECRET` under Vercel server-side settings, and `DATABASE_URL`. Before public data collection, replace shared access with named staff accounts, MFA, roles and audit logging. The dashboard filters all donation figures to test mode.
- `/stewardship` communicates the planned financial reporting approach. There are no invented numbers.
- Contact no longer sends visitor data to a guessed email address. The mailto placeholder has been removed.
