-- Runtime RLS/privilege tests using synthetic local-only identities and contact rows.
-- This test runs only in the local Supabase database created by the CI workflow.
-- All fixture writes are rolled back at the end of the test transaction.
BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT extensions.plan(12);

-- Synthetic users are created in the local auth schema only; no external project is used.
INSERT INTO auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
) VALUES
  ('10000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated',
   'security-viewer-runtime@example.invalid', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now()),
  ('10000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated',
   'security-admin-runtime@example.invalid', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now()),
  ('10000000-0000-4000-8000-000000000003', 'authenticated', 'authenticated',
   'security-outsider-runtime@example.invalid', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now()),
  ('10000000-0000-4000-8000-000000000004', 'authenticated', 'authenticated',
   'security-super-admin-runtime@example.invalid', '', now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now());

INSERT INTO public.admin_users (user_id, role) VALUES
  ('10000000-0000-4000-8000-000000000001', 'viewer'),
  ('10000000-0000-4000-8000-000000000002', 'admin'),
  ('10000000-0000-4000-8000-000000000004', 'super_admin');

INSERT INTO public.contact_submissions (
  id, full_name, email, project_type, description, status, internal_notes
) VALUES (
  '20000000-0000-4000-8000-000000000001',
  'Synthetic Runtime Test', 'runtime-test@example.invalid', 'website',
  'Synthetic fixture; no real contact information.', 'new', 'initial note'
);

-- Anonymous clients must not read protected contact fields.
SET LOCAL ROLE anon;
SELECT extensions.throws_ok(
  $$ SELECT email FROM public.contact_submissions $$,
  '42501',
  NULL,
  'anon cannot read contact enquiry email'
);
RESET ROLE;

-- Viewer may read enquiries but may not update them.
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
SELECT extensions.is(
  (SELECT count(*)::integer FROM public.contact_submissions),
  1,
  'viewer can read the synthetic enquiry'
);
SELECT extensions.is(
  (SELECT count(*)::integer FROM public.admin_users),
  1,
  'viewer can read only their own admin role row'
);
UPDATE public.contact_submissions SET status = 'contacted'
WHERE id = '20000000-0000-4000-8000-000000000001';
SELECT extensions.is(
  (SELECT status FROM public.contact_submissions
   WHERE id = '20000000-0000-4000-8000-000000000001'),
  'new',
  'viewer cannot update enquiry status'
);
RESET ROLE;

-- A signed-in user with no admin_users row must not see enquiries or other role rows.
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true);
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
SELECT extensions.is(
  (SELECT count(*)::integer FROM public.contact_submissions),
  0,
  'non-admin authenticated user cannot read enquiries'
);
SELECT extensions.is(
  (SELECT count(*)::integer FROM public.admin_users),
  0,
  'non-admin authenticated user cannot read admin role rows'
);
RESET ROLE;

-- Admin may update permitted columns, but cannot alter protected fields or insert/delete rows.
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
UPDATE public.contact_submissions
SET status = 'contacted', internal_notes = 'updated by synthetic admin test'
WHERE id = '20000000-0000-4000-8000-000000000001';
SELECT extensions.is(
  (SELECT status || ':' || internal_notes FROM public.contact_submissions
   WHERE id = '20000000-0000-4000-8000-000000000001'),
  'contacted:updated by synthetic admin test',
  'admin can update permitted status and internal notes'
);
SELECT extensions.throws_ok(
  $$ UPDATE public.contact_submissions
     SET email = 'changed@example.invalid'
     WHERE id = '20000000-0000-4000-8000-000000000001' $$,
  '42501',
  NULL,
  'admin cannot update protected email column'
);
SELECT extensions.throws_ok(
  $$ UPDATE public.contact_submissions
     SET description = 'changed by unauthorized test'
     WHERE id = '20000000-0000-4000-8000-000000000001' $$,
  '42501',
  NULL,
  'admin cannot update protected description column'
);
SELECT extensions.throws_ok(
  $$ INSERT INTO public.contact_submissions
     (full_name, email, project_type, description)
     VALUES ('Synthetic Unauthorized Insert', 'insert@example.invalid', 'website', 'synthetic') $$,
  '42501',
  NULL,
  'admin cannot insert contact submissions directly'
);
SELECT extensions.throws_ok(
  $$ DELETE FROM public.contact_submissions
     WHERE id = '20000000-0000-4000-8000-000000000001' $$,
  '42501',
  NULL,
  'admin cannot delete contact submissions'
);
RESET ROLE;

-- Super-admin can also update the allowed status and notes fields.
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000004', true);
SELECT set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
UPDATE public.contact_submissions
SET status = 'resolved', internal_notes = 'updated by synthetic super-admin test'
WHERE id = '20000000-0000-4000-8000-000000000001';
SELECT extensions.is(
  (SELECT status || ':' || internal_notes FROM public.contact_submissions
   WHERE id = '20000000-0000-4000-8000-000000000001'),
  'resolved:updated by synthetic super-admin test',
  'super_admin can update permitted status and internal notes'
);
RESET ROLE;

SELECT * FROM extensions.finish();
ROLLBACK;
