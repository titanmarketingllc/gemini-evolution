# One-message Resend diagnostic — owner-approved, preview only
Scope: one fixed test email to Drew@tablerockstudios.com from Gemini Evolution <updates@tablerockstudios.com>, reply-to Drew@tablerockstudios.com. Subject and plain-text body are pinned in server code and cannot be overridden. This is NOT a customer receipt sender, CRM contact import, newsletter enrollment, or production mail dispatcher.
 
**No key or token created in this change, no actual send performed.** Root/owner must verify Resend domain tablerockstudios.com and create a sending-only domain-restricted key in authorized secure dashboard. Never paste secrets into chat, repository, logs or URL. Configure only this exact branch's Preview target, not global Preview/Production/Development.
 
The root existing Vercel Authentication/protection remains first boundary. Because historical shared preview access may exist, an additional short-lived operator header token is required; it is not an ongoing account credential, must be generated securely by root, and removed after the one test. In Preview-only env scope for launch/vip-album-fixture-dec31:
- RESEND_API_KEY: sending-only tablerockstudios.com restriction, server-side only.
- RESEND_TEST_ENABLED=true (unset/false otherwise).
- RESEND_TEST_COMMIT_SHA: exact approved current diagnostic branch SHA.
- RESEND_TEST_EXPIRES_AT: ISO UTC timestamp at most 1 hour ahead (allow rebuild time).
- RESEND_TEST_TOKEN: temporary random 32+ byte header token, server-side only. Do not persist after test.
 
Redeploy protected branch exact SHA. Confirm VERCEL_ENV=preview, VERCEL_GIT_COMMIT_REF matches, VERCEL_GIT_COMMIT_SHA exact, and exact deployment hostname (VERCEL_URL). No preview share link needed; use the caller's existing Vercel Authentication. Verify key is sending-only and domain restricted before arming. Run a single POST to /api/vip/resend-diagnostic on exact deployment URL with Origin header equal to that exact https preview origin and x-gemini-test-token from secure environment; empty body, no query. No requests to production or custom artist domain.
 
Fixed provider idempotency key gemini-evolution/preview-transactional-test/2027-01-01/v1. Resend's provider dedup window is 24h; the temporary gate permits at most a 1h window. A non-2xx or timeout is NOT proof no email was accepted. If outcome unknown, inspect Resend accepted-event metadata and Drew's inbox first; do not auto-retry. A 200 reports accepted message ID, not delivery. Root should verify provider receipt/inbox delivery without clicking external mail content, then disarm by removing all RESEND_TEST_* variables and removing key from temporary diagnostic env or keeping only if independently authorized for future use. Never rearm after the one test; no automated retries or duplicate sends. No customer data, payment or newsletter involved.
 
Sources: https://resend.com/docs/dashboard/emails/idempotency-keys (provider retention/dedup), https://resend.com/docs/api-reference/emails/send-email (send API). No actual provider test has been performed by this branch.

Optional manual owner page on exact protected deployment `/vip/resend-diagnostic` is 404 outside PR9 Preview and shows no form if disarmed. When armed, use Vercel-authenticated exact deployment URL, enter temporary token privately, check one-test confirmation and click once. Token clears, button is disabled after any attempt, and no automatic retry. The page imports no provider sender; actual API still verifies exact preview Origin, commit, branch, expiry, token and empty body. Do not open a public share link to expose the diagnostic.
