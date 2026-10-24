-- Permit signed-in editor roles to update only the fields exposed by the admin UI.
-- Row-level policy "Editors can update enquiries" still restricts rows to admin/super_admin.
GRANT UPDATE (status, internal_notes) ON TABLE public.contact_submissions TO authenticated;
