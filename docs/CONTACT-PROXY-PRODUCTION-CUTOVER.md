# Contact Proxy Production Cutover Runbook

Status: **PREPARATION ONLY — NOT APPROVED FOR EXECUTION**

This runbook coordinates PR #20's same-origin contact proxy with the Supabase
`submit-contact` authentication guard. The current deployed Supabase function
(version 11 at last verification) does not validate
`X-Stonez-Contact-Proxy`. The proxy secret being present in project secrets
does not activate authentication until the guarded function version is deployed.

## Safety invariants

- Keep PR #20 open as a draft until review and cutover preparation are complete.
- Do not deploy the guarded Supabase function before the production frontend
  sends contact requests through the proxy. Doing so would break the current
  browser-to-Supabase contact form.
- Never put `CONTACT_PROXY_SECRET` in `VITE_*` variables, source code, CI
  logs, request logs, or a browser response.
- Never use a real/valid contact payload for rejection tests. Use malformed
  `{}` requests and synthetic unauthorized requests only.
- Do not change database schema, RLS, or production contact rows for this rollout.
- The proxy secret is a shared credential, not a substitute for Origin checks,
  Turnstile, rate limiting, or server-side validation.

## Phase 0 — preflight and change freeze

Record the current production Worker/Pages deployment ID, active frontend commit,
and deployed Supabase `submit-contact` function version. Save the current
deployment references for rollback; do not copy secrets into the record.

Before proceeding, inspect the current `wrangler.jsonc` and Cloudflare runtime
configuration and confirm which deployment model is serving the public hostname.
The repository has used Pages and now declares a Worker entry point; do not assume
the dashboard's environment names or binding support are interchangeable.

Confirm all of the following:

- [ ] The PR head CI checks are green and the PR remains unmerged.
- [ ] The production contact form currently works and its current deployment is
      recorded without submitting unnecessary real contact data.
- [ ] The `CONTACT_RATE_LIMITER` namespace ID is unique in this Cloudflare
      account and the production binding is supported by the actual deployment.
      Do not assume a binding declared in `wrangler.jsonc` exists at runtime.
- [ ] The preview-only configuration and secret are not being mistaken for
      production configuration.
- [ ] A high-entropy secret (at least 32 random bytes) is available in a secure
      operator session. Never print it. If the already-synchronized secret's
      value is unavailable, generate a new one and synchronize both endpoints
      together during the planned window.

**Stop** if the deployment model, binding, or secret synchronization cannot be
confirmed.

## Phase 1 — prepare production configuration (no deploy)

Configure only the server-side runtime environment for the actual production
Worker/Pages service:

- `SUPABASE_URL=https://esueoyfmbaentkmlgnxx.supabase.co`
- `SUPABASE_ANON_KEY`: the project's publishable/anon key, stored as a
  server-side variable and not a service-role key.
- `CONTACT_PROXY_SECRET`: high-entropy secret stored as a secret, never as a
  plain-text variable.

Set the exact same `CONTACT_PROXY_SECRET` in the Supabase project/function
secrets. Do not reveal or echo either value. Keep production and preview secrets
separate where environment isolation permits. Confirm the production hostname is
allowed by the proxy's Origin policy and that preview-only origins are not
allowed in production.

Do not enable the Supabase guard yet.

## Phase 2 — deploy proxy/frontend first

Deploy the reviewed PR commit containing the same-origin `/api/contact` route
and browser form change, with the production server-side variables and secret
already present. This ordering is essential: the existing function v11 ignores
the proxy header, so the proxy can be deployed before the guard without rejecting
all contact submissions.

Run only safe checks first:

1. `GET /api/contact` returns `405`.
2. Unknown `/api/*` routes return `404`, not the SPA HTML.
3. A synthetic POST from an untrusted Origin returns `403`.
4. An allowed-origin malformed `{}` POST returns the expected validation
   rejection and does not add a contact row.
5. Confirm the request path is same-origin browser → proxy → Supabase, and that
   the proxy attaches the secret server-side. Do not log its value.

Record response status, deployment ID, timestamp, and the before/after
`contact_submissions` row count. Do not treat a malformed request's 400 as proof
that the Supabase secret guard works: function v11 can return 400 for malformed
payloads without checking the secret.

If the proxy deployment fails these checks, roll the frontend/Worker back to the
recorded previous deployment while the old Supabase function is still active.
Do not deploy the guard.

## Phase 3 — activate the Supabase guard

Only after Phase 2 passes, deploy the reviewed `submit-contact` function version
that validates `X-Stonez-Contact-Proxy` before payload parsing, Turnstile,
rate-limit RPCs, and database writes. Keep `verify_jwt: false` only because the
function has its own proxy-secret authentication and was previously configured
that way; do not weaken or change JWT settings as part of this release.

Immediately run controlled synthetic checks through the deployed function using
the approved isolated test method:

- Missing proxy header → `401`.
- Incorrect synthetic proxy header → `401`.
- For both rejected requests, prove no Turnstile verification, rate-limit RPC,
  or insert occurs.
- Allowed-origin malformed request through the proxy → validation rejection
  (expected `400`), with no row-count increase.
- Verify CORS and response behavior for the production origin.

Do not send a valid contact payload to production merely to test authentication.
If verifying a successful end-to-end submission becomes necessary, schedule a
separate explicitly approved test with a designated test recipient and cleanup
plan; do not include it in this rejection-only cutover.

## Phase 4 — acceptance and monitoring

- [ ] Confirm production frontend deployment and Supabase function version.
- [ ] Confirm missing/wrong credentials are rejected before all downstream work.
- [ ] Confirm malformed proxy request created no row; compare row counts.
- [ ] Confirm rate limiting, Turnstile, field validation, and CORS remain active.
- [ ] Confirm the contact form's user-facing error/success handling is sensible.
- [ ] Review logs for errors without recording secrets or full contact payloads.
- [ ] Update the PR with evidence, then obtain review before changing draft status.

## Rollback

If the proxy/frontend deployment fails before the guard is deployed, restore the
recorded previous frontend/Worker deployment. The old function remains compatible.

If the guarded function fails after the proxy is live, **do not roll the frontend
back to direct browser-to-Supabase calls**. Keep the proxy frontend in place.
Prefer correcting and redeploying the function. If an urgent function rollback is
required, restore the recorded function version only as a documented temporary
exception, because it removes the proxy-secret guard; monitor and schedule
re-activation immediately. Do not leave the rollback described as a secure final
state.

After any rollback, repeat synthetic no-write checks and record the active
frontend and function versions. Never roll secrets or deployments back by
printing secret values into chat, shell history, or logs.

## Current known state (last verified)

- PR #20 head: `62565096c5cbe6f4e3e717f2e854102899952516`.
- CI: all six checks passed on that head.
- PR state: open, draft, not merged.
- Preview malformed request: HTTP 400; recorded contact row count remained 2.
- Deployed `submit-contact`: version 11, ACTIVE, `verify_jwt: false`, and does
  not yet enforce the proxy secret.
- Proxy secret synchronization was previously performed for the Supabase project
  secret and Cloudflare preview only. Production runtime variables/secrets were
  not configured during that work.
- No production guarded-function deployment or production configuration change
  is authorized by this runbook.
