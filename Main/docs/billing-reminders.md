# Subscription emails

Paddle sends payment receipts and subscription confirmations to its buyer email. It sends renewal reminders only in certain locations and for billing periods of at least six months, so Comvexa also sends a reminder for monthly renewals up to three days ahead and yearly renewals up to seven days ahead. A customer may therefore receive both Comvexa's reminder and a legally required reminder from Paddle. The launch gift does not create a subscription or trigger a charge reminder.

To enable Comvexa reminders:

1. Apply `supabase/migrations/202612030001_billing_reminders.sql` to the existing Supabase project.
2. Configure the existing production Paddle and Supabase server credentials, `RESEND_API_KEY`, a verified `COMVEXA_BILLING_EMAIL_FROM` (or `COMVEXA_EMAIL_FROM`), an HTTPS `COMVEXA_PUBLIC_URL`, and a random `CRON_SECRET` of at least 32 characters in Vercel. Redeploy so the schedule in `vercel.json` is registered.
3. Verify in Paddle sandbox with a test subscription and check Vercel cron logs and the recipient's inbox. Vercel cron runs daily at 09:00 UTC. The handler verifies the current subscription with Paddle before sending and skips scheduled changes.

The database claims each subscription and renewal date once. Resend's idempotency key protects retries for 24 hours. If a send or database acknowledgement is uncertain, an authorized retry can reclaim it after 15 minutes and within 23 hours. Older unconfirmed claims need operator review against Resend's delivery logs before clearing them; they are not automatically resent after the provider's idempotency window. Monitor failed cron invocations and the `billing_reminders` table for unconfirmed claims. Never clear a claim until delivery has been checked.
