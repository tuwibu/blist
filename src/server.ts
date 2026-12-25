/**
 * BIN lookup service (plain Node http) — serves a small UI and proxies lookups
 * to binlist.net through a rotating HTTP proxy (see ./proxy.ts). Every /api
 * lookup exits from a fresh upstream IP because the proxy session id is
 * regenerated per request.
 */
import { createServer, type ServerResponse } from 'node:http'
import { PAGE } from './page'
import { proxyGet } from './proxy'

const port = Number(process.env.PORT) || 8787

const server = createServer(async (req, res) => {
  const method = req.method || 'GET'
  if (method !== 'GET' && method !== 'HEAD') {
    return sendJson(res, 405, { error: 'Method not allowed' }, { Allow: 'GET, HEAD' })
  }

  const pathname = new URL(req.url || '/', 'http://localhost').pathname

  if (pathname === '/') {
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    })
    return res.end(method === 'HEAD' ? undefined : PAGE)
  }

  if (pathname === '/health') return sendJson(res, 200, { ok: true })
  if (pathname.startsWith('/api/')) return lookup(res, pathname.slice('/api/'.length))
  return sendJson(res, 404, { error: 'Not found' })
})

server.listen(port, () => {
  console.log(`binlist-proxy listening on http://0.0.0.0:${port}`)
})

async function lookup(res: ServerResponse, bin: string): Promise<void> {
  // At most 8 digits, so a full card number can never be forwarded upstream.
  if (!/^\d{6,8}$/.test(bin)) return sendJson(res, 400, { error: 'BIN must be 6 to 8 digits' })

  try {
    const { status, headers, body } = await proxyGet('/' + bin)

    if (status === 404) return sendJson(res, 404, { error: 'No matching card found' })
    if (status === 429) {
      const retryAfter = headers['retry-after']
      return sendJson(
        res,
        429,
        { error: 'Rate limit reached, try again later' },
        retryAfter ? { 'Retry-After': retryAfter } : {}
      )
    }
    if (status < 200 || status >= 300) {
      console.error('upstream_error', status)
      return sendJson(res, 502, { error: `Lookup service returned ${status}` })
    }

    let data: unknown
    try {
      data = JSON.parse(body)
    } catch {
      console.error('upstream_parse_failed')
      return sendJson(res, 502, { error: 'Lookup service returned an invalid response' })
    }

    // Repeat lookups come from the visitor's browser cache and cost no API quota.
    return sendJson(res, 200, data, { 'Cache-Control': 'private, max-age=86400' })
  } catch (err) {
    const e = err as Error
    console.error('upstream_failed', e.name, e.message)
    return e.name === 'TimeoutError'
      ? sendJson(res, 504, { error: 'Lookup service timed out' })
      : sendJson(res, 502, { error: 'Lookup service unavailable' })
  }
}

function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
  headers: Record<string, string> = {}
): void {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  })
  res.end(JSON.stringify(body))
}
