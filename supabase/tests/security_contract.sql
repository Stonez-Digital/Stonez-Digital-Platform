-- pgTAP regression checks for the Stonez Digital Supabase security contract.
-- Run against a local/test Supabase database with: supabase test db
-- This test only inspects catalog metadata; it does not insert or update application data.
BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT extensions.plan(23);

SELECT extensions.ok(
  EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname='admin_users' AND c.relrowsecurity),
  'admin_users has RLS enabled'
);
SELECT extensions.ok(
  EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname='contact_submissions' AND c.relrowsecurity),
  'contact_submissions has RLS enabled'
);
SELECT extensions.ok(
  EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname='contact_rate_limits' AND c.relrowsecurity),
  'contact_rate_limits has RLS enabled'
);
SELECT extensions.ok(
  EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='admin_users' AND policyname='Administrators can read their own role' AND cmd='SELECT' AND roles @> ARRAY['authenticated']::name[] AND qual ILIKE '%auth.uid()%' AND qual ILIKE '%user_id%'),
  'admin role lookup is scoped to auth.uid()'
);
SELECT extensions.ok(
  EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='contact_submissions' AND policyname='Administrators can read enquiries' AND cmd='SELECT' AND qual ILIKE '%viewer%' AND qual ILIKE '%admin%' AND qual ILIKE '%auth.uid()%'),
  'enquiry reads require a registered administrator role'
);
SELECT extensions.ok(
  EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='contact_submissions' AND policyname='Editors can update enquiries' AND cmd='UPDATE' AND qual ILIKE '%admin%' AND qual ILIKE '%super_admin%' AND qual ILIKE '%auth.uid()%' AND with_check ILIKE '%super_admin%'),
  'enquiry updates are scoped to admin and super_admin'
);
SELECT extensions.ok(
  NOT has_column_privilege('anon','public.admin_users','user_id','SELECT'),
  'anon cannot read administrator rows'
);
SELECT extensions.ok(
  NOT has_column_privilege('anon','public.contact_submissions','email','SELECT'),
  'anon cannot read contact enquiries'
);
SELECT extensions.ok(
  NOT has_column_privilege('anon','public.contact_rate_limits','key_hash','SELECT'),
  'anon cannot read rate-limit keys'
);
SELECT extensions.ok(
  has_column_privilege('authenticated','public.admin_users','role','SELECT'),
  'authenticated can read its administrator role column'
);
SELECT extensions.ok(
  has_column_privilege('authenticated','public.contact_submissions','full_name','SELECT'),
  'authenticated can read enquiries subject to RLS'
);
SELECT extensions.ok(
  has_column_privilege('authenticated','public.contact_submissions','status','UPDATE'),
  'authenticated has column-level update on enquiry status'
);
SELECT extensions.ok(
  has_column_privilege('authenticated','public.contact_submissions','internal_notes','UPDATE'),
  'authenticated has column-level update on internal notes'
);
SELECT extensions.ok(
  NOT has_table_privilege('authenticated','public.contact_submissions','INSERT'),
  'authenticated cannot insert enquiries directly'
);
SELECT extensions.ok(
  NOT has_table_privilege('authenticated','public.contact_submissions','DELETE'),
  'authenticated cannot delete enquiries'
);
SELECT extensions.ok(
  NOT has_column_privilege('authenticated','public.contact_submissions','email','UPDATE'),
  'authenticated cannot edit enquiry email'
);
SELECT extensions.ok(
  NOT has_column_privilege('authenticated','public.contact_submissions','description','UPDATE'),
  'authenticated cannot edit enquiry description'
);
SELECT extensions.ok(
  NOT has_function_privilege('anon','public.check_contact_rate_limit(text,integer,integer)','EXECUTE'),
  'anon cannot execute the rate-limit RPC'
);
SELECT extensions.ok(
  NOT has_function_privilege('authenticated','public.check_contact_rate_limit(text,integer,integer)','EXECUTE'),
  'authenticated cannot execute the rate-limit RPC'
);
SELECT extensions.ok(
  has_function_privilege('service_role','public.check_contact_rate_limit(text,integer,integer)','EXECUTE'),
  'service_role can execute the rate-limit RPC'
);
SELECT extensions.ok(
  EXISTS (SELECT 1 FROM pg_proc p WHERE p.oid='public.check_contact_rate_limit(text,integer,integer)'::regprocedure AND p.prosecdef AND p.proconfig @> ARRAY['search_path=""']::text[]),
  'rate-limit RPC is SECURITY DEFINER with an empty search_path'
);
SELECT extensions.ok(
  NOT EXISTS (
    SELECT 1 FROM pg_proc p
    WHERE p.oid=to_regprocedure('public.rls_auto_enable()')
      AND (
        has_function_privilege('anon',p.oid,'EXECUTE')
        OR has_function_privilege('authenticated',p.oid,'EXECUTE')
        OR NOT has_function_privilege('service_role',p.oid,'EXECUTE')
      )
  ),
  'optional RLS auto-enable helper is absent or restricted to service_role'
);
SELECT extensions.ok(
  NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='contact_rate_limits'),
  'contact_rate_limits has no client policies and remains default-deny'
);

SELECT * FROM extensions.finish();
ROLLBACK;
