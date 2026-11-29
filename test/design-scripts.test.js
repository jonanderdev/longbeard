import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import vm from "node:vm";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { deflateSync } from "node:zlib";
import assert from "node:assert/strict";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const run = (script, dir, args) => spawnSync(process.execPath, [script, ...args], { cwd: dir, encoding: "utf8" });


// A tiny RGB PNG from raw pixel bytes, one row after another.
function png(width, height, rgb) {
  const crc = (buf) => {
    let c = ~0;
    for (const byte of buf) {
      c ^= byte;
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
    return ~c >>> 0;
  };
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 2, 0, 0, 0], 8);
  const rows = [];
  for (let y = 0; y < height; y++) rows.push(Buffer.from([0, ...rgb.slice(y * width * 3, (y + 1) * width * 3)]));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(Buffer.concat(rows))), chunk("IEND", Buffer.alloc(0))]);
}


test("colours: design-identity's colour options are made by rule, every option passes contrast, and a failing one is left out", () => {
  const colours = join(root, "skills/design-identity/scripts/colours.mjs");
  const out = spawnSync(process.execPath, [colours, "--ground", "#f1ede4", "--ink", "#111111", "--accent", "#fe2601", "--family", "#ebe4e0,#fec704", "--theirs", "#2b4c7e", "--json"], { encoding: "utf8" });
  assert.equal(out.status, 0, out.stderr);
  const { rows } = JSON.parse(out.stdout);
  const grounds = rows.filter((r) => r.row === "ground");
  const accents = rows.filter((r) => r.row === "accent");
  assert.deepEqual(grounds.slice(0, 3).map((r) => r.label), ["as built", "lighter", "darker"]);
  assert.ok(grounds.every((r) => r.contrast >= 4.5));
  assert.equal(grounds.find((r) => r.label === "theirs").ink, "#f7f7f5");
  assert.ok(accents.filter((r) => r.colour !== "none").every((r) => r.contrast >= 3));
  assert.ok(!accents.some((r) => r.colour === "#fec704"), "a yellow under 3:1 on cream is left out");
  assert.ok(accents.some((r) => r.label === "none"));
  const pale = spawnSync(process.execPath, [colours, "--ground", "#fff", "--ink", "#000", "--accent", "#ececec"], { encoding: "utf8" });
  assert.match(pale.stderr, /left out the built accent/);
  assert.equal(spawnSync(process.execPath, [colours, "--ground", "nope", "--ink", "#000"], { encoding: "utf8" }).status, 2);
  // --level AAA: text grounds, inks and accents are left out unless they read at 7:1, 7:1 and 4.5:1.
  const aaa = spawnSync(process.execPath, [colours, "--ground", "#f1ede4", "--ink", "#111111", "--accent", "#fe2601", "--family", "#ebe4e0,#fec704", "--theirs", "#2b4c7e", "--level", "AAA", "--json"], { encoding: "utf8" });
  assert.equal(aaa.status, 0, aaa.stderr);
  const strict = JSON.parse(aaa.stdout).rows;
  assert.ok(strict.filter((r) => r.row !== "accent").every((r) => r.contrast >= 7), "ground and ink rows read at 7:1");
  assert.ok(strict.filter((r) => r.row === "accent" && r.colour !== "none").every((r) => r.contrast >= 4.5));
  assert.ok(accents.some((r) => r.colour === "#fe2601") && !strict.some((r) => r.colour === "#fe2601"), "a red that holds 3:1 on cream is left out at AAA");
  assert.equal(spawnSync(process.execPath, [colours, "--ground", "#fff", "--ink", "#000", "--level", "AAAA"], { encoding: "utf8" }).status, 2);
  // The built ink is part of the look: tan on brown stays tan wherever it reads, not white.
  const tan = JSON.parse(spawnSync(process.execPath, [colours, "--ground", "#3b2416", "--ink", "#d8b98c", "--json"], { encoding: "utf8" }).stdout);
  assert.equal(tan.rows.find((r) => r.label === "as built").ink, "#d8b98c");
  // The text colour has its own row, the built ink first, every option on the ground at 4.5:1.
  const inks = tan.rows.filter((r) => r.row === "ink");
  assert.equal(inks[0].colour, "#d8b98c");
  assert.ok(inks.length >= 3 && inks.every((r) => r.contrast >= 4.5));
  // --roles derives every other role from the three picks, each checked.
  const roles = spawnSync(process.execPath, [colours, "--roles", "--ground", "#f4ecdc", "--ink", "#2a1a10", "--accent", "#f2c94c", "--json"], { encoding: "utf8" });
  assert.equal(roles.status, 0, roles.stderr);
  const by = Object.fromEntries(JSON.parse(roles.stdout).roles.map((r) => [r.role, r]));
  assert.equal(by["button fill"].colour, "#2a1a10", "a yellow under 3:1 on cream does not fill the button");
  assert.equal(by["button label"].colour, "#f4ecdc", "the ground reads on an ink button");
  assert.ok(by["soft text"].contrast >= 4.5 && by["soft text"].colour !== "#2a1a10");
  for (const name of ["hairline", "picture tone", "status ok", "status warn", "status error"]) assert.ok(by[name], name);
});

