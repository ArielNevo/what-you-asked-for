// Local preview at /what-you-asked-for/, with byte ranges so the films can be scrubbed as on the live host.
import { createServer } from "node:http"; import { createReadStream, statSync } from "node:fs"; import { extname, join, normalize } from "node:path";
const T = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".mp4": "video/mp4", ".vtt": "text/vtt; charset=utf-8", ".woff2": "font/woff2", ".xml": "application/xml" }, B = "/what-you-asked-for/";
process.chdir(new URL(".", import.meta.url).pathname.split("/").map(decodeURIComponent).join("/"));
createServer((q, r) => {
  let p = decodeURIComponent(q.url.split("?")[0]); if (!p.startsWith(B)) { r.writeHead(302, { location: B }); return r.end(); }
  p = normalize(p.slice(B.length)); if (p === "." || p.endsWith("/")) p += "/index.html"; if (p.startsWith("..")) { r.writeHead(403); return r.end(); }
  const f = join("docs", p); let s; try { s = statSync(f); if (!s.isFile()) throw 0; } catch { r.writeHead(404); return r.end("not found"); }
  const h = { "content-type": T[extname(f)] || "application/octet-stream", "accept-ranges": "bytes" }, m = /bytes=(\d*)-(\d*)/.exec(q.headers.range || "");
  if (m) { const a = m[1] ? +m[1] : s.size - +m[2], b = m[1] && m[2] ? Math.min(+m[2], s.size - 1) : s.size - 1; r.writeHead(206, { ...h, "content-range": `bytes ${a}-${b}/${s.size}`, "content-length": b - a + 1 }); return createReadStream(f, { start: a, end: b }).pipe(r); }
  r.writeHead(200, { ...h, "content-length": s.size }); createReadStream(f).pipe(r);
}).listen(4391, "127.0.0.1", () => console.log("http://127.0.0.1:4391" + B));
