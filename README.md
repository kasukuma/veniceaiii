# Venice.ai transparent reverse proxy

A minimal Express + TypeScript reverse proxy. The `/` route and every other path are forwarded to the HTTPS origin in `proxy.config.js`; no landing page, admin panel, or login form is added. WebSocket upgrades are enabled, and upstream cookie domains are rewritten for the proxy host. The app does not log request bodies, cookies, or authorization headers.

## Run

```sh
npm install
npm run dev
```

Open `http://127.0.0.1:3000/`. For a trusted TLS-terminating tunnel only, start with `HOST=0.0.0.0 npm run dev`. Do not share a public unauthenticated proxy: anyone able to reach it may use your upstream account/session.

## Venice compatibility status

The homepage and a Next.js static asset were verified to return HTTP 200 through the proxy. In the current test, `/chat/agent` remained on Venice's loading screen when accessed through the proxy, so the complete Agentic Chat and login flow are **not verified** and should not be represented as working. A generic reverse proxy cannot guarantee compatibility with Venice's evolving frontend, anti-bot controls, OAuth/passkey flows, service workers, CSP/origin checks, or APIs/identity providers hosted on other domains. Authentication callbacks may reject a proxied origin.

Separately, in Venice's direct public Guest session (not through this proxy), sending `こんにちは` succeeded and returned a Japanese greeting. For dependable use, prefer Venice's official `https://venice.ai/chat/agent` / `https://venice.ai/chat/v2` UI or its official API. Log in only in a trusted browser and never send passwords or session cookies to an operator.

## Configuration

Edit `proxy.config.js` to set a trusted HTTPS upstream origin. Requests cannot choose or override the upstream, preventing this app from becoming an open proxy. Do not enable request tracing that records credentials or prompts.
