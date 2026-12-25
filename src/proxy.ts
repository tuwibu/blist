/**
 * Upstream transport over a rotating HTTP proxy, using axios +
 * https-proxy-agent. The agent does CONNECT + TLS to the upstream with the SNI
 * derived from the request URL, so a Cloudflare-fronted host that routes by SNI
 * answers normally instead of 403.
 *
 * The proxy is supplied entirely via the PROXY_URL env var (never hardcoded).
 * A literal `{sid}` in PROXY_URL is replaced with a fresh random id on every
 * request, so each lookup exits from a new upstream IP. Example:
 *   PROXY_URL=http://user-sid-{sid}-t-5:pass@host:3010
 */
import { randomBytes } from 'node:crypto'
import axios from 'axios'
import { HttpsProxyAgent } from 'https-proxy-agent'

export interface UpstreamResponse {
  status: number
  headers: Record<string, string>
  body: string
}

const UPSTREAM_HOST = process.env.UPSTREAM_HOST || 'lookup.binlist.net'
const PROXY_URL = process.env.PROXY_URL ?? ''
const TIMEOUT_MS = Number(process.env.UPSTREAM_TIMEOUT_MS) || 10_000
const SID_PLACEHOLDER = '{sid}'

export class TimeoutError extends Error {
  constructor() {
    super('upstream timed out')
    this.name = 'TimeoutError'
  }
}

export async function proxyGet(path: string): Promise<UpstreamResponse> {
  if (!PROXY_URL) {
    throw new Error('PROXY_URL env var is required (e.g. http://user-sid-{sid}-t-5:pass@host:3010)')
  }
  const proxyUrl = PROXY_URL.includes(SID_PLACEHOLDER)
    ? PROXY_URL.replaceAll(SID_PLACEHOLDER, randomSid())
    : PROXY_URL
  const agent = new HttpsProxyAgent(proxyUrl)

  try {
    const res = await axios.get(`https://${UPSTREAM_HOST}${path}`, {
      httpsAgent: agent,
      proxy: false, // use the agent, ignore any ambient HTTP(S)_PROXY env
      timeout: TIMEOUT_MS,
      responseType: 'text',
      transformResponse: [(d) => d], // keep the raw string, caller parses
      headers: {
        Accept: 'application/json',
        'Accept-Version': '3',
        'User-Agent': 'binlist-proxy',
      },
      validateStatus: () => true, // status mapping is done by the caller
    })
    return {
      status: res.status,
      headers: res.headers as Record<string, string>,
      body: typeof res.data === 'string' ? res.data : JSON.stringify(res.data),
    }
  } catch (err) {
    if (axios.isAxiosError(err) && (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT')) {
      throw new TimeoutError()
    }
    throw err
  }
}

function randomSid(len = 8): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  const bytes = randomBytes(len)
  let out = ''
  for (let i = 0; i < len; i++) out += alphabet[bytes[i]! % alphabet.length]
  return out
}
