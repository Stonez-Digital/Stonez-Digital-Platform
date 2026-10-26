# Contact Proxy Production Cutover Runbook

Status: **PREPARATION ONLY — NOT APPROVED FOR EXECUTION**

This runbook coordinates PR #20's same-origin contact proxy with the Supabase
`submit-contact` authentication guard. The deployed Supabase function was
last verified as version 11 and does not validate `X-Stonez-Contact-Proxy`.
A project secret by itself does not activate authentication until guarded
function code is deployed.

## Safety invariants

- Keep PR #20 open as a draft until the production deployment path, review, and
  rollback preparation are complete.
- Do not deploy the guarded Supabase function before the production frontend
  sends contact requests through the proxy. Doing so would break the current
  browser-to-Supabase contact form.
- Never put `CONTACT_PROXY_SECRET` in `VITE_*` variables, source code, CI
  logs, request logs, or a browser response.
- Use malformed `{}` requests and synthetic unauthorized requests for rejection
  tests. Do not send valid contact payloads during this rejection-only rollout.
- Do not change database schema, RLS, or production contact rows for this rollout.
- The proxy secret is a shared credential, not a substitute for Origin checks,
  Turnstile, rate limiting, or server-side validation.

## Verified deployment configuration (2026-10-26)

The live Cloudflare Pages project is `stonez-digital-platform`, hostname
`https://stonez-digital-platform.pages.dev`, connected to
`Stonez-Digital/Stonez-Digital-Platform` with production branch `main`,
build command `npm run build`, and output directory `dist`.

At inspection time:

- Canonical production Pages deployment: `22d470e8`, built from main commit
  `f586b4f0c5e2f6211f26f71997d16a528caba7bf`; the API reported
  `uses_functions: false` for this deployed production artifact.
- Latest PR preview deployment: `c81567c6`, built from branch commit
  `7d74da9bff83a6b7ed27ef86f820d08f78198236`; it reported
  `uses_functions: true` and has the PR preview alias.
- Production Pages runtime initially contained only the public `VITE_*`
  Supabase URL/key and Turnstile site key. After the six CI checks passed, the
  server-side `SUPABASE_URL` and `SUPABASE_ANON_KEY` were added to the
  production Pages project configuration as non-secret environment variables.
  This configuration update did not trigger a deployment. The production
  `CONTACT_PROXY_SECRET` is still not configured; do not deploy the proxy or
  guarded Supabase function until the same secret is securely synchronized to
  both production Pages and Supabase. No secret value is recorded here.
- Preview Pages configuration contains the server-side URL/key variables and a
  secret binding. Cloudflare masks secret values in API output; a masked value
  must not be interpreted as empty or as proof that a request can authenticate.
- `wrangler.jsonc` declares a Worker entry point and rate-limit binding, but the
  Git-connected Pages deployment settings above are not the same thing as a
  separately deployed Worker. Do not assume the `wrangler.jsonc` Worker or its
  bindings are running on the Pages production hostname.
- The Pages runtime's optional `CONTACT_RATE_LIMITER` binding has not been
  confirmed in the actual production Pages environment. Treat that edge limit
  as unavailable until the chosen deployment model supports and exposes it.
  Existing Supabase Turnstile and database rate limits must remain enabled.

**Deployment decision for this PR: use Git-connected Cloudflare Pages Functions**
for the existing `stonez-digital-platform.pages.dev` production hostname. The
PR already includes `functions/api/contact.ts` and an API catch-all, and the
Pages preview verifies that runtime. Do not migrate the public hostname to a
separately managed Worker as part of this change. The separate Wrangler Worker
build is not evidence that Pages production has the proxy route; only the
production Pages deployment can establish that.

The optional `CONTACT_RATE_LIMITER` binding is not a cutover prerequisite for
Pages. Keep Supabase Turnstile and database rate limiting enabled. Do not claim
the optional Pages edge limiter is active unless the actual Pages runtime
supports and exposes that binding.

## Phase 0 — preflight and change freeze

Record the current production Pages deployment ID/commit and deployed Supabase
function version. Preserve rollback references; do not copy secrets into the
record.

Confirm all of the following:

- [ ] PR head CI checks are green and PR #20 remains unmerged.
- [ ] The production contact form's current route and active deployment are
      documented; do not submit unnecessary real contact data.
- [x] Target deployment model selected: Git-connected Pages Functions on the
      existing production hostname. A separate Worker/custom-domain migration is
      out of scope for this PR.
- [ ] The Pages production environment can receive the required server-side
      bindings and secret without putting them in `VITE_*` variables.
- [ ] Do not depend on the optional `CONTACT_RATE_LIMITER` binding in Pages.
      Keep Supabase Turnstile and database rate limits enabled; verify them
      independently as part of acceptance.
- [ ] Preview-only settings/origins are not being treated as production settings.
- [ ] A high-entropy secret (at least 32 random bytes) is available in a secure
      operator session. Never print it. If its value is unavailable, generate a
      new secret and synchronize both endpoints during the planned window.

**Stop** if the required Pages production bindings or secret synchronization
cannot be confirmed. The deployment model is selected; production runtime
configuration and cutover remain unperformed. No production setting has been
changed as part of this preparation.

## Phase 1 — prepare production configuration (no deploy)

