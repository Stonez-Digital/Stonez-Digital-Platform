/**
 * Resolve a candidate client address only from the Cloudflare client-IP header.
 *
 * This helper is intentionally isolated from the deployed submit-contact
 * function until the Supabase gateway trust boundary is confirmed.
 */
export function getTrustedClientAddress(headers: Headers): string | null {
  const address = headers.get('cf-connecting-ip')?.trim()
  if (!address || address.includes(',') || address.length > 64) return null
  return address
}
