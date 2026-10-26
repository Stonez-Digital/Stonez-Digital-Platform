const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

export const onRequest = () =>
  new Response(JSON.stringify({ error: 'Not found' }), {
    status: 404,
    headers: jsonHeaders,
  })
