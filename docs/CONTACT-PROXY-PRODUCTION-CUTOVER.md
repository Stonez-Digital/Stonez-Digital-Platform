# Contact Proxy Production Cutover Runbook

Status: **PREPARATION ONLY — NOT APPROVED FOR EXECUTION**

This runbook coordinates PR #20's same-origin Cloudflare Pages contact proxy with
the Supabase `submit-contact` authentication guard. It is a preparation checklist,
not deployment authorization. No production deployment, guarded-function deployment,
secret rotation, or valid contact submission is authorized by this document.

## Safety invariants

- Keep PR #20 open as a draft and unmerged until review, production verification,
  and rollback preparation are complete.
- Do not deploy the guarded Supabase function before the production frontend sends
  contact requests through the proxy; that could break the existing contact form.
- Never put `CONTACT_PROXY_SECRET` in `VITE_*` variables, source code, CI logs,
  request logs, screenshots, or browser responses.
- Use only synthetic rejected requests and malformed `{}` requests for the
  rejection-only rollout. Do not send a valid contact payload during these checks.
- Do not change database schema, RLS, or production contact rows for this rollout.
- The shared proxy secret does not replace Origin checks, Turnstile, rate limiting,
  or server-side validation.
- A Cloudflare-masked secret value is not evidence that a secret is empty, correct,
  synchronized, or usable at runtime.

## Live configuration snapshot (2026-10-26)

Cloudflare Pages project: `stonez-digital-platform`
Production hostname: `https://stonez-digital-platform.pages.dev`
Repository: `Stonez-Digital/Stonez-Digital-Platform`
Production branch: `main`
Build command: `npm run build`
Output directory: `dist`

Read-only Cloudflare API inspection found:

- **Current production deployment:** ID `22d470e8-8ce5-42d6-b45f-59c6b9da8b58`,
  built from main commit `f586b4f0c5e2f6211f26f71997d16a528caba7bf`.
  The deployment reports `uses_functions: false`; it is not evidence that the
  PR's contact proxy is serving production.
- **Latest PR preview deployment:** ID `073c45c9-6bcd-40eb-9bbd-81c2699738b0`,
  built from branch commit `4878c31494b5bdce35c70877b05475f3c0473294`.
  It reports `uses_functions: true` and the preview deployment completed
  successfully. Preview success does not prove production readiness.
- **Project-level production configuration:** Cloudflare lists server-side
  `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and a `CONTACT_PROXY_SECRET` secret
  binding. The public `VITE_*` settings and Turnstile site key are also listed.
  This describes project configuration only; it does not prove those server-side
  bindings are present in the currently deployed production artifact.
- **Preview configuration:** includes `SUPABASE_URL`, `SUPABASE_ANON_KEY`,
  `CONTACT_PROXY_SECRET`, and `CONTACT_PREVIEW_ORIGIN`. The preview origin is
  `https://security-contact-proxy-auth.stonez-digital-platform.pages.dev`.
  Do not carry this preview-only origin into production.
- Cloudflare masks secret values in API output, and the available Supabase tools
  do not expose a secret-value comparison. **Production Pages and Supabase secret
  equality has not been independently verified.** Treat synchronization as an
  unresolved preflight blocker. Do not reveal either value. Use an approved secure
  operator procedure to compare/set both values without printing them; if equality
  cannot be demonstrated, stop and plan a coordinated secret set during the approved
  window rather than claiming synchronization.
- The Pages proxy lives under `functions/api/`. Do not use a separate Worker
  deployment or Wrangler configuration as proof that the Pages production route
  is live.
- The optional Pages `CONTACT_RATE_LIMITER` binding is not confirmed. Do not
  rely on it for cutover; preserve Supabase Turnstile and database rate limiting.

The selected deployment model remains Git-connected Cloudflare Pages Functions
on the existing Pages hostname. Production still requires a controlled deployment
that actually serves the proxy route.

## Phase 0 — preflight and change freeze (no production writes)

Record the current deployment and function versions in the change record, without
recording secret values.