test("fonts: faces of the same kind only, nearest in shape first, the chosen one on top", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "longbeard-fonts-"));
  const face = (family, category, stroke, extra = {}) => ({ family, category, stroke, classifications: [], subsets: ["latin"], fonts: { 400: {}, 700: {} }, axes: [], popularity: 1, isNoto: false, ...extra });
  const list = {
    familyMetadataList: [
      face("DejaVu Serif", "Serif", "Serif"),
      face("FreeSerif", "Serif", "Serif", { popularity: 2 }),
      face("Caladea", "Serif", "Serif", { popularity: 3 }),
      face("DejaVu Sans", "Sans Serif", "Sans Serif"),
      face("FreeSans", "Sans Serif", "Sans Serif"),
      face("Bitstream Charter", "Serif", "Serif", { fonts: { 700: {} } }),
      face("DejaVu Serif SC", "Serif", "Serif"),
    ],
  };
  writeFileSync(join(dir, "fonts.json"), JSON.stringify(list));
  const fonts = join(root, "skills/design-identity/scripts/fonts.mjs");
  const run = (args) => new Promise((done) => {
    const child = spawn(process.execPath, [fonts, ...args, "--metadata", join(dir, "fonts.json"), "--local"]);
    let stdout = "", stderr = "";
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    child.on("exit", (status) => done({ status, stdout, stderr }));
  });
  const result = await run(["DejaVu Serif", "--json"]);
  if (/No Chrome/.test(result.stderr)) return t.skip("no Chrome installed");
  // --local reads the installed faces, so the test needs DejaVu Serif on the machine.
  if (/--local: it must be installed/.test(result.stderr)) return t.skip("DejaVu Serif is not installed");
  assert.equal(result.status, 0, result.stderr);
  const out = JSON.parse(result.stdout);
  assert.equal(out.chosen.face, "DejaVu Serif");
  // Its neighbours are read from the machine too: with none of them installed there is nothing to order.
  if (out.measured === 0 && out.missed > 0) return t.skip("FreeSerif and Caladea are not installed");
  // Serifs only; not the sans, not a small-caps twin, not one without the weight in use.
  const names = out.rows.map((r) => r.face);
  assert.ok(names.length >= 1 && names.every((n) => ["Caladea", "FreeSerif"].includes(n)), JSON.stringify(names));
  for (const r of out.rows) assert.ok(r.width > 0.3 && r.width < 0.8 && r.contrast > 0.5, JSON.stringify(r));
  assert.ok(out.rows.every((r, i) => i === 0 || out.rows[i - 1].far <= r.far));
  assert.equal((await run(["Their Face"])).status, 1);
  assert.match((await run(["Their Face"])).stderr, /not in Google Fonts' list: say its kind with --kind/);
  assert.equal((await run(["DejaVu Serif", "--weight", "50"])).status, 2);
  // --kind wins over the list's kind: a face Google files wrongly gets a row of what it is.
  const sans = JSON.parse((await run(["DejaVu Serif", "--kind", "sans", "--json"])).stdout);
  assert.ok(sans.rows.length && sans.rows.every((r) => ["DejaVu Sans", "FreeSans"].includes(r.face)), JSON.stringify(sans.rows.map((r) => r.face)));
});

