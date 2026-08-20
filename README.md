# Stonez Digital Platform

Production website artifacts for [Stonez Digital](https://stonezdigital.com/).

## Repository contents

- `dist/` contains the deployable static website.
- `public/` contains project images used by the website.

The original application source, dependency manifest, and build configuration are not currently included in this repository. Add them before attempting source-level development or reproducible builds.

## Deployment

Deploy `dist/` as the website's publish directory. The included `_redirects` file sends client-side routes to `index.html`.

## Verification

Before deployment:

1. Confirm `dist/site.webmanifest` parses as valid JSON.
2. Confirm every asset referenced by `dist/index.html` exists.
3. Run `node --check` against each JavaScript bundle in `dist/assets/`.
4. Test the home, project, legal, contact, and administrator routes in a browser.

## Important maintenance note

Compiled bundles should not be edited as the normal development workflow. Restore and commit the source project, then regenerate `dist/` through its build command so releases remain reproducible and auditable.
