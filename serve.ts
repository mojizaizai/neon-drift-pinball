// serve.ts — tiny local static server for play-testing: node serve.ts, then open http://localhost:8080
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "game");
const types: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg" };
createServer((req, res) => {
  const path = join(root, req.url === "/" ? "index.html" : (req.url ?? "").split("?")[0]);
  if (!existsSync(path)) { res.writeHead(404); res.end("not found"); return; }
  res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" });
  res.end(readFileSync(path));
}).listen(8080, () => console.log("Neon Drift Pinball at http://localhost:8080"));