test("links: scans every page of a prototype and says what breaks", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "longbeard-links-"));
  writeFileSync(join(dir, "home.html"), `<a href="menu.html">Menu</a> <a href="#">Order</a> <a href="gone.html">Gone</a> <a href="https://example.com">out</a>
<button>Dead</button><button id="b">Wired</button><div id="p"><button>Delegated</button></div>
<script>document.getElementById("b").addEventListener("click",()=>{});document.getElementById("p").addEventListener("click",()=>{});</script>`);
  writeFileSync(join(dir, "menu.html"), `<a href="basket.html?state=empty">Basket</a><a href="home.html">Home</a><a href="cart.html?item=rye">Add</a>`);
  // State kept in the address: the cart shows its way on only when it holds something.
  writeFileSync(join(dir, "cart.html"), `<script>if (location.search.includes("item")) document.write('<a href="home.html">Pay</a>')</script>`);
  writeFileSync(join(dir, "basket.html"), "Your basket");
  writeFileSync(join(dir, "checkout.html"), `<a href="home.html">home</a>`);
  // A sheet of screenshots in the folder is not a page of the site, so never a dead end.
  writeFileSync(join(dir, "sheet.html"), `<meta name="generator" content="longbeard sheet"><img src="a.png">`);
  const result = spawnSync(process.execPath, [join(root, "skills/design/scripts/links.mjs"), `file://${join(dir, "home.html")}`, "--json"], { encoding: "utf8" });
  if (/No Chrome/.test(result.stderr)) return t.skip("no Chrome installed");
  assert.equal(result.status, 1, result.stderr);
  const out = JSON.parse(result.stdout);
  // Followed from home first; checkout, which no link reaches, is still scanned on its own.
  assert.deepEqual(out.pages.map((p) => p.page), ["home", "menu", "basket", "cart", "checkout"]);
  assert.deepEqual(out.broken.map((b) => b.to), ["gone.html"]);
  assert.deepEqual(out.nowhere.map((n) => n.what), ['link "Order"', 'button "Dead"']);
  assert.deepEqual(out.deadEnds, ["basket"]);
  assert.equal(out.unreached, undefined);
  assert.equal(out.outside.length, 1);
});

test("links: a form that submits to another page and a button that navigates by script are ways on, not dead ends", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "longbeard-links-forms-"));
  // Home has no link at all: its ways on are a form with an action, a button wired to navigate, a form whose script navigates,
  // and a button that only toggles something (not a way on, and not reported as nowhere).
  writeFileSync(join(dir, "home.html"), `<form action="order.html" method="post"><input name="loaf" required><button>Order</button></form>
<button id="go">Next</button>
<form id="f"><input name="email" required><input type="submit" value="Sign up"></form>
<button id="t">Toggle</button>
<script>
document.getElementById("go").addEventListener("click", () => { location.href = "thanks.html"; });
document.getElementById("f").addEventListener("submit", (e) => { e.preventDefault(); location.href = "signed.html"; });
document.getElementById("t").addEventListener("click", () => { document.title = "toggled"; });
</script>`);
  writeFileSync(join(dir, "order.html"), `<a href="home.html">Home</a>`);
  writeFileSync(join(dir, "thanks.html"), `<a href="home.html">Home</a>`);
  writeFileSync(join(dir, "signed.html"), `<a href="home.html">Home</a>`);
  // A page whose only way on is a form to a page that is not there still fails (in a folder of its own, since every page of a folder is scanned).
  const stuckDir = mkdtempSync(join(tmpdir(), "longbeard-links-stuck-"));
  writeFileSync(join(stuckDir, "stuck.html"), `<form action="gone.html"><button>Go</button></form>`);
  const links = join(root, "skills/design/scripts/links.mjs");
  const result = spawnSync(process.execPath, [links, `file://${join(dir, "home.html")}`, "--json"], { encoding: "utf8" });
  if (/No Chrome/.test(result.stderr)) return t.skip("no Chrome installed");
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const out = JSON.parse(result.stdout);
  assert.deepEqual(out.pages.map((p) => p.page), ["home", "order", "thanks", "signed"]);
  assert.deepEqual([out.broken, out.nowhere, out.deadEnds], [[], [], []]);
  const stuck = spawnSync(process.execPath, [links, `file://${join(stuckDir, "stuck.html")}`, "--json"], { encoding: "utf8" });
  assert.equal(stuck.status, 1);
  const bad = JSON.parse(stuck.stdout);
  assert.deepEqual(bad.broken.map((b) => b.to), ["gone.html"]);
  assert.deepEqual(bad.deadEnds, ["stuck"]);
});

