import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";

const scripts = join(dirname(fileURLToPath(import.meta.url)), "../skills/design-moodboard/scripts");
const { check, PARTS, KINDS } = await import(join(scripts, "check-refs.mjs"));

function folder(board, pictures = ["a.jpg", "b.jpg"]) {
  const dir = mkdtempSync(join(tmpdir(), "longbeard-refs-"));
  mkdirSync(join(dir, "refs"));
  for (const p of pictures) writeFileSync(join(dir, "refs", p), "x");
  writeFileSync(join(dir, "board.md"), board);
  return dir;
}

const good = `# Board

### r1
- link: none
- shot: refs/a.jpg
- kind: site
- parts: hero nav
- tags: serif, airy
- like: the quiet grid
- star: yes

### r2
- shot: refs/b.jpg
- kind: poster
- part: footer
`;

test("a good references folder passes, with what it holds counted", () => {
  const r = check(folder(good));
  assert.deepEqual(r.problems, []);
  assert.equal(r.cards, 2);
  assert.equal(r.likes, 1);
  assert.equal(r.stars, 1);
  assert.deepEqual(r.parts, { hero: 1, nav: 1, footer: 1 });
  assert.deepEqual(r.kinds, { site: 1, poster: 1 });
});

test("a missing picture or a name twice is a problem; an unknown part only a warning", () => {
  const r = check(folder(`### r1\n- shot: refs/gone.jpg\n\n### r1\n- shot: refs/a.jpg\n- parts: hero banner\n`));
  assert.ok(r.problems.some((p) => /gone\.jpg is not there/.test(p)));
  assert.ok(r.problems.some((p) => /used twice/.test(p)));
  assert.ok(r.warnings.some((w) => /"banner"/.test(w)));
  const cli = spawnSync(process.execPath, [join(scripts, "check-refs.mjs"), folder("### x\n- link: none\n")], { encoding: "utf8" });
  assert.equal(cli.status, 1);
  assert.match(cli.stdout, /no shot or frames/);
});

test("the format doc lists the same parts and kinds as the checker", () => {
  const doc = readFileSync(join(scripts, "../references/references.md"), "utf8");
  assert.ok(doc.includes("`" + PARTS.join(" ") + "`"));
  assert.ok(doc.includes(KINDS.join(" | ")));
});

test("the moodboard groups a references card by its first part and shows its tags and star", () => {
  const dir = folder(good);
  const out = join(dir, "board.html");
  const r = spawnSync(process.execPath, [join(scripts, "moodboard.mjs"), join(dir, "board.md"), "--out", out], { cwd: dir, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  const html = readFileSync(out, "utf8");
  assert.match(html, /data-title="r1" data-topic="Home"/);
  assert.match(html, /data-title="r2" data-topic="Footer"/);
  assert.match(html, /serif, airy/);
  assert.match(html, /Starred/);
});
