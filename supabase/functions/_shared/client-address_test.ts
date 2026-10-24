import { assertEquals } from 'jsr:@std/assert@1.0.14'
import { getTrustedClientAddress } from './client-address.ts'

Deno.test('reads a single valid cf-connecting-ip value', () => {
  assertEquals(getTrustedClientAddress(new Headers({ 'cf-connecting-ip': '203.0.113.9' })), '203.0.113.9')
  assertEquals(getTrustedClientAddress(new Headers({ 'cf-connecting-ip': '2001:db8::1' })), '2001:db8::1')
})

Deno.test('does not fall back to forwarding headers', () => {
  const headers = new Headers({
    'x-real-ip': '198.51.100.7',
    'x-forwarded-for': '198.51.100.8, 203.0.113.9',
  })
  assertEquals(getTrustedClientAddress(headers), null)
})

Deno.test('rejects missing, blank, and comma-separated values', () => {
  assertEquals(getTrustedClientAddress(new Headers()), null)
  assertEquals(getTrustedClientAddress(new Headers({ 'cf-connecting-ip': '  ' })), null)
  assertEquals(
    getTrustedClientAddress(new Headers({ 'cf-connecting-ip': '203.0.113.9, 198.51.100.1' })),
    null,
  )
})

Deno.test('rejects malformed IP addresses', () => {
  for (const value of ['not-an-ip', '999.999.999.999', '203.0.113.9 garbage', '2001:::1', '010.0.0.1']) {
    assertEquals(getTrustedClientAddress(new Headers({ 'cf-connecting-ip': value })), null)
  }
})

Deno.test('rejects implausibly long values', () => {
  assertEquals(getTrustedClientAddress(new Headers({ 'cf-connecting-ip': 'x'.repeat(65) })), null)
})
