#!/usr/bin/env node
// A second look at a finished run, by a fresh agent with no stake in the build. score.mjs measures
// facts (contrast, clipped text, the tells); this asks what only an eye can: is each page its
// reference adapted, or copied? Is any part of it generic? Is the craft clean? Do a route's pages
// look like one product? It is a report the owner reads beside the sheets, never a gate and never
// something to tune the skills against: it exits 0 whatever it says.
//
//   node eval/design/judge.mjs <run> --agent 'claude -p {prompt} --allowedTools Read Write'
//   node eval/design/judge.mjs <run> --agent …  --timeout 20      minutes, default 20
//
// Which pages: a run that reached the pages (.longbeard/design/prototype/) is judged on those, as
// one route; a first-round run (--short, --from) on the round's screens (screens.json), by route.
// The judge works in a fresh folder outside the run, so it sees only what the owner would hand a
// critic: each page's picture and source, the pictures of the references it is built from, the
// person's own words on each (what they like, what they leave out), the product brief and the
// design brief. Never the run's log, its readings or the builder's own account of what it meant.
// Writes, in <run>/.longbeard/eval/judge/: judge.json (its answers), judge.md (the same as a table),
// and the folder it worked in.
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "../..");
const args = process.argv.slice(2);
const flag = (name, def = "") => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? def : (args.splice(i, 2)[1] ?? "");
};
const agent = flag("agent");
const timeoutMinutes = Number(flag("timeout", "20"));
const [runArg] = args;
if (!runArg || args.length !== 1 || !agent || !(timeoutMinutes > 0)) {
  console.error("usage: node eval/design/judge.mjs <run> --agent \"claude -p {prompt} --allowedTools Read Write\" [--timeout <minutes, default 20>]");
  process.exit(2);
}
const run = resolve(runArg);
const at = (...p) => join(run, ...p);
const dirDir = at(".longbeard/design/direction");
const protoDir = at(".longbeard/design/prototype");
const read = (p) => (existsSync(p) ? readFileSync(p, "utf8") : "");

// The run's own Chrome when it has one (a short run's is offline, with the fixture's faces).
if (existsSync(at(".longbeard/eval/chrome")) && process.env.CHROME_PATH !== "none") process.env.CHROME_PATH = at(".longbeard/eval/chrome");
const capture = [at(".claude/skills/design-direction/scripts/capture.mjs"), join(repo, "skills/design-direction/scripts/capture.mjs")].find(existsSync);

// ------------------------------------------------------------------ what was built from what
let list = [], chosen = null;
try {
  const j = JSON.parse(read(join(dirDir, "screens.json")) || "null");
  list = Array.isArray(j) ? j : j?.screens ?? [];
  chosen = Array.isArray(j) ? null : j?.chosen ?? null;
} catch {}
const rows = list.filter((r) => r && r.n != null && r.state !== "failed");
const routeOf = (r) => r.route ?? String(r.n).split("-")[0];

// The pages to judge: the prototype's when there are any, else the round's.
const pages = [];
const protoFiles = existsSync(protoDir) ? readdirSync(protoDir).filter((f) => f.endsWith(".html")).sort() : [];
if (protoFiles.length) {
  const route = rows.filter((r) => chosen == null || String(routeOf(r)) === String(chosen));
  const base = route[0]?.base ?? null;
  const from = [...new Set([base, ...route.flatMap((r) => (r.moves ?? []).map((m) => m.from))].filter(Boolean))];
  for (const f of protoFiles) pages.push({ id: f.replace(/\.html$/, ""), route: chosen ?? 1, html: join(protoDir, f), shot: "", width: 1440, base, from });
} else {
  for (const r of rows) {
    const html = join(dirDir, "screens", `${r.n}.html`);
    if (!existsSync(html)) continue;
    const grid = ["jpg", "png"].map((e) => join(dirDir, "grid", `${r.n}.${e}`)).find(existsSync) ?? "";
    pages.push({ id: String(r.n), route: routeOf(r), html, shot: grid, width: /phone/.test(String(r.n)) ? 390 : 1440, base: r.base ?? null, from: [...new Set([r.base, ...(r.moves ?? []).map((m) => m.from)].filter(Boolean))] });
  }
}
if (!pages.length) {
  console.error(`judge: no pages to judge in ${run} (no .longbeard/design/prototype/ pages, and no built screens in screens.json)`);
  process.exit(1);
}

