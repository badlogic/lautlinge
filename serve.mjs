// The built site on http://localhost:8123, built again for every page load.
import { execFileSync } from "node:child_process";
import { createReadStream, existsSync } from "node:fs";
import { createServer } from "node:http";
import { extname, normalize } from "node:path";

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".avif": "image/avif", ".png": "image/png", ".mp3": "audio/mpeg", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
createServer((req, res) => {
	const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
	if (path === "/") {
		try { execFileSync("node", ["build.mjs"], { stdio: "inherit" }); } catch (e) { res.writeHead(500).end(String(e)); return; }
	}
	const file = `build${path === "/" ? "/index.html" : path}`;
	if (path.includes("..") || !extname(file) || !existsSync(file)) { res.writeHead(404).end(); return; }
	res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
	createReadStream(file).pipe(res);
}).listen(Number(process.env.PORT ?? 8123), "127.0.0.1", () => console.log("http://localhost:" + (process.env.PORT ?? 8123)));
