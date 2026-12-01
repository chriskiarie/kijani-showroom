import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("out");
const port = Number(process.env.PORT ?? 4173);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".hdr": "image/vnd.radiance",
  ".glb": "model/gltf-binary",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".ico": "image/x-icon",
};

async function findFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const candidates = [];
  const joined = path.join(root, clean);
  if (!joined.startsWith(root)) return null;
  candidates.push(joined);
  if (clean.endsWith("/")) candidates.push(path.join(joined, "index.html"));
  else candidates.push(`${joined}.html`, path.join(joined, "index.html"));
  for (const candidate of candidates) {
    try {
      const info = await stat(candidate);
      if (info.isFile()) return candidate;
    } catch {
      /* keep looking */
    }
  }
  return null;
}

createServer(async (req, res) => {
  try {
    const file = await findFile(req.url ?? "/");
    if (!file) {
      // Same as the real hosts: serve the exported 404 page with a 404 status.
      const notFound = await readFile(path.join(root, "404.html")).catch(() => Buffer.from("<h1>404</h1>"));
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      res.end(notFound);
      return;
    }
    const body = await readFile(file);
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    res.end(body);
  } catch (error) {
    res.writeHead(500, { "Content-Type": "text/plain" });
    res.end(String(error));
  }
}).listen(port, () => {
  console.log(`static out/ on http://localhost:${port}`);
});
