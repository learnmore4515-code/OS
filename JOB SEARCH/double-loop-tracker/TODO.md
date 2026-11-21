# Stage 3 Production Readiness Fixes

## Priority 1: Email Delivery Execution Path
- [ ] Create `/api/cron/process-email-queue` endpoint that calls both `process_due_reminders()` and `processEmailQueue()`
- [ ] Configure Vercel Cron via `vercel.json` to run every 5 minutes
- [ ] Remove pg_cron scheduling (commented in migration 003)
- [ ] Verify the complete path: pg_cron/Vercel Cron → SQL (schedule) → TypeScript (send) → Resend → Webhook → DB update

## Priority 2: Portal Header Spoofing Fix
- [ ] Fix `src/middleware.ts` - strip incoming `x-portal-token` header before setting from cookie
- [ ] Add test demonstrating forged header cannot impersonate another user

## Priority 3: Secure Document Storage
- [ ] Create new migration `005_storage_policies.sql` with executable storage policies
- [ ] Verify client upload, authorized download, cross-deal access denial, broker access

## Priority 4: Resend Webhook HMAC Verification
- [ ] Update `/api/webhooks/resend/route.ts` to use official Resend verification (svix)
- [ ] Add timestamp/replay protection
- [ ] Reject invalid signatures

## Priority 5: Duplicate Prevention with Idempotency Keys
- [ ] Add deterministic idempotency key per reminder email (passed to Resend)
- [ ] Handle crash-after-send: check if already sent before sending
- [ ] Use `resend_id` as idempotency key

## Priority 6: Correct Retry Behavior
- [ ] Only retry transient failures (failed, not bounced/complained)
- [ ] Preserve error details and retry history
- [ ] Prevent duplicate sends on retry

## Priority 7: Tests
- [ ] Email queue processing test
- [ ] Duplicate worker execution test
- [ ] Crash-after-send recovery test
- [ ] Forged portal headers test
- [ ] Cross-deal access test
- [ ] Storage authorization test
- [ ] Invalid webhook signatures test
- [ ] Duplicate webhook events test
- [ ] Client/underwriter reminder independence test
- [ ] Run build, type-check, and tests

## Deployment Settings to Configure Manually
- [ ] Supabase: pg_cron extension + job (or Vercel Cron)
- [ ] Supabase: Storage bucket policies
- [ ] Resend: Webhook URL + signing secret
- [ ] Vercel: Environment variables
