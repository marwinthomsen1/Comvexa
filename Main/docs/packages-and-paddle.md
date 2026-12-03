# Packages, launch gift and Paddle Billing

## Package structure

All prices are USD; tax is shown by Paddle checkout. The pricing configuration is in `src/lib/billing/plans.js`.

| Package | Monthly | Yearly (paid upfront) | Access |
| --- | --- | --- | --- |
| Free | $0 | $0 | Core editor, templates/photos/music, Docs/Sheets/charts/QR, PNG/JPG/PDF, 720p video, personal boards and planner |
| Plus | $2.99 | $24.99 | Free plus brand kits, bulk generation, background tools, resize, PDF/SVG import, PowerPoint output and 1080p export |
| Studio | $4.99 | $39.99 | Plus plus AI writing, shared boards, website publishing and test-email delivery |

Yearly billing saves $10.89 on Plus (about 30%) and $19.89 on Studio (about 33%) compared with twelve monthly payments. Online services require their separately configured providers. Existing project/media/page limits and daily AI/email/publishing budgets apply to every package. "Everything unlocked" means Studio feature access, not unlimited storage/provider consumption or features that are not implemented.

## Launch gift

The first 1,000 eligible **email-confirmed accounts** processed after this migration receive Studio for three calendar months; previously granted one-year gifts retain their original expiry. New accounts are processed by database triggers on creation/confirmation. Existing verified accounts can qualify when their membership is first initialized. Unconfirmed signups do not consume seats. Choosing a package does not reserve a seat.

A single locked Postgres counter assigns unique positions 1–1,000. Grants are idempotent; revisiting, logging in, metadata updates and choosing another package cannot extend a gift or consume another seat. Deleted accounts do not recycle positions. A minimal grant ledger retains the original account UUID, position and grant time. Consider this retention in the account-deletion policy before public launch.

All selected plans qualify. A gift overrides paid-tier feature access until `founder_ends_at`. Membership and SQL checks evaluate expiry at request time, so no cron is required. After expiry access returns to Free unless a separately verified paid subscription is active. A preference is not a subscription. The checkout endpoint refuses to charge during an active gift. No card, zero-price Paddle subscription, hidden conversion or automatic paid enrollment is created for the gift.

## Activation status and setup

The code and migration are prepared and locally tested. Existing live Paddle products/prices were checked against the advertised amounts. The existing client token, four live price IDs and a new scoped live server API key are saved in ignored `.env.local`; all four prices were verified through the Paddle API. The key has Paddle’s 90-day expiry (March 2, 2027) and is marked rotatable; schedule replacement before expiry. Permissions are prices read, transactions read/write (Paddle requires read with write), and customer portal sessions write. No subscription or payment was created.

**Hosted activation is incomplete:** the Supabase server credential and webhook secret are absent, no hosted migration was applied, and the public sites return 404 for `/api/plans`. Billing remains disabled. The approved domains `comvexa.net`, `comvexa.xyz` and `comvexa.vercel.app` respond with HTTP 200, but that does not establish that the new billing implementation is deployed. Hosting access is required to deploy this version and configure its production runtime variables.

