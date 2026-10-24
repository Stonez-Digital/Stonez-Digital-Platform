/**
 * Resolve a candidate client address only from the Cloudflare client-IP header.
 *
 * This helper is intentionally isolated from the deployed submit-contact
 * function until the Supabase gateway trust boundary is confirmed.
 */
function isIPv4(address: string): boolean {
  const parts = address.split('.')
  return parts.length === 4 && parts.every((part) => {
    if (!/^\d{1,3}$/.test(part) || (part.length > 1 && part.startsWith('0'))) return false
    return Number(part) <= 255
  })
}

function isIPv6(address: string): boolean {
  if (!address.includes(':') || /[%\s]/.test(address)) return false
  try {
    const hostname = new URL(`http://[${address}]/`).hostname
    return hostname.startsWith('[') && hostname.endsWith(']')
  } catch {
    return false
  }
}

export function getTrustedClientAddress(headers: Headers): string | null {
  const address = headers.get('cf-connecting-ip')?.trim()
  if (!address || address.includes(',') || address.length > 64) return null
  if (!isIPv4(address) && !isIPv6(address)) return null
  return address
}