- [ ] PR #20 is open, draft, unmerged, and latest-head checks are green.
- [ ] A reviewer has inspected the proxy, Supabase guard, test coverage, and this
      runbook.
- [ ] Current production Pages deployment ID/commit is recorded for rollback.
- [ ] Current active Supabase `submit-contact` version and JWT setting are
      confirmed immediately before the window. Latest read-only Supabase inspection on 2026-10-26 reports version
      12, ACTIVE, `verify_jwt: false`; inspected source does not validate
      `X-Stonez-Contact-Proxy`. Re-check immediately before acting rather than
      assuming it has not changed.
- [ ] Production contact form's current route and active frontend behavior are
      documented without submitting unnecessary real contact data.
- [x] Deployment model selected: Git-connected Pages Functions on the existing
      production hostname; separate Worker/custom-domain migration is out of scope.
- [ ] Production and preview configuration differences are reviewed; preview-only
      origins are not allowed in production.
- [ ] A high-entropy secret of at least 32 random bytes is available in a secure
      operator session and securely synchronized between the production Pages
      secret binding and Supabase function/project secret. Do not print it.
- [ ] The operator has an explicit approved deployment window and access to restore
      the previous Pages deployment and prior Supabase function version.
- [ ] The rollback operator and stop/rollback decision criteria are agreed.

**Stop** if secret synchronization cannot be verified without disclosure, if the
production Pages runtime cannot expose the required server-side bindings, if the
current function version is unknown, or if rollback references are unavailable.

## Phase 1 — configuration readiness (no deploy)

Confirm these production server-side settings in Cloudflare Pages:

- `SUPABASE_URL=https://esueoyfmbaentkmlgnxx.supabase.co`
- `SUPABASE_ANON_KEY`: the project's publishable/anon key, never a service-role key.
- `CONTACT_PROXY_SECRET`: secret binding, never a `VITE_*` variable.

The project-level configuration currently lists all three names, but this is not
proof the deployed production artifact has the bindings or that the secret matches
Supabase. Verify through the platform's secure controls without echoing the value.
Keep preview and production secrets separate where environment isolation permits.
Confirm production Origin policy allows the production hostname and excludes the
preview-only origin.

Do not deploy the guarded Supabase function during this phase. Do not rotate or
replace the shared secret casually; if it must be regenerated, coordinate both
endpoints in the approved cutover window.

## Phase 2 — deploy and verify Pages proxy first

Only after Phase 0 and Phase 1 are signed off:

1. Deploy the reviewed proxy/frontend code to the production Pages project through
   the approved Git-connected Pages workflow. Do not assume a preview deployment
   can be promoted without confirming the supported procedure.
2. Confirm the resulting production deployment ID, commit, and
   `uses_functions: true`.
3. Run rejection-only tests against the production hostname while the existing
   unguarded Supabase function remains active.

Expected checks:

- `GET /api/contact` → `405`.
- Unknown `/api/*` route → `404`, not SPA HTML.
- Synthetic POST from an untrusted Origin → `403`.
- Allowed-origin malformed `{}` POST → validation rejection (normally `400`).
- Confirm the proxy forwards the secret server-side without logging or returning it.

Record timestamp, deployment ID/commit, status codes, and before/after
`public.contact_submissions` count. Do not submit valid contact data. A malformed
request returning `400` does **not** prove the Supabase secret guard is active:
the existing unguarded function can reject malformed data too.

**Stop and roll back the Pages deployment** if the route is missing, CORS/origin
behavior is wrong, the contact frontend breaks, a secret is exposed, or synthetic
requests unexpectedly create a row. Do not deploy the guard if Phase 2 fails.

## Phase 3 — deploy and verify Supabase guard

Only after Phase 2 evidence is reviewed and accepted, deploy the reviewed
`submit-contact` implementation that validates `X-Stonez-Contact-Proxy` before
payload parsing, Turnstile verification, rate-limit RPCs, and database writes.
Preserve the existing JWT configuration unless a separate reviewed decision
authorizes changing it.

