# Stonez Digital Platform

Maintainable React and Vite source for the [Stonez Digital](https://stonezdigital.com/) website.

## Technology

- React 18 and TypeScript
- Vite 6
- Supabase authentication, database access, and contact Edge Function
- Lucide icons
- Vercel production hosting, with Cloudflare Pages configured for migration validation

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
- The current Vercel deployment applies a restrictive Content Security Policy plus anti-framing, MIME-sniffing, referrer, opener, and browser-permission headers. Verify equivalent headers before moving the custom domain to another host.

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

- **Current production:** Vercel. Keep the existing production deployment and custom-domain DNS unchanged until Cloudflare has passed build, route, contact-form, administrator-access, and security-header checks.
- **Cloudflare Pages validation project:** `stonez-digital-platform.pages.dev`.
- **Build command:** `npm run build`.
- **Build output directory:** `dist/`.
- **Root directory:** repository root.
- **Public Supabase configuration:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. These are browser-visible public configuration values; never put service-role credentials in Vite variables.

The Cloudflare project is linked to the private `Stonez-Digital/Stonez-Digital-Platform` repository on `main`. Automatic builds watch the app source, public assets, Supabase configuration, Vite/TypeScript configuration, package manifests, and this README. Validate a successful production deployment and run the application smoke tests before changing the custom domain. The `vercel.json` file remains for the existing Vercel deployment.

## Project structure

- `src/components/` — shared layout and form components
- `src/hooks/` — routing and metadata hooks
- `src/pages/` — public, project, legal, and administrator pages
- `src/data.ts` — structured service and project content
- `src/config.ts` — public website and Supabase configuration
- `public/` — static images, icons, manifest, robots, and sitemap
- `supabase/` — database migrations, RLS policies, and Edge Functions

Generated files in `dist/` should not be edited manually. Change the source and rebuild instead.