test("links: lists what is marked data-standin, says when nothing is, and finds a stand-in picture with no mark", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "longbeard-standins-"));
  mkdirSync(join(dir, "proto"));
  mkdirSync(join(dir, "pictures"));
  for (const f of ["loaf.jpg", "bench.jpg", "own.jpg"]) writeFileSync(join(dir, "pictures", f), "x");
  writeFileSync(join(dir, "pictures", "credits.tsv"), "# name\tfile\tsource\tauthor\tlicence\nloaf\tpictures/loaf.jpg\t\ta\tCC0\nbench\tpictures/bench.jpg\t\ta\tCC0\n");
  // Every page in a prototype's folder is scanned, so each case below is a prototype in a folder of its own.
  const walk = (page, extra = [], folder = "proto") => spawnSync(process.execPath, [join(root, "skills/design/scripts/links.mjs"), `file://${join(dir, folder, page)}`, ...extra], { encoding: "utf8" });
  // Two stand-in pictures (one inside a marked wrapper), one assumed price, one picture of theirs: exactly three listed.
  writeFileSync(join(dir, "proto", "home.html"), `<a href="menu.html">Menu</a>
<img src="../pictures/loaf.jpg" alt="a rye loaf" data-standin="picture">
<div data-standin="picture" data-standin-note="until the bakery's own"><img src="../pictures/bench.jpg" alt="the bench"></div>
<img src="../pictures/own.jpg" alt="the baker">
<p>Rye loaf <span data-standin="fact" data-standin-note="price not in the brief">£4.20</span></p>`);
  writeFileSync(join(dir, "proto", "menu.html"), `<a href="home.html">Home</a><img src="../pictures/own.jpg" alt="the baker">`);
  const result = walk("home.html", ["--json"]);
  if (/No Chrome/.test(result.stderr)) return t.skip("no Chrome installed");
  assert.equal(result.status, 0, result.stderr + result.stdout);
  const out = JSON.parse(result.stdout);
  assert.deepEqual(out.standins.map((s) => [s.page, s.kind, s.note]), [
    ["home", "picture", ""],
    ["home", "picture", "until the bakery's own"],
    ["home", "fact", "price not in the brief"],
  ]);
  assert.deepEqual(out.standins.map((s) => s.what), ["a rye loaf (loaf.jpg)", "the bench (bench.jpg)", "£4.20"]);
  assert.deepEqual(out.unmarked, []);
  assert.match(walk("home.html").stdout, /^stand-ins: 3 \(2 picture, 1 fact\)/m);
  // Everything theirs: nothing listed, and the text says so.
  mkdirSync(join(dir, "theirs"));
  writeFileSync(join(dir, "theirs", "theirs.html"), `<a href="back.html">on</a><img src="../pictures/own.jpg" alt="the baker"><p>£4.20</p>`);
  writeFileSync(join(dir, "theirs", "back.html"), `<a href="theirs.html">back</a>`);
  const none = walk("theirs.html", [], "theirs");
  assert.equal(none.status, 0, none.stdout);
  assert.match(none.stdout, /^stand-ins: none marked$/m);
  assert.doesNotMatch(none.stdout, /^stand-in /m);
  // A picture from credits.tsv with no mark is a finding; a marked one beside it is not.
  mkdirSync(join(dir, "loose"));
  writeFileSync(join(dir, "loose", "back.html"), `<a href="loose.html">back</a>`);
  writeFileSync(join(dir, "loose", "loose.html"), `<a href="back.html">on</a><img src="../pictures/loaf.jpg" alt="a rye loaf"><div data-standin="picture"><img src="../pictures/bench.jpg" alt=""></div>`);
  const loose = walk("loose.html", [], "loose");
  assert.equal(loose.status, 1, loose.stdout);
  assert.match(loose.stdout, /^unmarked   loose: picture loaf\.jpg is a stand-in/m);
  assert.doesNotMatch(loose.stdout, /unmarked.*bench/);
  assert.match(loose.stdout, /^stand-ins: 1 \(1 picture\)/m);
});

// A picture with type in it, drawn by rule: hollow letters (an "o" a block) on a light ground, a
// headline of five tall ones, a body line of small ones, and a patch of noise standing for a photo.
function typePicture(flipped = false) {
  const W = 400, H = 300, rgb = new Array(W * H * 3).fill(244);
  const dot = (x, y, v) => { const i = (y * W + (flipped ? W - 1 - x : x)) * 3; rgb[i] = v[0]; rgb[i + 1] = v[1]; rgb[i + 2] = v[2]; };
  const letter = (x0, y0, w, h, s, ink) => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (x < x0 + s || x >= x0 + w - s || y < y0 + s || y >= y0 + h - s) dot(x, y, ink);
  };
  for (let i = 0; i < 5; i++) letter(30 + i * 52, 40, 40, 60, 8, [20, 20, 20]);
  for (let i = 0; i < 12; i++) letter(30 + i * 12, 200, 8, 12, 2, [20, 20, 20]);
  let seed = 7;
  const rand = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  for (let y = 150; y < 260; y++) for (let x = 260; x < 380; x++) dot(x, y, [rand() * 255, rand() * 255, rand() * 255].map(Math.round));
  return png(W, H, rgb);
}

test("fonts --shape: a picture's measured shape stands in for a face; its kind must be said", () => {
  const fonts = join(root, "skills/design-identity/scripts/fonts.mjs");
  const run = (args) => spawnSync(process.execPath, [fonts, ...args], { encoding: "utf8" });
  assert.equal(run(["--shape", "width=0.5,xheight=0.5"]).status, 2, "no --kind");
  assert.equal(run(["--shape", "width=0.5,height=2", "--kind", "serif"]).status, 2, "an unknown measure");
  assert.equal(run(["--shape", "width=0.5", "--kind", "serif", "Georgia"]).status, 2, "a face and a shape at once");
  assert.match(run(["--shape", "width=-1", "--kind", "serif"]).stderr, /--shape width=/);
});