For the selected production Pages runtime, prepare these server-side values:

- `SUPABASE_URL=https://esueoyfmbaentkmlgnxx.supabase.co`
- `SUPABASE_ANON_KEY`: the project's publishable/anon key, not a service-role
  key. Keep it server-side for this proxy route.
- `CONTACT_PROXY_SECRET`: high-entropy secret stored as a secret binding.

Set the exact same `CONTACT_PROXY_SECRET` in Supabase project/function secrets.
Never reveal or echo either value. Keep preview and production secrets separate
where the platform supports environment isolation. Confirm the production
hostname is allowed by the proxy Origin policy and preview-only origins are not
allowed in production.

Do not deploy the Supabase guard yet. Do not deploy the Supabase guard yet. Production Pages configuration may be
prepared only after confirming the secret and key are being entered into the
server-side Pages environment, never as `VITE_*` values. The optional edge
rate-limit binding is not required for this Pages Functions cutover.

## Phase 2 — deploy proxy/frontend first

The existing Pages project is connected to GitHub and deploys `main` to
production; the PR preview already includes the Pages Function route. A
production Pages Function cutover therefore needs a reviewed, controlled
production deployment of the frontend/proxy code and its runtime bindings.
Plan that deployment explicitly; do not assume that the preview alias itself
is production or promote it without checking Cloudflare's supported workflow.

The safe sequence is:

1. Prepare production server-side bindings and secret in the chosen runtime,
   without exposing them to the browser.
2. Deploy the reviewed proxy/frontend route to the production hostname while
   the old Supabase function (version 11) still accepts the existing flow.
3. Verify the route and request path before enabling the Supabase guard.

Safe checks:

- `GET /api/contact` returns `405`.
- Unknown `/api/*` routes return `404`, not SPA HTML.
- A synthetic POST from an untrusted Origin returns `403`.
- An allowed-origin malformed `{}` POST is rejected and does not add a row.
- Confirm the proxy attaches the secret server-side without logging its value.

Record status codes, deployment ID, timestamp, and before/after
`contact_submissions` count. A malformed request returning 400 does **not**
prove the Supabase secret guard is active: function v11 can reject malformed
payloads without checking the secret.

If the proxy deployment fails before the guard is enabled, restore the recorded
previous Pages deployment while the old function remains active. Do not deploy
the guard.

## Phase 3 — activate the Supabase guard

Only after Phase 2 passes, deploy the reviewed `submit-contact` function that
validates `X-Stonez-Contact-Proxy` before payload parsing, Turnstile, rate-limit
RPCs, and database writes. Preserve the existing JWT configuration unless a
separate reviewed security decision changes it.

Run controlled synthetic checks using the approved isolated test method:

- Missing proxy header → `401`.
- Incorrect synthetic proxy header → `401`.
- For both rejected requests, prove no Turnstile verification, rate-limit RPC,
  or insert occurs.
- Allowed-origin malformed request through the proxy → validation rejection
  (expected `400`), with no row-count increase.
- Verify production-origin CORS and that the proxy forwards the configured
  secret without revealing it.

Do not send a valid contact payload to production merely to test authentication.
Any successful end-to-end test needs a separate approved plan, designated test
recipient, and cleanup plan.

## Phase 4 — acceptance and monitoring

- [ ] Confirm production Pages deployment/commit and Supabase function version.
- [ ] Confirm missing/wrong credentials are rejected before downstream work.
- [ ] Confirm malformed proxy request created no row; compare row counts.
- [ ] Confirm Turnstile, field validation, CORS, and database rate limits remain.
- [ ] Confirm contact form user-facing errors/success handling is sensible.
- [ ] Review logs without recording secrets or full contact payloads.
- [ ] Attach evidence to PR and obtain review before changing its draft status.

## Rollback

If the proxy/frontend deployment fails before the guard is deployed, restore the
recorded previous Pages deployment. The old function remains compatible.

If the guarded function fails after the proxy is live, do not roll the frontend
back to direct browser-to-Supabase calls as a permanent solution. Keep the proxy
frontend in place and prefer correcting/redeploying the function. If an urgent
function rollback is required, restoring the prior function removes the
proxy-secret guard; document it as a temporary exception, monitor it, and
schedule reactivation immediately. Do not describe that rollback as a secure
final state.

After rollback, repeat synthetic no-write checks and record active frontend and
function versions. Never copy secret values into chat, shell history, or logs.

## Current state at last verification

- This runbook was reconciled on PR branch commit `6e4d87b247314dd8e553c8167ed6f7a90fdcf89e`; check status should be read from the latest PR head, not this historical note.
- The selected production model is Git-connected Pages Functions. The current production deployment still has no proxy route; do not treat preview/Worker builds as production verification.
- PR remains open, draft, and unmerged.
- Preview malformed request returned HTTP 400; recorded contact row count remained
  2 at the time of that test.
- Deployed `submit-contact` was version 11, ACTIVE, `verify_jwt: false`, and
  did not enforce the proxy secret.
- Proxy secret synchronization was previously performed for Supabase project
  secrets and Cloudflare preview. Production Pages runtime variables/secrets
  were not configured at last inspection.
- No production guarded-function deployment or production configuration change
  is authorized by this runbook.
