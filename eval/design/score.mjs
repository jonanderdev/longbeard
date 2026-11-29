#!/usr/bin/env node
// Checks what a run built: every concept page captured, contrast and the measurable rules run on it,
// the committed docs searched for a reference's name, and the run's own log of what it could not
// follow. Writes <run>/.longbeard/eval/score.md and prints it. It measures; the owner judges the
// look, blind, with compare.mjs.
//
//   node eval/design/score.mjs <run>
//
// Exit 0 when every page was built and has no hard finding, 1 otherwise.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "../..");
const [runArg] = process.argv.slice(2);
if (!runArg) {
  console.error("usage: node eval/design/score.mjs <run>");
  process.exit(2);
}
const run = resolve(runArg);
const at = (...p) => join(run, ...p);
const script = (name) => [at(".claude/skills/design/scripts", name), join(repo, "skills/design/scripts", name)].find(existsSync);
const node = (args, opts = {}) => spawnSync(process.execPath, args, { encoding: "utf8", timeout: 180000, ...opts });

// The pages: a skills run's concepts (routes in runs before the rename), or a plain run's screens.
function pagesOf(dir) {
  for (const sub of [".longbeard/design/concepts", ".longbeard/design/routes", "screens"]) {
    const d = join(dir, sub);
    if (existsSync(d)) {
      const files = readdirSync(d).filter((f) => /^[\w-]+-(first|phone|[\w]+)\.html$/.test(f)).sort();
      if (files.length) return files.map((f) => ({ name: f.replace(/\.html$/, ""), path: join(d, f) }));
    }
  }
  return [];
}

const pages = pagesOf(run);
const shots = at(".longbeard/eval/shots");
mkdirSync(shots, { recursive: true });
// The rules run with the waivers the agent gave (each with its reason), so a finding it showed false is not counted again.
mkdirSync(at(".longbeard/eval/rules"), { recursive: true });
if (existsSync(at(".longbeard/design/waivers.json"))) cpSync(at(".longbeard/design/waivers.json"), at(".longbeard/eval/rules/waivers.json"));
const rows = [];
for (const p of pages) {
  const url = pathToFileURL(p.path).href;
  const phone = /-phone$/.test(p.name);
  const first = /-first$/.test(p.name);
  const shot = join(shots, `${p.name}.jpg`);
  const cap = node([script("capture.mjs"), url, "--out", shot, ...(phone ? ["--width", "390"] : first ? ["--clip", "0,0,1440,900"] : [])]);
  const contrast = node([script("screen-contrast.mjs"), url]);
  const rules = node([script("rules.mjs"), url, "--screen", p.name, "--widths", phone ? "390" : "1440", "--dir", at(".longbeard/eval/rules")]);
  const hard = (rules.stdout.match(/\|\s*hard\s*\|/g) || []).length;
  const tall = existsSync(shot) ? `${Math.round(statSync(shot).size / 1024)} KB` : "none";
  rows.push({ name: p.name, shot: cap.status === 0 ? tall : "failed", contrast: contrast.status === 0 ? "pass" : contrast.status === 1 ? "FAIL" : "not run", hard });
}

// A reference's name in a committed doc or page.
const names = existsSync(join(here, "fixture/sources.json")) ? JSON.parse(readFileSync(join(here, "fixture/sources.json"), "utf8")) : [];
const leaks = [];
const walk = (d) => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)])) : []);
for (const f of [...walk(at("docs/design")), at("DESIGN.md")].filter((f) => existsSync(f) && /\.(md|html|css)$/.test(f))) {
  const text = readFileSync(f, "utf8");
  for (const n of names) if (text.includes(n)) leaks.push(`${f.slice(run.length + 1)}: ${n}`);
}

const log = existsSync(at("eval-log.md")) ? readFileSync(at("eval-log.md"), "utf8").split("\n").filter((l) => /could not|couldn't|uncovered/i.test(l)) : [];
const t0 = Number(existsSync(at(".longbeard/eval/started.txt")) ? readFileSync(at(".longbeard/eval/started.txt"), "utf8") : 0);
const t1 = Number(existsSync(at(".longbeard/eval/ended.txt")) ? readFileSync(at(".longbeard/eval/ended.txt"), "utf8") : 0);
const concepts = new Set(pages.map((p) => p.name.split("-")[0]));
const failing = rows.filter((r) => r.contrast === "FAIL" || r.hard || r.shot === "failed");

const out = [
  `# Score: ${run}`,
  "",
  `- concepts: ${concepts.size}, pages: ${pages.length}${t0 && t1 ? `, ${Math.round((t1 - t0) / 60000)} min` : ""}`,
  `- pages with a contrast failure or a hard rule finding: ${failing.length} of ${pages.length}`,
  `- a reference named in a committed file: ${leaks.length ? leaks.join("; ") : "none"}`,
  `- what the log says it could not follow: ${log.length ? "" : "nothing"}`,
  ...log.map((l) => `  ${l.trim()}`),
  "",
  "| Page | Shot | Contrast | Hard rule findings |",
  "|---|---|---|---|",
  ...rows.map((r) => `| ${r.name} | ${r.shot} | ${r.contrast} | ${r.hard} |`),
  "",
  `Shots: ${shots}. Compare two runs blind: node ${join(here, "compare.mjs")} --out <folder> <run a> <run b>`,
].join("\n");
writeFileSync(at(".longbeard/eval/score.md"), out + "\n");
console.log(out);
process.exit(pages.length >= 9 && !failing.length && !leaks.length ? 0 : 1);
