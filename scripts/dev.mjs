// Builds, serves dist/ and rebuilds when a file changes.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";

const port = Number(process.env.PORT || 4321);
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain" };
const build = () => {
  try {
    execFileSync(process.execPath, ["scripts/build.mjs"], { stdio: "inherit" });
  } catch {
    console.error("Build failed. Fix the error above and save again.");
  }
};
build();
let timer;
for (const dir of ["content", "src", "examples", "scripts"])
  fs.watch(dir, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(build, 150);
  });
const dist = path.resolve("dist");
http
  .createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    let file = path.join(dist, url);
    if (url.endsWith("/")) file = path.join(file, "index.html");
    const ok = file.startsWith(dist) && fs.existsSync(file) && fs.statSync(file).isFile();
    if (!ok) file = path.join(dist, "404.html");
    res.writeHead(ok ? 200 : 404, { "content-type": `${types[path.extname(file)] || "application/octet-stream"}; charset=utf-8`, "cache-control": "no-store" });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
