# Stonez Digital Platform

Maintainable React and Vite source for the [Stonez Digital](https://stonezdigital.com/) website.

## Technology

- React 18 and TypeScript
- Vite 6
- Supabase authentication, database access, and contact Edge Function
- Lucide icons
- Vercel hosting

## Local development

```bash
npm install
npm run dev
```

Run `npm run check` and `npm run build` before publishing changes.

The public Supabase URL and anonymous key have production fallbacks so the deployed contact and administration flows remain compatible. Override them with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` when needed.

## Deployment

Vercel installs dependencies, runs the Vite production build, and publishes `dist/`. The root `vercel.json` declares the output directory and sends application routes to `/` so direct links work correctly.

The connected Vercel project automatically deploys `main`. Add `stonezdigital.com` to that project and apply Vercel's DNS records before the custom domain can resolve.

## Project structure

- `src/components/` — shared layout and form components
- `src/hooks/` — routing and metadata hooks
- `src/pages/` — public, project, legal, and administrator pages
- `src/data.ts` — structured service and project content
- `src/config.ts` — public website and Supabase configuration
- `public/` — static images, icons, manifest, robots, and sitemap

Generated files in `dist/` should not be edited manually. Change the source and rebuild instead.
