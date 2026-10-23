-- Keep the public-schema RLS auto-enable event-trigger function out of reach
-- of browser roles. Some Supabase environments do not install this project-level
-- helper, so guard the grant change to keep fresh local resets reproducible.
DO $$
BEGIN
  IF to_regprocedure('public.rls_auto_enable()') IS NOT NULL THEN
    EXECUTE 'REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.rls_auto_enable() TO service_role';
  END IF;
END;
$$;
