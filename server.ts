import express from "express";
import http from "node:http";
import { createRequire } from "node:module";
import { createProxyMiddleware } from "http-proxy-middleware";

// Keep upstream selection in proxy.config.js; never derive it from request input.
const require = createRequire(import.meta.url);
const config = require("./proxy.config.js") as { target: string };
const target = new URL(config.target);
if (target.protocol !== "https:") {
  throw new Error("proxy.config.js target must use HTTPS");
}

const app = express();
const server = http.createServer(app);
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "127.0.0.1";

app.disable("x-powered-by");

const proxy = createProxyMiddleware({
  target: target.origin,
  changeOrigin: true,
  ws: true,
  xfwd: true,
  autoRewrite: true,
  protocolRewrite: "https",
  cookieDomainRewrite: "",
  // Do not log request bodies, cookies, authorization headers or upstream errors.
  on: {
    error: (_err, _req, res) => {
      if ("writeHead" in res && !res.headersSent) {
        (res as http.ServerResponse).writeHead(502, { "content-type": "text/plain; charset=utf-8" });
        (res as http.ServerResponse).end("Upstream proxy error");
      }
    },
  },
});

// All paths, including /, are passed directly through; there is no landing/admin UI.
app.use("/", proxy);
server.on("upgrade", proxy.upgrade);
server.listen(port, host, () => {
  // Safe operational status only; no user or upstream data is emitted.
  console.log(`Reverse proxy listening at http://${host}:${port} -> ${target.origin}`);
});
