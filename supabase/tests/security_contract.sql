-- Read-only security contract checks for the Stonez Digital Supabase schema.
-- Run with: supabase test db (or execute this file against a trusted test database).
-- This file deliberately performs catalog checks only; it does not insert or update data.
DO $$
DECLARE
  policy_count integer;
  function_config text;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname = 'admin_users' AND c.relrowsecurity
  ) THEN
    RAISE EXCEPTION 'Security contract failed: public.admin_users must have RLS enabled';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname = 'contact_submissions' AND c.relrowsecurity
  ) THEN
    RAISE EXCEPTION 'Security contract failed: public.contact_submissions must have RLS enabled';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname = 'contact_rate_limits' AND c.relrowsecurity
  ) THEN
    RAISE EXCEPTION 'Security contract failed: public.contact_rate_limits must have RLS enabled';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'admin_users'
      AND policyname = 'Administrators can read their own role'
      AND cmd = 'SELECT'
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%auth.uid()%'
      AND qual ILIKE '%user_id%'
  ) THEN
    RAISE EXCEPTION 'Security contract failed: admin role lookup must be scoped to auth.uid()';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'contact_submissions'
      AND policyname = 'Administrators can read enquiries'
      AND cmd = 'SELECT'
      AND qual ILIKE '%viewer%'
      AND qual ILIKE '%admin%'
      AND qual ILIKE '%auth.uid()%'
  ) THEN
    RAISE EXCEPTION 'Security contract failed: enquiry reads must require a registered administrator role';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'contact_submissions'
      AND policyname = 'Editors can update enquiries'
      AND cmd = 'UPDATE'
      AND qual ILIKE '%admin%'
      AND qual ILIKE '%super_admin%'
      AND qual ILIKE '%auth.uid()%'
      AND with_check ILIKE '%super_admin%'
  ) THEN
    RAISE EXCEPTION 'Security contract failed: enquiry updates must be limited to admin and super_admin';
  END IF;

  IF has_column_privilege('anon', 'public.admin_users', 'user_id', 'SELECT')
     OR has_column_privilege('anon', 'public.contact_submissions', 'email', 'SELECT')
     OR has_column_privilege('anon', 'public.contact_rate_limits', 'key_hash', 'SELECT') THEN
    RAISE EXCEPTION 'Security contract failed: anon must not read administrator, enquiry, or rate-limit data';
  END IF;

  IF NOT has_column_privilege('authenticated', 'public.admin_users', 'role', 'SELECT')
     OR NOT has_column_privilege('authenticated', 'public.contact_submissions', 'full_name', 'SELECT')
     OR NOT has_column_privilege('authenticated', 'public.contact_submissions', 'status', 'UPDATE')
     OR NOT has_column_privilege('authenticated', 'public.contact_submissions', 'internal_notes', 'UPDATE') THEN
    RAISE EXCEPTION 'Security contract failed: authenticated administrator UI permissions are missing';
  END IF;

  IF has_table_privilege('authenticated', 'public.contact_submissions', 'INSERT')
     OR has_table_privilege('authenticated', 'public.contact_submissions', 'DELETE')
     OR has_column_privilege('authenticated', 'public.contact_submissions', 'email', 'UPDATE')
     OR has_column_privilege('authenticated', 'public.contact_submissions', 'description', 'UPDATE') THEN
    RAISE EXCEPTION 'Security contract failed: browser roles must not insert/delete enquiries or edit protected fields';
  END IF;

  IF has_function_privilege('anon', 'public.check_contact_rate_limit(text,integer,integer)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.check_contact_rate_limit(text,integer,integer)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.check_contact_rate_limit(text,integer,integer)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Security contract failed: rate-limit RPC must be callable only by service_role';
  END IF;

  SELECT p.proconfig::text INTO function_config
  FROM pg_proc p
  WHERE p.oid = 'public.check_contact_rate_limit(text,integer,integer)'::regprocedure
    AND p.prosecdef;

  IF function_config IS NULL OR function_config NOT LIKE '%search_path=""%' THEN
    RAISE EXCEPTION 'Security contract failed: rate-limit RPC must be SECURITY DEFINER with an empty search_path';
  END IF;

  IF to_regprocedure('public.rls_auto_enable()') IS NOT NULL
     AND (
       has_function_privilege('anon', 'public.rls_auto_enable()', 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.rls_auto_enable()', 'EXECUTE')
       OR NOT has_function_privilege('service_role', 'public.rls_auto_enable()', 'EXECUTE')
     ) THEN
    RAISE EXCEPTION 'Security contract failed: RLS auto-enable helper execution must be restricted';
  END IF;

  SELECT count(*) INTO policy_count
  FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'contact_rate_limits';

  IF policy_count <> 0 THEN
    RAISE EXCEPTION 'Security contract failed: contact_rate_limits should remain inaccessible through client roles (no client policies)';
  END IF;

  RAISE NOTICE 'Security contract passed: RLS, admin policies, field-level grants, and service-only RPC verified';
END;
$$;
