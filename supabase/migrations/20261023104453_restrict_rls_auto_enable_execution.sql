-- Keep the public-schema RLS auto-enable event-trigger function out of reach
-- of browser roles. The event trigger remains owned by postgres and continues
-- to run for DDL; direct execution is reserved for the trusted service role.
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rls_auto_enable() TO service_role;
