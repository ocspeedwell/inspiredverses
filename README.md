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
- /contact: email-app based partnership enquiry
- /privacy: initial disclosure and policy checklist
## Donations
`NEXT_PUBLIC_DONATIONS_ENABLED=true` **must not be set** until the organisation, receiving account, merchant compliance, tax / charity claims, privacy and financial reconciliation are reviewed. Configure `PAYSTACK_SECRET_KEY` server-side and `NEXT_PUBLIC_SITE_URL` before enabling. Initial flow supports only NGN, one-time donations. The callback verifies transaction status through Paystack, but **does not provide durable financial ledger, webhook verification, or receipts**. Before live payments add signed Paystack webhooks, a persistent transaction ledger, reconciliation, duplicate protection, reporting, finance roles and a refund policy. Do not use an unrelated merchant account without disclosure and processor approval.
## Important content notes
Programme descriptions express charitable intentions, not completed activities. Project photographs are illustrative. Publication and event inventory, titles and availability must be verified before sale. The contact email `hello@inspiredverses.org` is a placeholder and should be replaced with a verified monitored address before launch. Remove or replace external Unsplash images with owned or appropriately licensed assets before production.
## Roadmap
1. Confirm legal organisation name, board and banking / compliance.
2. Configure database (Postgres), authenticated admin and editorial CMS.
3. Implement durable donation accounting, Paystack webhooks, receipts and transparency reporting.
4. Add a proper shop checkout and fulfilment, inventory and digital download protection.
5. Add newsletter with double opt-in, CRM, volunteer registration and consent tracking.
6. Add editorial workflow, sermons with reuse permissions and impact stories with documented evidence.
