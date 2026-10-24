import { createServer } from 'node:http'

let rateLimitCalls = 0
let submissionInserts = 0
const rateLimitKeyHashes = []

const server = createServer(async (req, res) => {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const bodyText = Buffer.concat(chunks).toString('utf8')
  const path = new URL(req.url ?? '/', 'http://127.0.0.1').pathname

  const json = (status, value) => {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
    res.end(JSON.stringify(value))
  }

  if (req.method === 'GET' && path === '/_health') {
    json(200, { ok: true })
    return
  }

  if (req.method === 'GET' && path === '/_stats') {
    json(200, { rateLimitCalls, submissionInserts, rateLimitKeyHashes })
    return
  }

  if (req.method === 'POST' && path === '/rest/v1/rpc/check_contact_rate_limit') {
    rateLimitCalls += 1
    const body = JSON.parse(bodyText || '{}')
    if (body.p_window_seconds !== 3600 || body.p_max_requests !== 5 || !/^[a-f0-9]{64}$/.test(body.p_key_hash ?? '')) {
      json(400, { message: 'Unexpected rate-limit RPC payload' })
      return
    }
    rateLimitKeyHashes.push(body.p_key_hash)\n    json(200, true)
    return
  }

  if (req.method === 'POST' && path === '/rest/v1/contact_submissions') {
    const row = JSON.parse(bodyText || '{}')
    if (typeof row.full_name !== 'string' || typeof row.email !== 'string' ||
        typeof row.project_type !== 'string' || typeof row.description !== 'string') {
      json(400, { message: 'Unexpected contact insert payload' })
      return
    }
    submissionInserts += 1
    res.writeHead(201, { 'content-length': '0', 'cache-control': 'no-store' })
    res.end()
    return
  }

  json(404, { message: 'Unexpected mock Supabase route', path })
})

server.listen(54321, '127.0.0.1')
