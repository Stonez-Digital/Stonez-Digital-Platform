# Stonez Digital Platform

Maintainable React and Vite source for the [Stonez Digital](https://stonezdigital.com.ng/) website.

## Technology

- React 18 and TypeScript
- Vite 6
- Supabase authentication, database access, and contact Edge Function
- Lucide icons
- Cloudflare Pages static assets and Pages Functions (the production hostname is `stonezdigital.com.ng`)

## Local development

```bash
npm install
npm run dev
```

Run `npm run check` and `npm run build` before publishing changes.

The public Supabase URL and publishable key have production fallbacks so the deployed contact and administration flows use the Stonez Digital-owned Supabase project. Override them with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` when needed.

## Security contract

- The administrator route requires an authenticated Supabase user with a matching `admin_users` row. Supported roles are `super_admin`, `admin`, and read-only `viewer`.
- Supabase Row Level Security remains the authoritative control for reading or changing `contact_submissions`; the browser role check is an additional guard, not a replacement for RLS.
- The `submit-contact` Edge Function must validate and normalize every field server-side, reject bot submissions, and apply abuse or rate limits independently of the public form.

- The browser submits contact requests to the same-origin Pages Function endpoint `/api/contact`; it must not send a proxy credential.
- `functions/api/contact.ts` handles the contact proxy, and `functions/api/[[catchall]].ts` returns JSON 404 responses for unknown API paths so they cannot fall through to the SPA HTML fallback.
- Pages Functions does not rely on a separately deployed Worker or a Workers Rate Limiting binding. Keep Supabase Turnstile and the server-side five-per-hour hashed-email limit enabled; the optional edge limiter is not a cutover prerequisite.
- The Supabase `submit-contact` function requires the server-only `CONTACT_PROXY_SECRET` header before parsing the body or calling Turnstile, the rate-limit RPC, or the database. Set the same high-entropy secret independently as a Cloudflare Pages Function secret and a Supabase Edge Function secret. Never put it in a `VITE_*` variable, client code, or committed file.
- Deployment must be coordinated to avoid breaking the live form: (1) configure Pages server-side `SUPABASE_URL` and `SUPABASE_ANON_KEY` variables and a high-entropy `CONTACT_PROXY_SECRET` secret; (2) set the identical secret in Supabase Edge Function secrets; (3) deploy the reviewed Pages Function and frontend while the current Supabase function remains active; (4) verify rejection/no-write behavior; (5) only then deploy the updated `submit-contact` Edge Function that enforces the secret. Until step 5 completes, direct calls to the old function may still be accepted, so treat the window as an incomplete rollout. Do not deploy the Supabase guard first, because the currently deployed browser form still calls Supabase directly.
- Cloudflare Pages serves equivalent security headers from `public/_headers`; verify response headers and browser behaviour after each deployment.
- Contact submissions require server-verified Cloudflare Turnstile. The function does not trust caller-supplied IP headers for rate limiting; instead, it applies the existing atomic rate-limit RPC to a salted hash of the normalized email, capped at five requests per hour. Turnstile is mandatory because email-based limits alone can be bypassed with multiple addresses. The server validates Turnstile's success and hostname and fails closed if verification is unavailable.

The version-controlled Supabase backend lives in `supabase/`:

- `migrations/` creates the administrator roles, enquiry storage, RLS policies, grants, and atomic rate-limit function.
- `functions/submit-contact/` validates submissions, silently handles the honeypot, enforces an origin allowlist, verifies Turnstile server-side, applies a five-request-per-hour hashed-email limit, and writes with the server-only service role.

Never expose `SUPABASE_SERVICE_ROLE_KEY`, `RATE_LIMIT_SALT`, or `TURNSTILE_SECRET_KEY` to Vite. Create a Cloudflare Turnstile widget that allows the production site hostnames and any preview hostnames used for testing. Set the public `VITE_TURNSTILE_SITE_KEY` in the Cloudflare Pages build environment, and set `TURNSTILE_SECRET_KEY` as a Supabase Edge Function secret. The form deliberately remains disabled when the public site key is absent. Supabase provides the service-role key to deployed Edge Functions; set the rate-limit salt with a value of at least 32 random characters:

```bash
npx supabase login
npx supabase link --project-ref esueoyfmbaentkmlgnxx
npx supabase secrets set RATE_LIMIT_SALT="$(openssl rand -hex 32)" TURNSTILE_SECRET_KEY="YOUR_TURNSTILE_SECRET_KEY" RESEND_API_KEY="YOUR_RESEND_API_KEY" CONTACT_NOTIFICATION_FROM="Stonez Digital <notifications@stonezdigital.com.ng>"
npx supabase functions deploy submit-contact
```

Contact email notifications use Resend and are sent to `info@stonezdigital.com.ng` after the enquiry is successfully stored. Configure `RESEND_API_KEY` and `CONTACT_NOTIFICATION_FROM` as Supabase Edge Function secrets; the sender address/domain must be verified in your Resend account before production use. Notification delivery is best-effort: provider errors are logged server-side and do not discard a saved enquiry or make the contact form report a failed submission. Do not put the Resend key in Cloudflare Pages client variables or commit it to the repository.

The schema for the current project has already been applied and recorded through the Supabase integration. Reconcile the local migration filenames with the remote migration history before running `npx supabase db push`; do not push migrations until that comparison is complete.

Create administrator accounts through Supabase Authentication, then assign their role with a trusted SQL session:

```sql
insert into public.admin_users (user_id, role)
values ('auth-user-uuid', 'admin')
on conflict (user_id) do update set role = excluded.role;
```

Do not expose administrator credentials in source, test fixtures, or hosting variables.

## Deployment

- **Production hostname:** `https://stonezdigital.com.ng` (with `https://www.stonezdigital.com.ng` redirect/alternate host).
- The Git-connected Cloudflare Pages project serves static assets from `dist/` and deploys routes from the repository's `functions/` directory.
- **Build command:** `npm run build`.
- **Assets directory:** `dist/`.
- **Root directory:** repository root.
- **Public Supabase configuration:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. These are browser-visible public configuration values; never put service-role credentials in Vite variables.
- **Pages Function runtime variables:** configure `SUPABASE_URL` and `SUPABASE_ANON_KEY` as server-side Pages variables. Configure `CONTACT_PROXY_SECRET` as a Pages secret, not a plain variable. Set the identical secret in Supabase Edge Function secrets before deploying the Supabase guard.

The site is a client-side React SPA. Pages serves client-side routes through its SPA fallback while `functions/api/[[catchall]].ts` keeps unknown `/api/*` paths out of that fallback.

The Cloudflare project is linked to the private `Stonez-Digital/Stonez-Digital-Platform` repository on `main`. Automatic and preview builds watch the app source, public assets, Supabase configuration, Vite/TypeScript configuration, package manifests, this README, and root and nested repository paths.

The `.github/workflows/quality-check.yml` workflow runs TypeScript, ESLint, production-build checks, the shared client-address unit tests, and an isolated contact-handler integration test using mocked Turnstile verification and an in-memory Supabase REST API. `vercel.json` is retained as an unused legacy configuration file.

## Project structure

- `src/components/` — shared layout and form components
- `src/hooks/` — routing and metadata hooks
- `src/pages/` — public, project, legal, and administrator pages
- `src/data.ts` — structured service and project content
- `src/config.ts` — public website and Supabase configuration
- `public/` — static images, icons, manifest, robots, and sitemap
- `supabase/` — database migrations, RLS policies, and Edge Functions

Generated files in `dist/` should not be edited manually. Change the source and rebuild instead.
