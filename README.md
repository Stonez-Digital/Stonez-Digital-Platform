# Stonez Digital Platform

Maintainable React and Vite source for the [Stonez Digital](https://stonezdigital.com/) website.

## Technology

- React 18 and TypeScript
- Vite 6
- Supabase authentication, database access, and contact Edge Function
- Lucide icons
- Cloudflare Pages hosting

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
- Cloudflare Pages serves equivalent security headers from `public/_headers`; verify response headers and browser behaviour after each deployment.
- Contact rate limiting trusts only the edge-populated `cf-connecting-ip` header. It intentionally does not fall back to caller-controlled `x-real-ip` or `x-forwarded-for` values. Verify the deployed Supabase Edge Function receives this header before deploying this change; if it is absent, valid contact submissions will be rejected rather than bypass rate limiting.

The version-controlled Supabase backend lives in `supabase/`:

- `migrations/` creates the administrator roles, enquiry storage, RLS policies, grants, and atomic rate-limit function.
- `functions/submit-contact/` validates submissions, silently handles the honeypot, enforces an origin allowlist, applies a five-request-per-hour hashed IP limit, and writes with the server-only service role.

Never expose `SUPABASE_SERVICE_ROLE_KEY` or `RATE_LIMIT_SALT` to Vite. Supabase provides the service-role key to deployed Edge Functions; set the additional salt with a value of at least 32 random characters:

```bash
npx supabase login
npx supabase link --project-ref esueoyfmbaentkmlgnxx
npx supabase secrets set RATE_LIMIT_SALT="$(openssl rand -hex 32)"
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

- **Current deployment:** Cloudflare Pages at `https://stonez-digital-platform.pages.dev`.
- No custom domain is configured yet; the Pages URL is the current public address.
- **Build command:** `npm run build`.
- **Build output directory:** `dist/`.
- **Root directory:** repository root.
- **Public Supabase configuration:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. These are browser-visible public configuration values; never put service-role credentials in Vite variables.

The site is a client-side React SPA. Because there is no top-level `404.html`, Cloudflare Pages already serves the root app for non-asset routes such as `/admin` and `/reset-password`. Do not add a catch-all `/* /index.html 200` redirect: Cloudflare reports that rule as an infinite loop and ignores it.

The Cloudflare project is linked to the private `Stonez-Digital/Stonez-Digital-Platform` repository on `main`. Automatic and preview builds watch the app source, public assets, Supabase configuration, Vite/TypeScript configuration, package manifests, this README, and root and nested repository paths.

The `.github/workflows/quality-check.yml` workflow runs TypeScript, ESLint, production-build checks, and Deno tests for trusted client-IP resolution. `vercel.json` is retained as an unused legacy configuration file.

## Project structure

- `src/components/` — shared layout and form components
- `src/hooks/` — routing and metadata hooks
- `src/pages/` — public, project, legal, and administrator pages
- `src/data.ts` — structured service and project content
- `src/config.ts` — public website and Supabase configuration
- `public/` — static images, icons, manifest, robots, and sitemap
- `supabase/` — database migrations, RLS policies, and Edge Functions

Generated files in `dist/` should not be edited manually. Change the source and rebuild instead.
