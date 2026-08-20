# Stonez Digital Platform

Production website artifacts for [Stonez Digital](https://stonezdigital.com/).

## Repository contents

- `dist/` contains the deployable static website.
- `public/` contains project images used by the website.

The original application source, dependency manifest, and build configuration are not currently included in this repository. Add them before attempting source-level development or reproducible builds.

## Deployment

Vercel publishes the prebuilt static website from `dist/`. The root `vercel.json` declares the output directory and sends application routes to `index.html` so direct links work correctly.

Connect this GitHub repository to a Vercel project for automatic production deployments from `main`, or deploy manually with `vercel --prod`. Add `stonezdigital.com` to the Vercel project and apply the DNS records Vercel provides before the custom domain can resolve.

## Verification

Before deployment:

1. Confirm `dist/site.webmanifest` parses as valid JSON.
2. Confirm every asset referenced by `dist/index.html` exists.
3. Run `node --check` against each JavaScript bundle in `dist/assets/`.
4. Test the home, project, legal, contact, and administrator routes in a browser.

## Important maintenance note

Compiled bundles should not be edited as the normal development workflow. Restore and commit the source project, then regenerate `dist/` through its build command so releases remain reproducible and auditable.
