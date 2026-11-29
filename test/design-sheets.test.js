import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";

const skills = join(dirname(fileURLToPath(import.meta.url)), "../skills");
const script = (skill, name) => join(skills, skill, "scripts", name);

// A project outside any git tree, so the scripts resolve paths against it.
function project(files) {
  const dir = mkdtempSync(join(tmpdir(), "longbeard-sheets-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return dir;
}

test("sheet: a local path with # ? % or a space is encoded in src", () => {
  const name = "refs/a #1 b?c 100%.jpg";
  const dir = project({ [name]: "jpg" });
  const result = spawnSync(process.execPath, [script("design-direction", "sheet.mjs"), "sheet.html", name], { cwd: dir, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.ok(readFileSync(join(dir, "sheet.html"), "utf8").includes(`<img src="refs/a%20%231%20b%3Fc%20100%25.jpg"`));
});

test("contact-sheet: its usage names every option", () => {
  const dir = project({});
  const result = spawnSync(process.execPath, [script("design-direction", "contact-sheet.mjs")], { cwd: dir, encoding: "utf8" });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /--per 36\] \[--cols 6\] \[--contain\]/);
});
