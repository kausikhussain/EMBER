// Local verification server for the exported site. Production hosting is configured separately.
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";

const root = resolve(process.cwd(), "out");
const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT must be a valid TCP port.");

const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };
const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") { response.writeHead(405, { Allow: "GET, HEAD" }); response.end(); return; }
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url || "/", "http://localhost").pathname); }
  catch { response.writeHead(400); response.end("Bad request"); return; }
  const relative = normalize(pathname).replace(/^[/\\]+/, "");
  let file = resolve(root, relative);
  if (file !== root && !file.startsWith(root + sep)) { response.writeHead(403); response.end("Forbidden"); return; }
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    const details = await stat(file);
    if (!details.isFile()) throw new Error("Not a file");
    response.writeHead(200, { "Content-Type": mime[extname(file)] || "application/octet-stream", "Content-Length": details.size, "X-Content-Type-Options": "nosniff" });
    if (request.method === "HEAD") response.end(); else createReadStream(file).pipe(response);
  } catch { response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); response.end("Not found"); }
});
server.listen(port, "127.0.0.1", () => console.log(`Static export available at http://127.0.0.1:${port}`));