Use an approved isolated/synthetic test method; do not send valid contact data:

- Missing proxy header → `401`.
- Incorrect synthetic proxy header → `401`.
- Prove both rejection cases occur before Turnstile verification, rate-limit RPCs,
  and inserts. HTTP status alone is insufficient evidence of ordering.
- Allowed-origin malformed request through the proxy → validation rejection,
  normally `400`, with no row-count increase.
- Verify production CORS and confirm the secret is never logged or returned.

If the isolated test method cannot prove no downstream rate-limit call or insert,
stop and record that as an unresolved verification gap; do not claim full acceptance.

## Phase 4 — acceptance and monitoring

- [ ] Production Pages deployment ID/commit and active Supabase function version
      are recorded.
- [ ] Production Pages deployment demonstrably serves the proxy route.
- [ ] Missing/wrong secret is rejected before downstream work.
- [ ] Synthetic rejection tests created no rows; before/after counts are recorded.
- [ ] Turnstile, server-side validation, Origin/CORS checks, and database rate limits
      remain enabled and behave as expected.
- [ ] Contact form error/success handling is checked without submitting a real
      contact payload during rejection-only testing.
- [ ] Logs contain neither secrets nor unnecessary contact payloads.
- [ ] Evidence is attached to PR #20 and reviewed before changing draft status.

## Rollback plan

### A. Pages deployment fails before the Supabase guard is deployed

1. Stop the rollout; do not deploy the guard.
2. Restore the recorded previous production Pages deployment.
3. Confirm the old browser-to-Supabase flow remains compatible.
4. Repeat synthetic rejection/no-write checks and record the active deployment.

### B. Guarded Supabase function fails after the proxy is live

1. Keep the Pages proxy/frontend in place; do not make direct browser-to-Supabase
   calls the permanent rollback path.
2. Prefer correcting and redeploying the guarded function.
3. If an urgent function rollback is unavoidable, restore the recorded prior
   function only as a documented temporary security exception: that version does
   not enforce the proxy secret. Assign an owner and deadline for re-enabling the
   guard, monitor the service, and do not call the state secure/final.
4. Re-run synthetic no-write checks and record the active Pages and function versions.

### C. Secret exposure or unexpected production write

Stop further rollout immediately. Do not paste the secret or contact payload into
chat/issues/logs. Preserve sanitized evidence, follow the approved credential
rotation procedure for both endpoints, and assess any unexpected row using the
normal incident process. Do not delete or modify production rows as part of this
test without separate authorization.

## Current status at last read-only verification (2026-10-26)

- PR #20 is open, draft, and unmerged; latest head is
  `9311ff7315b516d5a09545eeaf93f3da60b8ba8c`.
- Latest preview deployment ID `c1429e77-2a44-488b-9554-bc5a916e15a0`
  (`https://c1429e77.stonez-digital-platform.pages.dev`) succeeded for that head
  and reports `uses_functions: true`.
- Contact Preview Route Smoke Test, Quality Check, Portfolio CI, and Database
  Security Tests all passed for the latest head.
- Production deployment ID `22d470e8-8ce5-42d6-b45f-59c6b9da8b58` remains on main
  commit `f586b4f0c5e2f6211f26f71997d16a528caba7bf` and reports
  `uses_functions: false`.
- Project-level production configuration lists `SUPABASE_URL`,
  `SUPABASE_ANON_KEY`, and `CONTACT_PROXY_SECRET`. Latest Supabase inspection
  reports `submit-contact` version 12 ACTIVE, `verify_jwt: false`; its inspected
  source does not validate `X-Stonez-Contact-Proxy`. Secret equality/usability and
  runtime availability in a deployed production Functions artifact are not verified.
- Prior preview malformed-request test recorded the contact row count as 2.
  A new production row-count measurement was not obtained in this review.
- No production Pages deployment, guarded Supabase deployment, secret rotation,
  or valid contact submission was performed by this review.
- **Decision: no deployment until the preflight, secret synchronization, explicit
  approval, coordinated sequence, and rollback readiness are verified.**
