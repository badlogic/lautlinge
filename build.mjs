// Builds the site into build/: one script, one stylesheet, the assets under a folder named after their content, so
// browsers may keep them for ever and a deploy never mixes versions. No dependencies.
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";

const names = (dir, end) => readdirSync(dir).filter((f) => f.endsWith(end)).sort().map((f) => f.slice(0, -end.length));
const images = names("assets/img", ".avif");
const sounds = names("assets/sound", ".mp3");
const js = readdirSync("src/js").filter((f) => f.endsWith(".js")).sort().map((f) => readFileSync(`src/js/${f}`, "utf8")).join("\n");
const css = readFileSync("src/style.css", "utf8");
const page = readFileSync("src/index.html", "utf8");

const hash = createHash("sha256");
for (const text of [js, css, page]) hash.update(text);
for (const [dir, list, end] of [["img", images, ".avif"], ["sound", sounds, ".mp3"]])
	for (const n of list) hash.update(n).update(readFileSync(`assets/${dir}/${n}${end}`));
const id = hash.digest("hex").slice(0, 10);
const base = `/a/${id}`;

// every sound and picture the code names has to exist: a missing one is silent in the game
const missing = [...js.matchAll(/"([vlwxs]_[a-z0-9_]+)"/g)].map((m) => m[1]).filter((k) => !k.endsWith("_") && !sounds.includes(k) && !sounds.includes(`${k}_any`));
missing.push(...[...js.matchAll(/src\("([a-z0-9_]+)"\)/g)].map((m) => m[1]).filter((k) => !images.includes(k)));
for (const [, id] of js.matchAll(/\{id:"(\w+)"/g))
	for (const p of "w00 w01 w02 w10 w11 w12 w13 w20 w21 w22 back cheer slimed sit".split(" ")) if (!images.includes(`${id}_${p}`)) missing.push(`${id}_${p}`);
if (missing.length) throw new Error(`missing assets: ${[...new Set(missing)].join(", ")}`);

rmSync("build", { recursive: true, force: true });
mkdirSync(`build${base}`, { recursive: true });
cpSync("assets/img", `build${base}/img`, { recursive: true });
cpSync("assets/sound", `build${base}/sound`, { recursive: true });
cpSync("assets/andika.woff2", `build${base}/andika.woff2`);
cpSync("public", "build", { recursive: true });
const lists = `const ASSETS=${JSON.stringify(base)},IMAGES=${JSON.stringify(images)},SOUNDS=${JSON.stringify(sounds)};\n`;
writeFileSync(`build${base}/app.js`, lists + js);
writeFileSync(`build${base}/style.css`, css);
writeFileSync("build/index.html", page.replaceAll("%ASSETS%", base));
console.log(`build ${id}: ${images.length} pictures, ${sounds.length} sounds`);
