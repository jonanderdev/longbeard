#!/usr/bin/env node
// Two scored runs side by side, blind: one sheet per concept (in each run's order), set A above set B,
// the first screen, the phone view and the key page. Which run is A changes from sheet to sheet at
// random; key.json says which, for after the owner has picked.
//
//   node eval/design/compare.mjs --out <folder> <run a> <run b>
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const o = args.indexOf("--out");
const out = o === -1 ? "" : resolve(args.splice(o, 2)[1] ?? "");
if (!out || args.length !== 2) {
  console.error("usage: node eval/design/compare.mjs --out <folder> <run a> <run b>");
  process.exit(2);
}
const runs = args.map((r) => resolve(r));
const routesOf = (run) => {
  const dir = join(run, ".longbeard/eval/shots");
  if (!existsSync(dir)) {
    console.error(`compare: ${run} has no shots; run score.mjs on it first`);
    process.exit(1);
  }
  const by = {};
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".jpg")).sort()) {
    const [route, ...kind] = f.replace(/\.jpg$/, "").split("-");
    (by[route] ??= {})[/first/.test(kind.join("-")) ? "first" : /phone/.test(kind.join("-")) ? "phone" : "key"] = join(dir, f);
  }
  return Object.values(by);
};
const [a, b] = runs.map(routesOf);
mkdirSync(out, { recursive: true });
const key = {};
const n = Math.min(a.length, b.length);
for (let i = 0; i < n; i++) {
  const flip = Math.random() < 0.5;
  const [top, bottom] = flip ? [b[i], a[i]] : [a[i], b[i]];
  key[`route ${i + 1}`] = { A: runs[flip ? 1 : 0], B: runs[flip ? 0 : 1] };
  const col = (set) =>
    ["first", "phone", "key"].map((k) => (set[k] ? `<figure class="${k}"><img src="${pathToFileURL(set[k]).href}"><figcaption>${k === "key" ? "key page" : k === "first" ? "first screen" : "phone"}</figcaption></figure>` : "")).join("");
  const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;background:#e9e7e3;font:500 22px system-ui;color:#222}h2{margin:0;padding:28px 32px 0;font-size:32px}
.row{display:flex;gap:28px;align-items:flex-start;padding:20px 32px}figure{margin:0}figcaption{margin-top:8px;font-size:18px}
.first img{width:1100px}.phone img{width:300px;max-height:1600px;object-fit:cover;object-position:top}.key img{width:900px;max-height:1600px;object-fit:cover;object-position:top}
</style><h2>Route ${i + 1}, set A</h2><div class="row">${col(top)}</div><h2>Route ${i + 1}, set B</h2><div class="row">${col(bottom)}</div>`;
  const page = join(out, `route-${i + 1}.html`);
  writeFileSync(page, html);
  const capture = join(here, "../../skills/design/scripts/capture.mjs");
  const r = spawnSync(process.execPath, [capture, pathToFileURL(page).href, "--out", join(out, `route-${i + 1}.jpg`), "--width", "2420"], { encoding: "utf8" });
  if (r.status !== 0) console.error(`compare: route ${i + 1} sheet not captured: ${r.stderr.trim()}`);
}
writeFileSync(join(out, "key.json"), JSON.stringify(key, null, 2) + "\n");
console.log(`${n} sheets in ${out}; key.json says which run is A on each, for after the picks`);