// The board: each card's picture and the person's own words on it.
const board = read(join(dirDir, "board.md"));
const cards = new Map();
for (const part of board.split(/^### /m).slice(1)) {
  const [head, ...lines] = part.split("\n");
  const name = head.trim();
  const words = lines.filter((l) => /^- (like|avoid|why-they|star):/.test(l)).join("\n");
  const shot = lines.find((l) => /^- shot:/.test(l))?.replace(/^- shot:\s*/, "").trim();
  const picture = [shot && at(shot), ...["jpg", "png", "webp"].flatMap((e) => [join(dirDir, "refs", `${name}.${e}`), at("moodboard", `${name}.${e}`)])].find((p) => p && existsSync(p));
  cards.set(name, { words, picture });
}

// ------------------------------------------------------------------ the judge's folder
const work = mkdtempSync(join(tmpdir(), "judge-"));
mkdirSync(join(work, "pages"), { recursive: true });
mkdirSync(join(work, "references"), { recursive: true });
for (const [src, to] of [[at("docs/brief.md"), "brief.md"], [at("docs/design/design-brief.md"), "design-brief.md"]]) if (existsSync(src)) cpSync(src, join(work, to));
const missing = [];
for (const p of pages) {
  const out = join(work, "pages", `${p.id}.jpg`);
  if (p.shot) cpSync(p.shot, out);
  else if (capture) {
    const c = spawnSync(process.execPath, [capture, pathToFileURL(p.html).href, "--out", out, "--width", String(p.width)], { encoding: "utf8", timeout: 120000 });
    if (c.status !== 0) missing.push(`${p.id}: ${(c.stderr || "").trim().split("\n").at(-1) || "no capture"}`);
  }
  // The source too, so a part that only looks generic can be read for what it is.
  cpSync(p.html, join(work, "pages", `${p.id}.html`));
}
const used = [...new Set(pages.flatMap((p) => p.from))];
const refs = [];
for (const name of used) {
  const c = cards.get(name);
  if (c?.picture) cpSync(c.picture, join(work, "references", `${name}${c.picture.match(/\.\w+$/)[0]}`));
  refs.push(`## ${name}\n${c?.picture ? `picture: references/${name}${c.picture.match(/\.\w+$/)[0]}` : "picture: none"}\n${c?.words || "(no words from the person)"}`);
}
writeFileSync(join(work, "references.md"), `# The person's references, and their own words on each\n\n${refs.join("\n\n")}\n`);
writeFileSync(join(work, "pages.json"), `${JSON.stringify(pages.map((p) => ({ page: p.id, route: p.route, picture: `pages/${p.id}.jpg`, source: `pages/${p.id}.html`, base: p.base, from: p.from })), null, 1)}\n`);

const prompt = [
  "You are a senior designer at a studio, asked for a second opinion on pages another designer built for a client. You did not build them and have nothing riding on them.",
  "brief.md is the product, design-brief.md what the client asked of the look. pages.json lists each page: its picture and source, its route (pages of one route are meant to be one product), the reference it is developed from (base) and the references it borrows from (from). references.md has each reference's picture and the client's own words on it: what they like, and what they leave out.",
  "Look at every page picture at full size, beside the pictures of its references. Read a page's source only to settle what a part is.",
  "For each page answer four questions, each with one word and one line of why that names what you see:",
  "adapted: is the page its reference's idea redrawn for this product (`adapted`), so close it reads as the reference with new words (`too close`), or has the idea been lost (`lost`)?",
  "generic: is any part what any site of this kind would have, a stock pattern rather than this design's own (default form fields, a plain calendar, a row of equal cards, a template footer)? `none`, or `some`, and name the parts.",
  "craft: is it clean (`clean`), a few things off (`rough`: name them), or messy (`messy`: name what)? Alignment, spacing, type, crops, overlaps that cover what matters, anything broken.",
  "consistent: with the other pages of its route, does it read as the same product (`yes`, `partly`, `no`)? With one page in its route, `yes`.",
  "A bold or modern look may break a soft rule on purpose (huge type, overlaps, wide empty space, display type over a picture). When the client's references do it, it is the look, not a fault; judge whether it is deliberate and carried well.",
  "Never judge by your own taste: judge by the client's references and words and the design brief.",
  "Call a reference only by its name in pages.json: never a site, studio or person you read in its picture.",
  "Write judge.json in this folder: {\"pages\": [{\"page\": \"<id>\", \"adapted\": {\"a\": \"<word>\", \"why\": \"<line>\"}, \"generic\": {…}, \"craft\": {…}, \"consistent\": {…}}], \"routes\": [{\"route\": <route>, \"line\": \"<one line on the route as a set>\"}], \"overall\": \"<one line>\"}.",
  "Work alone in this folder, start no helpers, and stop once judge.json is written.",
].join(" ");
writeFileSync(join(work, "PROMPT.txt"), `${prompt}\n`);
console.log(`judge: ${pages.length} pages, ${used.length} references, in ${work}${missing.length ? `\njudge: no picture of ${missing.join("; ")}` : ""}\nrunning: ${agent} <prompt>`);

const status = await runAgent(work, prompt);

// ------------------------------------------------------------------ the report
const dest = at(".longbeard/eval/judge");
mkdirSync(dest, { recursive: true });
cpSync(work, dest, { recursive: true });
let answer = null;
try {
  answer = JSON.parse(read(join(work, "judge.json")));
} catch {}
if (!answer || !Array.isArray(answer.pages)) {
  console.error(`judge: the agent ${status.timedOut ? `was stopped after ${timeoutMinutes} minutes` : `exited ${status.code}`} with no readable judge.json`);
  process.exit(1);
}
const cell = (q) => (q ? `${q.a ?? "?"}: ${String(q.why ?? "").replace(/\|/g, "/").replace(/\n/g, " ")}` : "not answered");
const table = [
  "| page | adapted | generic | craft | consistent |",
  "|---|---|---|---|---|",
  ...pages.map((p) => {
    const a = answer.pages.find((x) => String(x.page) === p.id);
    return `| ${p.id} | ${a ? [cell(a.adapted), cell(a.generic), cell(a.craft), cell(a.consistent)].join(" | ") : "not answered | | | "} |`;
  }),
];
const tally = (q, words) => words.map((w) => `${answer.pages.filter((x) => x[q]?.a === w).length} ${w}`).join(", ");
const summary = [`adapted: ${tally("adapted", ["adapted", "too close", "lost"])}`, `generic: ${tally("generic", ["none", "some"])}`, `craft: ${tally("craft", ["clean", "rough", "messy"])}`, `consistent: ${tally("consistent", ["yes", "partly", "no"])}`].join("; ");
const md = [
  "# The judge's report",
  "",
  "A fresh agent's second look, read beside the sheets. Not a score and not a gate: never tune the skills against it.",
  "",
  summary,
  "",
  ...table,
  "",
  ...(answer.routes ?? []).map((r) => `- Route ${r.route}: ${r.line}`),
  ...(answer.overall ? ["", `Overall: ${answer.overall}`] : []),
  "",
].join("\n");
writeFileSync(join(dest, "judge.md"), md);
console.log(md);
console.log(`judge: ${join(dest, "judge.md")}`);
process.exit(0);

// The agent, as run.mjs runs it: through the shell, the prompt at {prompt} or last, in its own process group.
function runAgent(cwd, text) {
  const line = agent.includes("{prompt}") ? agent.replaceAll("{prompt}", '"$LB_PROMPT"') : `${agent} "$LB_PROMPT"`;
  const env = { ...process.env, LB_PROMPT: text, CLAUDE_CODE_DISABLE_BACKGROUND_TASKS: "1" };
  delete env.CLAUDE_AUTO_BACKGROUND_TASKS;
  return new Promise((done) => {
    const child = spawn("/bin/sh", ["-c", line], { cwd, stdio: "inherit", env, detached: true });
    let timedOut = false;
    const stop = () => {
      try {
        process.kill(-child.pid, "SIGKILL");
      } catch {
        child.kill("SIGKILL");
      }
    };
    const timer = setTimeout(() => ((timedOut = true), stop()), timeoutMinutes * 60000);
    child.on("error", (e) => {
      console.error(`judge: ${e.message}`);
      process.exit(1);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      done({ code, timedOut });
    });
  });
}
