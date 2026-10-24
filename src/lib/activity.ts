import type { SupabaseClient } from '@supabase/supabase-js'

export type ActivityEvent =
  | 'login.success'
  | 'logout'
  | 'password.recovery_requested'
  | 'password.updated'
  | 'page.view'

export async function recordActivity(
  client: SupabaseClient,
  userId: string,
  eventType: ActivityEvent,
  details: Record<string, string | boolean | number | null> = {},
  actorEmail: string | null = null,
) {
  const { error } = await client.from('audit_logs').insert({
    actor_user_id: userId,
    actor_email: actorEmail,
    event_type: eventType,
    source: 'client',
    details,
  })
  if (error) {
    // Activity logging must never block sign-in, sign-out, or password recovery.
    console.warn('Activity event could not be recorded.', error.message)
  }
}
