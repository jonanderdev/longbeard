import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const judge = join(root, "eval/design/judge.mjs");
const nodeAgent = (code) => `"${process.execPath}" -e '${code}' {prompt}`;

// A first-round run by hand: two routes of made-up cards, each page with its grid shot, so no Chrome is needed.
function firstRound() {
  const dir = mkdtempSync(join(tmpdir(), "longbeard-judge-"));
  const d = join(dir, ".longbeard/design/direction");
  for (const f of ["screens", "grid", "refs"]) mkdirSync(join(d, f), { recursive: true });
  mkdirSync(join(dir, "docs/design"), { recursive: true });
  writeFileSync(join(dir, "docs/brief.md"), "# Brief\n");
  writeFileSync(join(dir, "docs/design/design-brief.md"), "# Design brief\n");
  writeFileSync(join(dir, "eval-log.md"), "the builder's own account\n");
  writeFileSync(join(d, "board.md"), "# Board\n\n### alpha\n- star: yes\n- like: the big name\n- avoid: the grey frame\n- link: https://example.com/a\n\n### beta\n- like: the strip of pictures\n\n### gamma\n- like: never used\n");
  for (const c of ["alpha", "beta", "gamma"]) writeFileSync(join(d, "refs", `${c}.jpg`), "jpg");
  const rows = [
    { n: "1-first", route: 1, base: "alpha", idea: "the builder's claim", moves: [{ what: "a strip", from: "beta" }], state: "built" },
    { n: "1-phone", route: 1, base: "alpha", moves: [], state: "built" },
    { n: "2-first", route: 2, base: "beta", moves: [], state: "built" },
    { n: "3-first", route: 3, base: "gamma", moves: [], state: "failed", failure: "no time" },
  ];
  writeFileSync(join(d, "screens.json"), JSON.stringify(rows));
  for (const r of rows.slice(0, 3)) {
    writeFileSync(join(d, "screens", `${r.n}.html`), "<!doctype html><h1>Name</h1>");
    writeFileSync(join(d, "grid", `${r.n}.jpg`), "jpg");
  }
  return dir;
}

// The stub judge answers every page in pages.json the same way, and records what its folder held.
const answering = nodeAgent([
  'const fs = require("fs");',
  'const pages = JSON.parse(fs.readFileSync("pages.json", "utf8"));',
  'fs.writeFileSync("seen.json", JSON.stringify({ files: fs.readdirSync(".").concat(fs.readdirSync("pages"), fs.readdirSync("references")), refs: fs.readFileSync("references.md", "utf8"), pages }));',
  'const q = (a) => ({ a, why: "a line | with a bar" });',
  'fs.writeFileSync("judge.json", JSON.stringify({ pages: pages.map((p) => ({ page: p.page, adapted: q(p.page === "2-first" ? "too close" : "adapted"), generic: q("none"), craft: q("clean"), consistent: q("yes") })), routes: [{ route: 1, line: "one product" }], overall: "fine" }));',
].join(" "));

test("judge.mjs hands a fresh agent the pages, their references and the person's words, never the builder's account", () => {
  const dir = firstRound();
  const r = spawnSync(process.execPath, [judge, dir, "--agent", answering], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const out = join(dir, ".longbeard/eval/judge");
  const seen = JSON.parse(readFileSync(join(out, "seen.json"), "utf8"));
  // The built pages only, by route, each with its base and what it borrows from.
  assert.deepEqual(seen.pages.map((p) => [p.page, String(p.route), p.from.join(",")]), [["1-first", "1", "alpha,beta"], ["1-phone", "1", "alpha"], ["2-first", "2", "beta"]]);
  for (const f of ["1-first.jpg", "1-first.html", "alpha.jpg", "beta.jpg", "brief.md", "design-brief.md"]) assert.ok(seen.files.includes(f), f);
  // Only the references the pages use, with the person's words and no link; nothing of the run's log or the builder's claims.
  assert.ok(!seen.files.includes("gamma.jpg") && !seen.files.includes("eval-log.md"));
  assert.match(seen.refs, /the big name/);
  assert.match(seen.refs, /the grey frame/);
  assert.doesNotMatch(seen.refs, /example\.com/);
  assert.doesNotMatch(JSON.stringify(seen.pages), /builder's claim/);
  // The report: a tally and a row per page, a bar in a why kept out of the table's columns.
  const md = readFileSync(join(out, "judge.md"), "utf8");
  assert.match(md, /adapted: 2 adapted, 1 too close, 0 lost/);
  assert.match(md, /\| 2-first \| too close: a line \/ with a bar \|/);
  assert.match(md, /Route 1: one product/);
});

test("judge.mjs judges the prototype's pages when the run reached them", () => {
  const dir = firstRound();
  const p = join(dir, ".longbeard/design/prototype");
  mkdirSync(p, { recursive: true });
  // The pages are captured, so give the run no Chrome: the judge still gets the sources.
  for (const f of ["first", "book"]) writeFileSync(join(p, `${f}.html`), "<!doctype html><h1>Name</h1>");
  const r = spawnSync(process.execPath, [judge, dir, "--agent", answering], { encoding: "utf8", env: { ...process.env, CHROME_PATH: "none" } });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const seen = JSON.parse(readFileSync(join(dir, ".longbeard/eval/judge/seen.json"), "utf8"));
  assert.deepEqual(seen.pages.map((x) => x.page), ["book", "first"]);
  assert.ok(seen.files.includes("book.html"));
});

test("judge.mjs is a report: its verdicts never fail it, a judge that wrote nothing does", () => {
  const dir = firstRound();
  const silent = spawnSync(process.execPath, [judge, dir, "--agent", nodeAgent("0")], { encoding: "utf8" });
  assert.equal(silent.status, 1);
  assert.match(silent.stderr, /no readable judge\.json/);
  assert.equal(spawnSync(process.execPath, [judge, dir], { encoding: "utf8" }).status, 2);
  const empty = mkdtempSync(join(tmpdir(), "longbeard-judge-empty-"));
  assert.equal(spawnSync(process.execPath, [judge, empty, "--agent", answering], { encoding: "utf8" }).status, 1);
  assert.ok(!existsSync(join(empty, ".longbeard/eval/judge")));
});
