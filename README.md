# binlist-proxy

Small Node service (plain `node:http` + TypeScript) that serves a BIN-lookup UI
and proxies lookups to [binlist.net](https://binlist.net) through a **rotating
HTTP proxy**. A fresh proxy session id is generated per request, so every lookup
exits from a different upstream IP.

## How it works

`lookup.binlist.net` sits behind Cloudflare and routes by TLS SNI. The service
sends each lookup through the proxy with `https-proxy-agent`, which does
CONNECT + TLS using the SNI from the request URL — so the upstream answers
normally and per-request proxy rotation beats per-IP rate limits.

The proxy is supplied **entirely via the `PROXY_URL` env var** — nothing is
hardcoded. A literal `{sid}` in the URL is replaced with a random id on every
request (that is the rotation point).

## Layout

| File            | Role                                                  |
| --------------- | ----------------------------------------------------- |
| `src/server.ts` | `node:http` server — UI route, `/api/:bin`, `/health` |
| `src/proxy.ts`  | axios + `https-proxy-agent` transport, sid rotation   |
| `src/page.ts`   | The static HTML UI                                    |

## Routes

- `GET /` — lookup UI
- `GET /api/:bin` — JSON lookup (6–8 digit BIN), proxied upstream
- `GET /health` — `{ ok: true }`

## Run anywhere with docker compose (pull-only, no build)

The image is public on GHCR, so no `docker login` is needed. On any host:

```bash
cp .env.example .env          # then edit .env, set PROXY_URL
docker compose up -d          # pulls ghcr.io/tuwibu/blist:latest and runs
```

`pull_policy: always` pulls the latest image on every `up`; there is no `build`
stanza, so it never builds locally. `docker compose` auto-loads `PROXY_URL` from
`.env` in the same directory.

## Run locally (dev)

```bash
npm install
npm run typecheck
PROXY_URL='http://user-sid-{sid}-t-5:pass@host:3010' npm start   # http://localhost:8787
```

## CI/CD

`.github/workflows/docker-publish.yml` builds and pushes to GHCR on:

- push to `main` / `master` → tags `latest` + `sha-<short>`
- push of a `v*` tag → that version tag
- manual `workflow_dispatch`

It authenticates with the built-in `GITHUB_TOKEN` (`packages: write`) — no extra
secret needed. **After the first publish, set the package to Public** in the
repo's *Packages → Package settings* so `docker compose up -d` can pull without
logging in.

Prerequisite — this folder must be the GitHub repo `tuwibu/blist`:

```bash
git init && git add . && git commit -m "init binlist-proxy"
git branch -M main
git remote add origin git@github.com:tuwibu/blist.git
git push -u origin main
```

## Configuration

| Env                   | Required | Default              |
| --------------------- | -------- | -------------------- |
| `PROXY_URL`           | **yes**  | —                    |
| `PORT`                | no       | `8787`               |
| `UPSTREAM_HOST`       | no       | `lookup.binlist.net` |
| `UPSTREAM_TIMEOUT_MS` | no       | `10000`              |

`PROXY_URL` format: `http://<user-with-{sid}>:<pass>@<host>:<port>`. The service
exits with an error if it is unset.

## Notes

- Each request = a new proxy session id (`...-sid-<random>-t-5`) → new upstream IP.
- Repeat lookups are cached client-side for 24h (`Cache-Control: private, max-age=86400`).
