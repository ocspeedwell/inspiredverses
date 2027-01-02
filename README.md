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
- /admin: invitation-only Mission Control Centre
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
- The former shared-key administrator route is retired. The Mission Control Centre uses named accounts, mandatory authenticator enrolment, role-gated data and administrative activity records. Test and live registers are explicitly separated.
- `/stewardship` communicates the planned financial reporting approach. There are no invented numbers.
- Contact no longer sends visitor data to a guessed email address. The mailto placeholder has been removed.


## Mission Control Centre (v3)
1. Apply `001_foundation.sql` followed by `002_mission_control.sql` on an isolated development branch, verify, then apply to the intended production database. Never seed real staff or donor details in preview branches. The Better Auth schema is pinned to the app's Better Auth version and plugin settings; review migrations before changing the dependency.
2. Configure server-side `ADMIN_SESSION_SECRET` (at least 32 high-entropy characters), `RATE_LIMIT_SALT`, `DATABASE_URL` and `ADMIN_ENABLED=true`. Use the canonical site origin; optionally set `ADMIN_BASE_URL` explicitly. Keep preview administration disabled unless it is isolated and intentionally configured.
3. For first owner activation, set `ADMIN_OWNER_EMAIL` and a private, random `ADMIN_BOOTSTRAP_TOKEN` of at least 32 characters in Vercel production settings and redeploy. Do not put passwords, secret tokens or payment keys into chat or version control. Open /admin?activate=owner, privately enter the configured email and token, choose a strong password, then sign in and enrol a TOTP authenticator. Save recovery codes in a password manager. Sign out and sign in again with a new code. Remove the bootstrap token from Vercel after activation and redeploy.
4. Owner invites named finance, programme or independent reviewer staff from Staff & access. Share the expiring single-use invitation code privately; no automated invitation email or public registration is offered. Each staff member sets their own password and authenticator. Owner can revoke or restore staff access; existing staff sessions are revoked.
5. Roles: owner manages staff, donations, enquiries and activity; finance accesses donor register and exports; programmes handles enquiry states; independent reviewer sees aggregates and administrative activity, not individual donation or enquiry details. Data is checked server-side and not merely hidden in the interface. Exports omit donor names and emails.
6. No public registration, trusted-device bypass or public password recovery is enabled. Keep the recovery codes secure. Account recovery, password changes, invitation delivery and production monitoring still need an approved operational process. Public donation and enquiry collection remain disabled pending verification and approval.


## Inspired Verses Daily (v4)
- Apply `003_articles.sql` after the foundation and Mission Control Centre migrations. The public homepage falls back to the existing short reflections until new articles are published.
- The owner opens `/admin?tab=articles` after completing named-account activation and two-factor authentication. Write the title, summary, byline, topic, optional Scripture reference and plain-text article. Save a draft, publish immediately, or choose a future publication time in West Africa Time. Use a blank line between paragraphs.
- Published articles appear at the top of the homepage and in `/inspiration`, with a shareable URL, reading time, article metadata, search and topic filters. Scheduled articles become public at their specified time (allow up to one minute for revalidation). Drafts and unpublished articles are never returned by public article queries.
- Only the owner can create or edit articles, and changes are recorded in the staff activity log. Article URLs are unique and remain fixed once saved. Uploaded images, rich-text formatting and email subscriptions are not part of this release.

## Enquiry launch
Production `ENQUIRIES_ENABLED=true` enables submissions on the canonical origin only. Monitor the owner or programmes inbox in Mission Control Centre; submission does not automatically send email. Review enquiries after 12 months, retaining active or legally required records; the owner can close and explicitly remove records in the Enquiries tab. Expired enquiry-only rate-limit keys are cleared on successful submissions. Live payment configuration remains unchanged.

## Enquiry email notifications
Apply `005_enquiry_notifications.sql` to the intended database. Verify `notify.inspiredverses.com` as a sending domain in Resend, add a domain-restricted sending-only `RESEND_API_KEY` in Vercel production, and set `ENQUIRY_EMAILS_ENABLED=true` only after verification. Do not change the parent domain's Cloudflare incoming MX records. The sender is notifications@notify.inspiredverses.com and Reply-To is hello@inspiredverses.com. Two messages per submission, limited to 45 submissions per UTC day to protect the free sending allowance. If the provider fails, the saved enquiry remains available. The register reports API acceptance, not delivery confirmation. Existing enquiries are not automatically emailed retroactively.
