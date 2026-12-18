// language: JavaScript (ESM), file: server.js, runtime: Node >= 18
// *No dependencies — serves ./dist. Run `npm run build` first, then `npm start`.*
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, "dist");
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm",
  ".glb": "model/gltf-binary",
  ".hdr": "application/octet-stream",
  ".enc": "application/octet-stream",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
};

const COMPRESSIBLE = /^(text\/|application\/(javascript|json|xml|wasm)|image\/svg)/;

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

function safeJoin(root, reqPath) {
  const decoded = decodeURIComponent(reqPath.split("?")[0]);
  const resolved = path.join(root, decoded);
  return resolved.startsWith(root) ? resolved : null;
}

function cacheControl(absPath) {
  // hashed build assets -> immutable; everything else -> revalidate
  if (absPath.includes(`${path.sep}assets${path.sep}`)) {
    return "public, max-age=31536000, immutable";
  }
  if (absPath.includes(`${path.sep}models${path.sep}`) || absPath.includes(`${path.sep}draco${path.sep}`)) {
    return "public, max-age=604800";
  }
  return "public, max-age=0, must-revalidate";
}

function sendFile(req, res, absPath) {
  const stat = fs.statSync(absPath);
  const type = MIME[path.extname(absPath).toLowerCase()] || "application/octet-stream";
  res.setHeader("Content-Type", type);
  res.setHeader("Cache-Control", cacheControl(absPath));
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.setHeader(k, v);

  const compressible = COMPRESSIBLE.test(type);
  const accept = String(req.headers["accept-encoding"] || "");
  const useBr = compressible && /\bbr\b/.test(accept);
  const useGzip = compressible && !useBr && /\bgzip\b/.test(accept);

  if (useBr || useGzip) {
    res.setHeader("Vary", "Accept-Encoding");
    if (useBr) res.setHeader("Content-Encoding", "br");
    if (useGzip) res.setHeader("Content-Encoding", "gzip");
  }

  if (req.method === "HEAD") {
    res.writeHead(200, { "Content-Length": stat.size });
    return res.end();
  }

  res.writeHead(200);
  const stream = fs.createReadStream(absPath);
  if (useBr) stream.pipe(zlib.createBrotliCompress({ params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } })).pipe(res);
  else if (useGzip) stream.pipe(zlib.createGzip({ level: 6 })).pipe(res);
  else stream.pipe(res);
  stream.on("error", () => res.destroy());
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" });
    return res.end("Method Not Allowed");
  }

  if (!fs.existsSync(DIST)) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("dist/ not found — run `npm run build` first.");
  }

  let absPath = safeJoin(DIST, req.url || "/");
  if (!absPath) {
    res.writeHead(400);
    return res.end("Bad Request");
  }

  // Directory -> index.html
  if (fs.existsSync(absPath) && fs.statSync(absPath).isDirectory()) {
    absPath = path.join(absPath, "index.html");
  }

  // File hit
  if (fs.existsSync(absPath) && fs.statSync(absPath).isFile()) {
    return sendFile(req, res, absPath);
  }

  // Hashed asset miss should be a hard 404, not the SPA shell
  if (path.extname(absPath)) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Not Found");
  }

  // SPA fallback
  const indexFile = path.join(DIST, "index.html");
  if (fs.existsSync(indexFile)) return sendFile(req, res, indexFile);
  res.writeHead(404);
  res.end("Not Found");
});

server.listen(PORT, HOST, () => {
  console.log(`Hadi portfolio → http://localhost:${PORT}`);
});
