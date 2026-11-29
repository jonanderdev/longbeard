import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const run = join(root, "eval/design/run.mjs");

function write(path, text) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

test("run.mjs builds a project with the design skills, the router, CLAUDE.md, the references and the answers", () => {
  const out = join(mkdtempSync(join(tmpdir(), "lb-eval-")), "p");
  // A fixture of its own, so nothing is fetched.
  const fx = mkdtempSync(join(tmpdir(), "lb-fx-"));
  write(join(fx, "docs/brief.md"), "# Brief\n\n## Key screens\n- home: who\n- booking: book\n\n## Position\n- x\n");
  write(join(fx, "answers.md"), "# answers\n");
  write(join(fx, "references/board.md"), "### 01-a\n- shot: refs/01-a.jpg\n- like: it\n");
  write(join(fx, "board/01-a.jpg"), "x".repeat(2000));
  write(join(fx, "pictures/dog.jpg"), "x");
  const r = spawnSync(process.execPath, [run, "--out", out, "--fixture", fx], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr + r.stdout);
  for (const f of ["AGENTS.md", "answers.md", "references/board.md", "references/refs/01-a.jpg", "pictures/dog.jpg", ".claude/skills/design/SKILL.md", ".agents/skills/design-identity/SKILL.md", "PROMPT.txt"]) assert.ok(existsSync(join(out, f)), f);
  assert.equal(readFileSync(join(out, "CLAUDE.md"), "utf8"), "@AGENTS.md\n");
  assert.match(readFileSync(join(out, "PROMPT.txt"), "utf8"), /answers\.md/);
  // The eval never searches for pictures.
  assert.match(readFileSync(join(out, ".claude/skills/design/scripts/pictures.mjs"), "utf8"), /stand-in for pictures\.mjs/);
});

test("run.mjs refuses a folder inside the repo, and --plain without an agent", () => {
  assert.equal(spawnSync(process.execPath, [run, "--out", join(root, "x")], { encoding: "utf8" }).status, 2);
  assert.equal(spawnSync(process.execPath, [run, "--out", join(tmpdir(), "lb-plain-x"), "--plain"], { encoding: "utf8" }).status, 2);
});