1. In the verified Comvexa Supabase project, apply the existing migrations in filename order, including the optional beta-service schema before `202612020002_memberships.sql`. Never apply them to the old Comvexa project. The new migration creates the membership tables, counter, auth triggers, RPCs and service permission guards. It can be applied without optional service tables; if optional beta migrations are installed later, install equivalent guards before enabling those services.
2. Set `COMVEXA_MEMBERSHIPS_ENABLED=true`. Verify `/api/plans` returns a real offer and `/api/membership` returns the signed-in user's grant. Keep the launch gift `enabled` flag false in `launch_offer` until the intended launch if necessary; it defaults true when this migration is installed. Disabling new claims does not revoke existing gifts. Never reset the counter or delete grant records to manufacture availability.
3. In **Paddle Billing** (not Classic), create two products (Plus, Studio) and four recurring USD prices: 299 cents/month, 2499 cents/year, 499 cents/month, 3999 cents/year. Frequency must be 1, with no Paddle trial. The app checks the configured price against its advertised amount/currency/cycle before creating a transaction. Do not reuse/archive/modify old live prices without reviewing existing subscriptions. Keep these four price IDs stable for existing subscriptions.
4. Configure the matching sandbox client token, server API key, four price IDs and webhook secret in the environment variables documented in `.env.example`. Configure `COMVEXA_SUPABASE_SECRET_KEY` only on the server for authenticated billing writes; when an existing server-only `SUPABASE_SERVICE_ROLE_KEY` is already configured, Comvexa safely uses it instead. Ordinary account operations keep using the publishable key. Never paste server secrets into browser code or expose them through a `NEXT_PUBLIC_` variable.
5. Set Paddle's approved default payment-link URL to the canonical site's `/dashboard/billing` route. Configure the notification endpoint as `https://YOUR_APPROVED_DOMAIN/api/billing/webhook`. Subscribe to subscription created, updated, activated, trialing, past_due, paused, resumed and canceled events. Subscription creation carries the original transaction ID; later events use the stored owner linkage. Only subscriptions originating in a checkout created by this app can provision access.
6. Set `PADDLE_ENVIRONMENT=sandbox`, `COMVEXA_BILLING_ENABLED=true` and test checkout with Paddle's sandbox data. Test confirmed payment, renewal, expiry, past-due, cancellation, failed checkout, duplicate/reordered webhook delivery and portal access with real sandbox events. Do not enable production until merchant/domain approval and sandbox acceptance are complete. Configure refund/tax/customer-support policies in Paddle before launch; automatic adjustment/refund-event workflows are outside this initial integration.
7. For production, use production products/prices, live client token, API key and notification-destination secret, with `PADDLE_ENVIRONMENT=production`. Confirm the real business currency, taxes and customer-facing terms with the account owner. No real checkout is completed by the coding agent.

If setup is incomplete the app shows unavailable checkout/offer status, never a fabricated remaining count or a fake subscription. The signup still records the selected package and interval in auth metadata. Core account work remains available; paid tools fail closed until trusted membership information is available.

## Trust boundaries

Signup metadata and `/api/membership` can update only preferences. Founder access comes from the database; paid access comes from signed Paddle subscription events. The raw webhook body is bounded and verified with HMAC-SHA256, constant-time signature comparison and the documented five-second timestamp tolerance. The event ledger is idempotent; `occurred_at` protects against older events and historical subscriptions cannot overwrite a replacement subscription. Browser checkout-completed events only request a fresh server read.

Owner-only row policies protect membership reads; clients cannot write grant, payment or checkout records. Online service requests check membership in their server routes and again in guarded SQL RPCs/publishing policies. Unpublishing, revoking sharing and existing record reads remain possible after expiry. Client-only editor tools have UI entitlement gates; downloaded client code is not a DRM boundary. The API/database are the enforcement boundary for hosted services. Plan-provider failures do not delete artwork.

## Evidence

Local PGlite tests exercise the 1,000-seat boundary, repeat claims, metadata forgery, verified-email eligibility, yearly duration, deleted users, expired gifts, owner-only records, guarded service calls, trusted checkout binding, duplicate/older/historical subscription events and package preferences without paid access. Unit tests cover tier access, expiry, signature tampering/replay/rotation and wrong checkout prices. Browser checks confirmed the required signup selection, monthly/yearly prices, continuation to registration and preserved selection when going back. No account or payment was submitted during browser testing.

Primary implementation references: [Supabase user management](https://supabase.com/docs/guides/auth/managing-user-data), [Paddle signatures](https://developer.paddle.com/webhooks/about/signature-verification/), [transaction checkout](https://developer.paddle.com/build/transactions/pass-transaction-checkout/), [subscription provisioning](https://developer.paddle.com/build/subscriptions/provision-access-webhooks/) and [customer portal](https://developer.paddle.com/build/customers/integrate-customer-portal/).
