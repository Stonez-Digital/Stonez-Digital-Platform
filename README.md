# Stonez Digital Platform

Maintainable React and Vite source for the [Stonez Digital](https://stonezdigital.com/) website.

## Technology

- React 18 and TypeScript
- Vite 6
- Supabase authentication, database access, and contact Edge Function
- Lucide icons
- Cloudflare Workers static assets (the current public hostname is `stonez-digital-platform.pages.dev`)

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

- The browser submits contact requests to the same-origin Worker endpoint `/api/contact`; it must not send a proxy credential.
- `src/worker.ts` routes `/api/contact` to the proxy handler, while `wrangler.jsonc` uses `assets.run_worker_first: ["/api/*"]` so API requests reach Worker code before SPA asset fallback. Other paths are served from the `ASSETS` binding.
- The Worker applies a Cloudflare Rate Limiting binding before forwarding the request to Supabase. The configured limit is five requests per minute per key and Cloudflare location; this binding is approximate/eventually consistent, not a strict global quota.
- The Supabase `submit-contact` function requires the server-only `CONTACT_PROXY_SECRET` header before parsing the body or calling Turnstile, the rate-limit RPC, or the database. Set the same high-entropy secret independently as a Cloudflare Worker secret and a Supabase Edge Function secret. Never put it in a `VITE_*` variable, client code, or committed file.
- Deployment must be coordinated to avoid breaking the live form: (1) confirm the numeric rate-limit namespace ID is unique in this Cloudflare account; (2) configure Worker runtime variables `SUPABASE_URL` and `SUPABASE_ANON_KEY`, and generate a random secret of at least 32 bytes for `CONTACT_PROXY_SECRET` in both Cloudflare Workers and Supabase; (3) deploy the Worker and frontend together; (4) deploy the updated `submit-contact` Edge Function that enforces the secret; (5) run live rejection/no-write checks. Until step 4 completes, direct calls to the old function may still be accepted, so treat the window as an incomplete rollout. Do not deploy the Supabase guard first, because the currently deployed browser form still calls Supabase directly.
- The Cloudflare rate-limit binding is an additional abuse-control layer, not a replacement for Turnstile or the server-side five-per-hour hashed-email limit. Cloudflare's binding counters are approximate and scoped by location.
- Cloudflare Pages serves equivalent security headers from `public/_headers`; verify response headers and browser behaviour after each deployment.
- Contact submissions require server-verified Cloudflare Turnstile. The function does not trust caller-supplied IP headers for rate limiting; instead, it applies the existing atomic rate-limit RPC to a salted hash of the normalized email, capped at five requests per hour. Turnstile is mandatory because email-based limits alone can be bypassed with multiple addresses. The server validates Turnstile's success and hostname and fails closed if verification is unavailable.

The version-controlled Supabase backend lives in `supabase/`:

- `migrations/` creates the administrator roles, enquiry storage, RLS policies, grants, and atomic rate-limit function.
- `functions/submit-contact/` validates submissions, silently handles the honeypot, enforces an origin allowlist, verifies Turnstile server-side, applies a five-request-per-hour hashed-email limit, and writes with the server-only service role.

Never expose `SUPABASE_SERVICE_ROLE_KEY`, `RATE_LIMIT_SALT`, or `TURNSTILE_SECRET_KEY` to Vite. Create a Cloudflare Turnstile widget that allows the production site hostnames and any preview hostnames used for testing. Set the public `VITE_TURNSTILE_SITE_KEY` in the Cloudflare Pages build environment, and set `TURNSTILE_SECRET_KEY` as a Supabase Edge Function secret. The form deliberately remains disabled when the public site key is absent. Supabase provides the service-role key to deployed Edge Functions; set the rate-limit salt with a value of at least 32 random characters:

```bash
npx supabase login
npx supabase link --project-ref esueoyfmbaentkmlgnxx
npx supabase secrets set RATE_LIMIT_SALT="$(openssl rand -hex 32)" TURNSTILE_SECRET_KEY="YOUR_TURNSTILE_SECRET_KEY"
npx supabase functions deploy submit-contact
```

The schema for the current project has already been applied and recorded through the Supabase integration. Reconcile the local migration filenames with the remote migration history before running `npx supabase db push`; do not push migrations until that comparison is complete.

Create administrator accounts through Supabase Authentication, then assign their role with a trusted SQL session:

```sql
insert into public.admin_users (user_id, role)
values ('auth-user-uuid', 'admin')
on conflict (user_id) do update set role = excluded.role;
```

Do not expose administrator credentials in source, test fixtures, or hosting variables.

## Deployment

- **Current public hostname:** `https://stonez-digital-platform.pages.dev`.
- The checked-in `wrangler.jsonc` deploys a Cloudflare Worker with static assets from `dist/`; this branch now has an explicit Worker entry point (`src/worker.ts`) for the `/api/contact` route.
- **Build command:** `npm run build`.
- **Assets directory:** `dist/`.
- **Root directory:** repository root.
- **Public Supabase configuration:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. These are browser-visible public configuration values; never put service-role credentials in Vite variables.
- **Worker runtime variables:** configure `SUPABASE_URL` and `SUPABASE_ANON_KEY` for the Worker. Configure `CONTACT_PROXY_SECRET` as a Worker secret, not a plain variable. Set the identical secret in Supabase Edge Function secrets before deploying the Supabase guard.

The site is a client-side React SPA. The Worker configuration retains SPA fallback for client-side routes and routes `/api/*` through Worker code first.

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
