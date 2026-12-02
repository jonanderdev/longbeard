#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const curatedFile = join(root, "beard.json");
const SKILLS_CLI = "skills@1.7.2";
const START = "<!-- longbeard:start -->";
const END = "<!-- longbeard:end -->";
const START_OLD = "<!-- long-beard:start -->";
const END_OLD = "<!-- long-beard:end -->";

const help = `Long Beard

Drop this into a project so the agents you already use produce better work.
The catalog is beard.json. The command is longbeard, via npx in the project.

  npm install --save-dev @jonandev/longbeard
  npx longbeard init
  npx longbeard update
  npx longbeard list
  npx longbeard --version

  npx longbeard init [--design | --full] [--global] [--all] [--skill add-on] [--no-addons] [--yes] [--agent cursor]
  npx longbeard update [--full] [--global] [--all] [--skill add-on] [--force] [--yes]
  npx longbeard add <source> --skill <name> --author <name> --why <text> [--when text]
  npx longbeard remove <name>

init installs missing skills from beard.json. A skill already present for an agent is left there.
update installs anything new, refreshes only items in beard-lock.json, and rewrites the AGENTS.md block.
A skill written here is copied from the installed package when its version moved, and the line says which versions.
A kit (Matt Pocock's) is every skill its author publishes. update adds new ones, and removes any skill the catalog or its kit no longer lists, unless you edited it.
Install the package first (npm install -D @jonandev/longbeard@latest); update does not fetch it.
add in a project writes beard.local.json (an extra, not a second kit). remove omits a kit skill here.
init lists the add-ons in a terminal, some already ticked. --all takes every add-on; --skill takes one; --no-addons takes none.
Each of those skips the list. An add-on you took stays and refreshes on update.
--agent skips the agent list and installs for that tool. Repeat it.
init asks, in a terminal, whether you want the whole pipeline or design only. --design is the answer for design only: the
brief, the design skills, design-check and the Figma skills, with a router of just those stages. --full is the whole pipeline.
Without either, a first init in a terminal asks, and one that cannot ask installs the whole pipeline.
beard-lock.json records a design-only install, and update keeps to it. init --full or update --full adds the rest.
--force replaces local edits of skills this command installed, and removes edited ones the catalog dropped.
--yes skips prompts and uses the catalog agents (cursor, claude-code) and, on a first init, the ticked add-ons.
This does not install marketplace plugins or replace Cursor or Claude commands.
`;

const color = Boolean(process.stdout.isTTY);
function paint(code, text) {
  return color ? `\x1b[${code}m${text}\x1b[0m` : text;
}
const bold = (text) => paint("1", text);
const dim = (text) => paint("2", text);
const green = (text) => paint("32", text);
const yellow = (text) => paint("33", text);
const cyan = (text) => paint("36", text);

function fail(message) {
  console.error(message);
  process.exit(1);
}

function say(text = "") {
  console.log(text && !text.startsWith(" ") ? `  ${text}` : text);
}

function heading(title, flags, agents) {
  const where = flags.global ? "this machine" : "this project";
  const shape = flags.shape && flags.shape !== "full" ? ` · ${curated().shapes?.[flags.shape]?.label ?? flags.shape}` : "";
  say();
  say(bold("Long Beard"));
  say(dim(`${title} · ${where}${shape} · ${agents.join(", ")}`));
  say();
}

function nameWidth(groups) {
  const names = groups.flat().map((skill) => skill.name);
  if (names.length === 0) return 16;
  return Math.max(16, ...names.map((name) => name.length));
}

function rows(label, paintLabel, skills, note, width) {
  if (skills.length === 0) return;
  say(paintLabel(label));
  for (const skill of skills) {
    const extra = [skill.author, skill.note, skill.why].filter(Boolean);
    const rest = extra.length > 0 ? dim(`  ${extra.join(" · ")}`) : "";
    say(`  ${skill.name.padEnd(width)}${rest}`);
  }
  if (note) say(`  ${dim(note)}`);
  say();
}

function plan(kind, flags, agents, classified) {
  heading(kind, flags, agents);
  const refresh = kind === "update" ? (flags.force ? [...classified.ours, ...classified.edited] : classified.ours) : [];
  const heldEdits = kind === "update" && !flags.force ? classified.edited : [];
  const already = kind === "update" ? classified.theirs : [...classified.theirs, ...classified.ours, ...classified.edited];
  const width = nameWidth([already, heldEdits, refresh, classified.missing, classified.later ?? []]);
  rows("already there", yellow, already, "Present for that agent. Not copied again.", width);
  rows("your edits", yellow, heldEdits, "Changed after this command installed them. Pass --force to replace them.", width);
  rows("refresh", cyan, refresh, "In beard-lock.json. Pull the author's current files.", width);
  rows("install", green, classified.missing, "", width);
  rows("later", dim, classified.later ?? [], "In the catalog. This version only installs skills.", width);
  if (classified.writes.length > 0) {
    say(cyan("will write"));
    for (const file of classified.writes) say(`  ${file}`);
    say();
  }
  if (classified.missing.length === 0 && refresh.length === 0 && heldEdits.length === 0) {
    say(dim("Nothing new to install."));
    say();
  }
}

function finish(lines) {
  for (const line of lines) say(line);
  say();
}

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

function writeJson(file, value) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

// A skill name becomes a folder name and, on Windows, part of a shell line. Only
// lowercase letters, digits and hyphens get that far, and never a leading hyphen.
function isSkillName(name) {
  return typeof name === "string" && /^[a-z0-9][a-z0-9-]*$/.test(name);
}

function checkNames(names, where) {
  for (const name of names) {
    if (!isSkillName(name)) {
      fail(`${where} has "${name}", which is not a skill name. Use lowercase letters, digits and hyphens.`);
    }
  }
}

function parseArgs(argv) {
  const flags = {
    global: false,
    all: false,
    force: false,
    yes: false,
    optional: false,
    noAddons: false,
    design: false,
    full: false,
    agents: [],
    skill: [],
    why: "",
    when: "",
    author: "",
    license: "",
  };
  const positionals = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--global" || arg === "-g") flags.global = true;
    else if (arg === "--all") flags.all = true;
    else if (arg === "--force") flags.force = true;
    else if (arg === "--yes" || arg === "-y") flags.yes = true;
    else if (arg === "--optional") flags.optional = true;
    else if (arg === "--no-addons") flags.noAddons = true;
    else if (arg === "--design") flags.design = true;
    else if (arg === "--full") flags.full = true;
    else if (arg === "--help" || arg === "-h") flags.help = true;
    else if (arg === "--version" || arg === "-V") flags.version = true;
    else if (arg === "--agent" || arg === "-a") flags.agents.push(take(argv, ++i, arg));
    else if (arg === "--skill" || arg === "-s") flags.skill.push(take(argv, ++i, arg));
    else if (arg === "--why") flags.why = take(argv, ++i, arg);
    else if (arg === "--when") flags.when = take(argv, ++i, arg);
    else if (arg === "--author") flags.author = take(argv, ++i, arg);
    else if (arg === "--license") flags.license = take(argv, ++i, arg);
    else if (arg.startsWith("-")) fail(`Unknown flag: ${arg}\n\n${help}`);
    else positionals.push(arg);
  }
  return { command: positionals[0] || "help", rest: positionals.slice(1), flags };
}

function take(argv, index, flag) {
  if (index >= argv.length || argv[index].startsWith("-")) fail(`${flag} needs a value`);
  return argv[index];
}

function inRepository() {
  return resolve(process.cwd()) === resolve(root);
}

function extraFile(flags, forWrite = false) {
  if (flags.global) {
    const next = join(homedir(), ".longbeard", "beard.local.json");
    if (forWrite) return next;
    const prev = join(homedir(), ".long-beard", "extra.json");
    return existsSync(next) || !existsSync(prev) ? next : prev;
  }
  const next = join(process.cwd(), "beard.local.json");
  if (forWrite) return next;
  const prev = join(process.cwd(), "long-beard.json");
  return existsSync(next) || !existsSync(prev) ? next : prev;
}

function lockFile(flags, forWrite = false) {
  if (flags.global) {
    const next = join(homedir(), ".longbeard", "beard-lock.json");
    if (forWrite) return next;
    const prev = join(homedir(), ".long-beard", "beard-lock.json");
    return existsSync(next) || !existsSync(prev) ? next : prev;
  }
  return join(process.cwd(), "beard-lock.json");
}

function curated() {
  const manifest = readJson(curatedFile);
  checkNames(catalog(manifest).map((item) => item.name), "beard.json");
  return manifest;
}

function catalog(manifest) {
  return manifest.items ?? manifest.skills ?? [];
}

function kind(item) {
  return item.kind || "skill";
}

function extraState(flags) {
  if (inRepository() && !flags.global) return { items: [], omit: [] };
  const file = extraFile(flags);
  if (!existsSync(file)) return { items: [], omit: [] };
  const data = readJson(file);
  const state = { items: data.items ?? data.skills ?? [], omit: data.omit ?? [] };
  checkNames([...state.items.map((item) => item.name), ...state.omit], file);
  return state;
}

function writeExtra(flags, state) {
  writeJson(extraFile(flags, true), {
    omit: state.omit ?? [],
    items: state.items ?? [],
  });
}

// A kit is what its author publishes: the skills in their plugin manifest, else
// every folder in their skills/. Read at install time so a new or retired skill
// follows the author, not this catalog. Read once per run.
const kitCache = new Map();
function kitSkills(item) {
  if (!kitCache.has(item.source)) kitCache.set(item.source, fetchKit(item));
  return kitCache.get(item.source);
}

async function fetchKit(item) {
  const repo = item.source.match(/github\.com\/([^/]+\/[^/#?]+)/)?.[1]?.replace(/\.git$/, "");
  if (!repo) fail(`${item.name}: a kit needs a GitHub source.`);
  // update retires what this list leaves out, so a failed fetch must stop here,
  // never fall through to a guess. Only a missing manifest (404) falls back.
  // Every stop names its reason, so a failure is never just "check the network".
  const cannot = `Could not list the ${item.name} kit from GitHub`;
  const get = async (url) => {
    let res;
    try {
      res = await fetch(url);
    } catch (error) {
      const reason = error.cause?.code ?? error.cause?.message ?? error.message;
      fail(`${cannot}: ${reason} reaching ${url}. Check the network and try again.`);
    }
    if (res.status === 404) return null;
    if (!res.ok) fail(`${cannot}: ${res.status} ${res.statusText} from ${url}.`);
    try {
      return await res.json();
    } catch {
      fail(`${cannot}: ${url} did not return JSON.`);
    }
  };
  const manifest = await get(`https://raw.githubusercontent.com/${repo}/HEAD/.claude-plugin/plugin.json`);
  const names = Array.isArray(manifest?.skills)
    ? manifest.skills.map((path) => path.replace(/\/$/, "").split("/").pop())
    : ((await get(`https://api.github.com/repos/${repo}/git/trees/HEAD?recursive=1`))?.tree ?? [])
        .map((entry) => entry.path.match(/^skills\/([^/]+)\/SKILL\.md$/)?.[1])
        .filter(Boolean);
  if (names.length === 0) fail(`${cannot}: ${repo} lists no skills.`);
  checkNames(names, `The ${item.name} kit's list`);
  return names;
}

async function expandKits(skills, omit) {
  const out = [];
  for (const item of skills) {
    if (!item.kit) {
      out.push(item);
      continue;
    }
    for (const name of await kitSkills(item)) {
      if (omit.includes(name)) continue;
      out.push({ name, source: item.source, author: item.author, license: item.license, kit: item.name });
    }
  }
  return out;
}

function knownAddons(flags) {
  const addons = catalog(curated()).filter((item) => item.optional).map((item) => item.name);
  for (const name of flags.skill) {
    if (!addons.includes(name)) fail(`${name} is not an add-on. Add-ons: ${addons.join(", ")}.`);
  }
}

// An install is the whole pipeline, or a shape beard.json names: the items it
// lists (and what they suggest, through `via`), the add-ons it offers, and its
// own stages. A lock with no shape is the whole pipeline.
function shapeOf(flags) {
  return flags.shape ?? readLock(flags).shape;
}

function shapeDef(manifest, name) {
  if (name === "full") return null;
  const def = manifest.shapes?.[name];
  if (!def) fail(`${name} is not an install shape in beard.json.`);
  return def;
}

// The shape's add-ons are the only ones it offers. Naming one with --skill still takes it.
function shapeKeeps(manifest, name) {
  const def = shapeDef(manifest, name);
  if (!def) return () => true;
  const listed = new Set(def.items);
  return (item) => (item.optional ? (def.addons ?? []).includes(item.name) : listed.has(item.name) || listed.has(item.via));
}

function shapeStages(manifest, name) {
  const def = shapeDef(manifest, name);
  const stages = manifest.stages ?? [];
  if (!def) return stages;
  return Object.entries(def.stages).map(([stage, skills]) => ({ ...stages.find((one) => one.name === stage), skills }));
}

// --design and --full say which; without either, an install keeps the shape its lock records.
function resolveShape(flags) {
  if (flags.design && flags.full) fail("--design and --full are opposites. Pass one.");
  const lock = readLock(flags);
  if (flags.design) {
    if (Object.keys(lock.skills).length > 0 && lock.shape === "full") {
      fail("This has the whole pipeline already. --design is for a project that has not run init, and --full is how a design-only install grows.");
    }
    return "design";
  }
  return flags.full ? "full" : lock.shape;
}

// One question, asked on a first init in a terminal, when neither flag answered it.
function askShape(manifest, flags) {
  if (flags.design || flags.full || flags.yes || !process.stdin.isTTY || existsSync(lockFile(flags))) return;
  const names = Object.keys(manifest.shapes ?? {});
  if (names.length === 0) return;
  const shape = manifest.shapes[names[0]];
  say(bold(`${shape.label}, or the whole pipeline?`));
  say("  1  The whole pipeline: idea, design, architecture, plan and build");
  say(`  2  ${shape.label}: ${shape.hint}`);
  for (;;) {
    say(dim("Choose 1 or 2. Enter is 1."));
    const buf = Buffer.alloc(80);
    const answer = buf.toString("utf8", 0, readStdin(buf)).trim().toLowerCase();
    if (answer === "" || answer === "1") return;
    if (answer === "2") {
      flags.design = true;
      return;
    }
  }
}

function chosen(flags) {
  const manifest = curated();
  const extra = extraState(flags);
  const omitted = new Set(extra.omit);
  const shape = shapeOf(flags);
  const keeps = shapeKeeps(manifest, shape);
  // An add-on comes with --all (the ones this shape offers), with --skill <name>, or because you took it before.
  const installed = readLock(flags).skills;
  const wanted = (item) =>
    item.optional ? (flags.all && keeps(item)) || flags.skill.includes(item.name) || Boolean(installed[item.name]) : keeps(item);
  const shared = catalog(manifest).filter((item) => wanted(item) && !omitted.has(item.name));
  const seen = new Set(shared.map((item) => item.name));
  const extras = extra.items.filter((item) => !seen.has(item.name) && !omitted.has(item.name));
  const items = [...shared, ...extras];
  return {
    manifest,
    extra,
    items,
    skills: items.filter((item) => kind(item) === "skill"),
    later: items.filter((item) => kind(item) !== "skill"),
  };
}

const agentNames = {
  cursor: "Cursor",
  "claude-code": "Claude Code",
  codex: "Codex",
  "github-copilot": "GitHub Copilot",
  "gemini-cli": "Gemini CLI",
};

function knownAgents() {
  return Object.keys(agentDirs);
}

function agentsFromLock(lock) {
  return [...new Set(Object.values(lock?.skills ?? {}).flatMap((entry) => entry.agents ?? []))];
}

const stdinPause = new Int32Array(new SharedArrayBuffer(4));

function readStdin(buf) {
  for (;;) {
    try {
      return readSync(0, buf, 0, buf.length, null);
    } catch (error) {
      if (error?.code !== "EAGAIN" && error?.code !== "EWOULDBLOCK") throw error;
      Atomics.wait(stdinPause, 0, 0, 50);
    }
  }
}

function readKey() {
  const buf = Buffer.alloc(8);
  const n = readStdin(buf);
  if (n <= 0) return "enter";
  const code = buf[0];
  if (code === 3) return "ctrl-c";
  if (code === 13 || code === 10) return "enter";
  if (code === 32) return "space";
  if (code === 27 && buf[1] === 91) {
    if (buf[2] === 65) return "up";
    if (buf[2] === 66) return "down";
  }
  if (code === 107) return "up";
  if (code === 106) return "down";
  return "";
}

// One checkbox list for both questions init asks. An option is { name, label, detail }.
function pickList(title, options, selected, { min = 0 } = {}) {
  const on = new Set(selected);
  let index = 0;
  const height = options.length + 1;
  const width = Math.max(16, ...options.map((option) => option.label.length));
  const paintList = (first) => {
    if (!first) process.stdout.write(`\x1b[${height}A`);
    process.stdout.write(`  ${title}  ${dim("space toggle · enter continue")}\x1b[K\n`);
    for (let i = 0; i < options.length; i += 1) {
      const option = options[i];
      const arrow = i === index ? "❯" : " ";
      const mark = on.has(option.name) ? "x" : " ";
      process.stdout.write(`  ${arrow} [${mark}] ${option.label.padEnd(width)}  ${dim(option.detail ?? "")}\x1b[K\n`);
    }
  };
  process.stdin.setRawMode(true);
  paintList(true);
  try {
    while (true) {
      const key = readKey();
      if (key === "ctrl-c") fail("Aborted.");
      if (key === "enter") {
        if (on.size < min) continue;
        return options.filter((option) => on.has(option.name)).map((option) => option.name);
      }
      if (key === "space") {
        const { name } = options[index];
        if (on.has(name)) on.delete(name);
        else on.add(name);
      } else if (key === "up") index = (index + options.length - 1) % options.length;
      else if (key === "down") index = (index + 1) % options.length;
      paintList(false);
    }
  } finally {
    process.stdin.setRawMode(false);
    say();
  }
}

function pickAgents(options, selected) {
  const rows = options.map((name) => ({ name, label: agentNames[name] ?? name, detail: agentDirs[name].project }));
  return pickList("Which agents?", rows, selected, { min: 1 });
}

// init asks which add-ons, with the catalog's `preselected` ones ticked. Naming
// add-ons with a flag is the answer, so it skips the list. Ticks are for a
// first init only: after that, what you took stays and nothing comes back.
function chooseAddons(flags) {
  if (flags.all || flags.noAddons || flags.skill.length) return [];
  const taken = readLock(flags).skills;
  const omitted = new Set(extraState(flags).omit);
  const keeps = shapeKeeps(curated(), shapeOf(flags));
  const open = catalog(curated()).filter((item) => item.optional && keeps(item) && !taken[item.name] && !omitted.has(item.name));
  if (open.length === 0) return [];
  // A design-only install never decided the add-ons the whole pipeline ticks, so growing it is a first answer.
  const first = !existsSync(lockFile(flags)) || flags.widening;
  const ticked = first ? open.filter((item) => item.preselected).map((item) => item.name) : [];
  if (flags.yes || !process.stdin.isTTY) return ticked;
  const rows = open.map((item) => ({ name: item.name, label: item.name, detail: item.hint ?? item.when ?? "" }));
  return pickList("Which add-ons?", rows, ticked);
}

function chooseAgents(manifest, flags, { pick, lock } = {}) {
  const known = knownAgents();
  if (flags.agents.length) {
    const bad = flags.agents.filter((name) => !known.includes(name));
    if (bad.length) fail(`Unknown agent: ${bad.join(", ")}. Known: ${known.join(", ")}`);
    const listed = [...new Set(flags.agents)];
    if (pick) return listed;
    return [...new Set([...agentsFromLock(lock).filter((name) => known.includes(name)), ...listed])];
  }
  if (!pick) {
    const locked = agentsFromLock(lock).filter((name) => known.includes(name));
    if (locked.length) return locked;
  }
  const fallback = (manifest.agents ?? []).filter((name) => known.includes(name));
  const start = fallback.length ? fallback : ["cursor"];
  if (!pick || flags.yes || !process.stdin.isTTY) return start;
  return pickAgents(known, start);
}

function sourcePath(skill) {
  if (skill.source !== "local") return skill.source;
  return join(root, "skills");
}

function runSkills(args) {
  const npx = process.platform === "win32" ? "npx.cmd" : "npx";
  const result = spawnSync(npx, ["--yes", SKILLS_CLI, ...args], {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (result.error) fail(`Could not run npx. ${result.error.message}`);
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const agentDirs = {
  cursor: { project: ".agents/skills", home: ".cursor/skills" },
  "claude-code": { project: ".claude/skills", home: ".claude/skills" },
  codex: { project: ".agents/skills", home: ".agents/skills" },
  "github-copilot": { project: ".agents/skills", home: ".copilot/skills" },
  "gemini-cli": { project: ".agents/skills", home: ".gemini/skills" },
};

function childDirs(dir) {
  if (!existsSync(dir)) return [];
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => join(dir, entry.name));
  } catch {
    return [];
  }
}

// Claude Code lists installed plugins in installed_plugins.json. A plugin keeps
// a skill anywhere under its install path: skills/<name> or skills/<group>/<name>.
function pluginHas(name) {
  let installs;
  try {
    installs = Object.values(readJson(join(homedir(), ".claude", "plugins", "installed_plugins.json")).plugins ?? {}).flat();
  } catch {
    return false;
  }
  const here = resolve(process.cwd());
  const find = (dir, depth) =>
    existsSync(join(dir, name, "SKILL.md")) || (depth > 0 && childDirs(dir).some((child) => find(child, depth - 1)));
  return installs.some(
    (install) =>
      install.installPath &&
      (install.scope === "user" || !install.projectPath || resolve(install.projectPath) === here) &&
      find(install.installPath, 3),
  );
}

function agentDir(agent, global) {
  const dirs = agentDirs[agent];
  if (!dirs) fail(`Unknown agent: ${agent}. Known: ${Object.keys(agentDirs).join(", ")}.`);
  return global ? join(homedir(), dirs.home) : join(process.cwd(), dirs.project);
}

function agentHas(name, agent, global) {
  if (existsSync(join(agentDir(agent, global), name, "SKILL.md"))) return true;
  return agent === "claude-code" && pluginHas(name);
}

function readLock(flags) {
  const file = lockFile(flags);
  if (!existsSync(file)) return { version: 1, shape: "full", skills: {} };
  let data;
  try {
    data = readJson(file);
  } catch {
    return { version: 1, shape: "full", skills: {} };
  }
  const skills = data.skills ?? {};
  checkNames(Object.keys(skills), file);
  return { version: 1, shape: data.shape ?? "full", skills };
}

// The shape is written only when it is not the whole pipeline, so an older lock reads the same.
function writeLock(flags, lock) {
  const shape = lock.shape && lock.shape !== "full" ? { shape: lock.shape } : {};
  writeJson(lockFile(flags, true), { version: 1, ...shape, skills: lock.skills });
}

function packageVersion() {
  try {
    return readJson(join(root, "package.json")).version ?? "";
  } catch {
    return "";
  }
}

function recordInstall(lock, skill, agents, global) {
  const prev = lock.skills[skill.name] ?? { agents: [] };
  const all = [...new Set([...prev.agents, ...agents])];
  const folder = skillFolders(skill.name, all, global)[0];
  lock.skills[skill.name] = {
    source: skill.source,
    author: skill.author,
    agents: all,
    installedAt: new Date().toISOString(),
    ...(skill.kit ? { kit: skill.kit } : {}),
    ...(skill.source === "local" ? { version: packageVersion() } : {}),
    ...(folder ? { hash: folderHash(folder) } : {}),
  };
}

// A clone or a checkout rewrites every mtime, so an edit is a change of content.
function folderHash(dir) {
  const hash = createHash("sha256");
  const walk = (at) => {
    for (const name of readdirSync(at).sort()) {
      if (name === ".DS_Store") continue;
      const file = join(at, name);
      if (statSync(file).isDirectory()) walk(file);
      else hash.update(`${relative(dir, file)}\0`).update(readFileSync(file));
    }
  };
  walk(dir);
  return hash.digest("hex");
}

// The skills CLI can only update what it can fetch. A kit skill lives in this
// package, so update copies it here instead of reporting "up to date" over a
// stale file. Returns the folders it copied and the links it left alone. A link
// into this package is current by itself; any other link is the owner's, and
// that skill is not current until what it points at is refreshed.
function copyLocalSkill(name, agents, global) {
  const from = join(root, "skills", name);
  const done = { copied: [], linked: [], held: [], missing: false };
  if (!existsSync(join(from, "SKILL.md"))) return { ...done, missing: true };
  for (const dir of new Set(agents.map((agent) => agentDir(agent, global)))) {
    const to = join(dir, name);
    if (existsSync(to)) {
      // A link already points somewhere. Replacing it would pin a copy.
      if (lstatSync(to).isSymbolicLink()) {
        (realpathSync(to) === realpathSync(from) ? done.linked : done.held).push(to);
        continue;
      }
      rmSync(to, { recursive: true, force: true });
    }
    mkdirSync(dirname(to), { recursive: true });
    cpSync(from, to, { recursive: true });
    done.copied.push(to);
  }
  return done;
}

function skillFolders(name, agents, global) {
  const folders = [];
  const seen = new Set();
  for (const agent of agents) {
    const folder = join(agentDir(agent, global), name);
    if (seen.has(folder)) continue;
    seen.add(folder);
    if (existsSync(join(folder, "SKILL.md"))) folders.push(folder);
  }
  return folders;
}

function locallyEdited(name, entry, agents, global) {
  const folders = skillFolders(name, entry?.agents ?? agents, global);
  if (entry?.hash) return folders.some((folder) => folderHash(folder) !== entry.hash);
  // Locks written before 0.6.1 have no hash. The next update records one.
  const installed = Date.parse(entry?.installedAt ?? "");
  if (Number.isNaN(installed)) return false;
  return folders.some((folder) => statSync(join(folder, "SKILL.md")).mtimeMs > installed + 2000);
}

function generateRouter(items, manifest = curated(), shape = "full") {
  const stages = shapeStages(manifest, shape);
  const keeps = shapeKeeps(manifest, shape);
  const staged = new Set(stages.flatMap((stage) => stage.skills));
  const line = (when, name, why) => (why?.trim() ? `- ${when}: ${name}. ${why.trim()}` : `- ${when}: ${name}`);
  const helpers = items.filter((item) => kind(item) === "skill").flatMap((item) => {
    if (item.kit) return (item.routes ?? []).map((route) => line(route.when, route.skill, route.why));
    // A skill the stage's own skill suggests (the design-* family, through design) needs no line of its own.
    if (staged.has(item.name) || item.via) return [];
    return [line(item.when?.trim() || item.name, item.name, item.why)];
  });
  const have = new Set(items.map((item) => item.name));
  // A preselected add-on was decided at init, so it is never offered again.
  const addons = catalog(manifest).filter((item) => item.optional && keeps(item) && !item.preselected && !have.has(item.name));
  const rows = stages.map((stage) => `| ${stage.name} | ${stage.when} | ${stage.skills.join(" → ")} | ${stage.writes} |`);
  const offer = addons.length
    ? `\nAdd-ons, offered once when needed (\`npx longbeard update --skill <name>\`): ${addons.map((item) => (item.hint ? `${item.name} (${item.hint})` : item.name)).join(", ")}.\n`
    : "";
  // A shape says its own two paragraphs: the whole pipeline's name stages and skills it may not have.
  const notes = shapeDef(manifest, shape)?.notes ?? [
    "Each stage offers the next; on yes, start it. Unlisted skill: read SKILL.md (.claude/skills/ or .agents/skills/). No UI: skip Design. Figma optional; a graphic ends at its chosen concept. A feature with a brief: Plan; new terms: grill-with-docs.",
    "UI follows DESIGN.md and its ticket's Ready frame or concept page, else design it first; a mismatch is a bug. Looks, pages to try or a redesign: design, never prototype.",
  ];
  return `# Long Beard

Each ask: find its stage in the files (this branch, else another) and run its skill, never your own way. The project's code and conventions win.

| Stage | Starts when | Skills | Writes |
|---|---|---|---|
${rows.join("\n")}

${notes.join("\n\n")}

${helpers.join("\n")}
${offer}
Write so a reply is usable in one read. End with what you did not check.
`;
}

// AGENTS.md in this repository is this output, without the optional skills.
// `npm run router` rewrites it; `npm test` fails when the two drift.
function kitRouter(shape = "full") {
  const manifest = curated();
  const keeps = shapeKeeps(manifest, shape);
  return generateRouter(catalog(manifest).filter((item) => !item.optional && keeps(item)), manifest, shape);
}

function pointerWrites(flags, agents) {
  if (flags.global) {
    const home = join(homedir(), ".longbeard");
    const dirs = [...new Set(agents.map((agent) => agentDir(agent, true)))];
    return [join(home, "AGENTS.md"), join(home, "beard-lock.json"), ...dirs];
  }
  return ["AGENTS.md", "CLAUDE.md", "beard-lock.json"];
}

function classify(skills, agents, flags) {
  const lock = readLock(flags);
  const missing = [];
  const ours = [];
  const edited = [];
  const theirs = [];
  for (const skill of skills) {
    const present = agents.filter((agent) => agentHas(skill.name, agent, flags.global));
    const need = agents.filter((agent) => !agentHas(skill.name, agent, flags.global));
    const oursAlready = Boolean(lock.skills[skill.name]);
    if (oursAlready) {
      if (locallyEdited(skill.name, lock.skills[skill.name], agents, flags.global)) edited.push(skill);
      else ours.push(skill);
      if (need.length > 0) missing.push({ ...skill, agentsNeed: need, note: `missing on ${need.join(", ")}` });
    } else if (need.length === 0) {
      theirs.push({ ...skill, note: `already on ${present.join(", ")}` });
    } else {
      missing.push({
        ...skill,
        agentsNeed: need,
        note: present.length > 0 ? `already on ${present.join(", ")}` : "",
      });
    }
  }
  return { missing, ours, edited, theirs, writes: pointerWrites(flags, agents), lock };
}

function confirmWrite(flags, writes) {
  if (writes.length === 0 || flags.yes || !process.stdin.isTTY) return;
  say(dim("Proceed? [Y/n]"));
  const buf = Buffer.alloc(80);
  const n = readStdin(buf);
  const line = buf.toString("utf8", 0, n).trim().toLowerCase();
  if (line && line !== "y" && line !== "yes") fail("Aborted.");
}

function installSkills(skills, { global, agents }) {
  if (skills.length === 0) return;
  const groups = new Map();
  for (const skill of skills) {
    const source = sourcePath(skill);
    const need = skill.agentsNeed ?? agents;
    const key = `${source}::${need.join(",")}`;
    const group = groups.get(key) ?? { source, agents: need, names: [] };
    group.names.push(skill.name);
    groups.set(key, group);
  }
  for (const { source, agents: target, names } of groups.values()) {
    const args = ["add", source, "-y"];
    for (const name of names) args.push("--skill", name);
    if (global) args.push("--global");
    for (const agent of target) args.push("--agent", agent);
    runSkills(args);
  }
}

function upsertBlock(file, block) {
  const wrapped = `${START}\n${block.trim()}\n${END}\n`;
  if (!existsSync(file)) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, wrapped);
    return;
  }
  const current = readFileSync(file, "utf8");
  for (const [open, close] of [[START, END], [START_OLD, END_OLD]]) {
    const start = current.indexOf(open);
    const end = current.indexOf(close);
    if (start !== -1 && end > start) {
      const next = `${current.slice(0, start)}${wrapped}${current.slice(end + close.length).replace(/^\n/, "")}`;
      writeFileSync(file, next.endsWith("\n") ? next : `${next}\n`);
      return;
    }
  }
  writeFileSync(file, `${current.endsWith("\n") ? current : `${current}\n`}\n${wrapped}`);
}

function writePointers(flags, skills) {
  const text = generateRouter(skills, curated(), shapeOf(flags));
  if (flags.global) {
    const dir = join(homedir(), ".longbeard");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "AGENTS.md"), text.endsWith("\n") ? text : `${text}\n`);
    return;
  }
  upsertBlock(join(process.cwd(), "AGENTS.md"), text);
  importAgents(join(process.cwd(), "CLAUDE.md"));
}

// Claude Code reads CLAUDE.md, and a cloud session that opens above the
// project reads only that, so CLAUDE.md must pull in AGENTS.md.
function importAgents(file) {
  const line = "@AGENTS.md";
  if (!existsSync(file)) return writeFileSync(file, `${line}\n`);
  const current = readFileSync(file, "utf8");
  if (current.split("\n").some((l) => l.trim() === line)) return;
  writeFileSync(file, `${line}\n\n${current}`);
}

function requireProject(flags) {
  if (!flags.global && inRepository()) fail("Run this in the project you want Long Beard in.");
}

function entry(name, source, flags) {
  return {
    kind: "skill",
    name,
    author: flags.author,
    license: flags.license || "see repository",
    source,
    ...(flags.optional ? { optional: true } : {}),
    ...(flags.when ? { when: flags.when } : {}),
    why: flags.why,
  };
}

function setCatalog(manifest, items) {
  manifest.items = items;
  delete manifest.skills;
}

function remember(lock, flags, skills, agents) {
  for (const skill of skills) recordInstall(lock, skill, skill.agentsNeed ?? agents, flags.global);
  writeLock(flags, lock);
}

async function init(flags) {
  requireProject(flags);
  knownAddons(flags);
  const agents = chooseAgents(curated(), flags, { pick: true, lock: readLock(flags) });
  askShape(curated(), flags);
  const was = readLock(flags).shape;
  flags.shape = resolveShape(flags);
  flags.widening = was !== "full" && flags.shape === "full";
  flags.skill.push(...chooseAddons(flags));
  const { extra, items, later, ...picked } = chosen(flags);
  const skills = await expandKits(picked.skills, extra.omit);
  const classified = classify(skills, agents, flags);
  classified.later = later;
  classified.lock.shape = flags.shape;
  plan("init", flags, agents, classified);
  confirmWrite(flags, classified.writes);
  if (classified.missing.length > 0) say(dim("Installing…"));
  installSkills(classified.missing, { global: flags.global, agents });
  remember(classified.lock, flags, classified.missing, agents);
  writePointers(flags, items);
  finish([
    green("Done."),
    `${classified.missing.length} installed, ${classified.theirs.length + classified.ours.length + classified.edited.length} already there.`,
    flags.global ? "Skills are available in every project on this machine. A copy of the note is in ~/.longbeard/AGENTS.md." : "Wrote the AGENTS.md block and beard-lock.json.",
    ...(flags.global ? [] : [RESTART]),
    ...(flags.shape === "full" ? [] : [`${curated().shapes[flags.shape].label}. Connect Figma in your agent to keep the design there; without it, the code is the design. npx longbeard init --full adds the rest.`]),
  ]);
}

const RESTART = "Agents load skills and AGENTS.md when a session starts: commit and merge this, then start a new session. One already open keeps the old ones.";

async function update(flags) {
  requireProject(flags);
  knownAddons(flags);
  // update keeps to the shape its lock records. --full is how a design-only install grows.
  if (flags.design) fail("update keeps the shape init chose. init --design is for a project that has not run init.");
  flags.shape = resolveShape(flags);
  const { manifest, extra, items, later, ...picked } = chosen(flags);
  const agents = chooseAgents(manifest, flags, { pick: false, lock: readLock(flags) });
  const skills = await expandKits(picked.skills, extra.omit);
  const classified = classify(skills, agents, flags);
  classified.later = later;
  classified.lock.shape = flags.shape;
  // A skill nothing lists any more leaves, unless you edited it: the catalog
  // dropped it, or its kit's author stopped publishing it. Listed means the
  // whole catalog, so an add-on installed with --all stays without it.
  const all = [...catalog(manifest), ...extra.items].filter((item) => kind(item) === "skill");
  const listed = new Set((await expandKits(all, extra.omit)).map((skill) => skill.name));
  const retired = Object.entries(classified.lock.skills)
    .filter(([name]) => !listed.has(name) && !extra.omit.includes(name))
    .map(([name, entry]) => ({ name, author: entry.author, edited: locallyEdited(name, entry, agents, flags.global) }));
  const drop = flags.force ? retired : retired.filter((skill) => !skill.edited);
  plan("update", flags, agents, classified);
  rows("retired", yellow, drop, "No longer in its kit or the catalog. Removed.", nameWidth([retired]));
  rows("retired, kept", yellow, retired.filter((skill) => !drop.includes(skill)),"No longer in its kit or the catalog. Kept because you edited it. Pass --force to remove it.", nameWidth([retired]));
  confirmWrite(flags, classified.writes);
  if (drop.length > 0) {
    // No --agent: with one, the skills CLI unlinks Claude Code but leaves the
    // shared .agents/skills folder that Cursor reads.
    const args = ["remove", ...drop.map((skill) => skill.name), "-y"];
    if (flags.global) args.push("--global");
    runSkills(args);
    for (const skill of drop) delete classified.lock.skills[skill.name];
  }
  const refresh = flags.force ? [...classified.ours, ...classified.edited] : classified.ours;
  if (classified.missing.length > 0) say(dim("Installing…"));
  installSkills(classified.missing, { global: flags.global, agents });
  remember(classified.lock, flags, classified.missing, agents);
  const here = packageVersion();
  const local = refresh.filter((skill) => skill.source === "local");
  const theirs = refresh.filter((skill) => skill.source !== "local");
  const stale = flags.force
    ? local
    : local.filter((skill) => (classified.lock.skills[skill.name]?.version ?? "") !== here);
  let copied = 0;
  // A stale skill that was not copied is not current, so the lock keeps what it had.
  const notCurrent = new Set();
  if (stale.length > 0 || theirs.length > 0) say(dim("Refreshing…"));
  for (const skill of stale) {
    const was = classified.lock.skills[skill.name]?.version || "unknown";
    const done = copyLocalSkill(skill.name, skill.agentsNeed ?? agents, flags.global);
    if (done.missing || done.held.length > 0) notCurrent.add(skill);
    if (done.missing) continue;
    for (const folder of done.held) say(yellow(`  ${skill.name} left as it is: ${folder} is a link to ${realpathSync(folder)}. Refresh what it points at.`));
    if (done.copied.length === 0) {
      if (done.held.length === 0) say(dim(`  ${skill.name} ${here}, linked to this package`));
      continue;
    }
    copied += 1;
    say(was === here ? `  ${skill.name} ${here}, replaced` : `  ${skill.name} ${was} → ${here}`);
  }
  for (const skill of local) {
    if (stale.includes(skill)) continue;
    say(dim(`  ${skill.name} ${here}, already there`));
  }
  if (theirs.length > 0) {
    const args = ["update", ...theirs.map((skill) => skill.name), "-y"];
    if (flags.global) args.push("--global");
    else args.push("--project");
    runSkills(args);
  }
  const current = refresh.filter((skill) => !notCurrent.has(skill));
  if (current.length > 0) remember(readLock(flags), flags, current, agents);
  writePointers(flags, items);
  const held = (flags.force ? classified.theirs.length : classified.theirs.length + classified.edited.length) + notCurrent.size;
  finish([
    green("Done."),
    `${classified.missing.length} installed, ${copied + theirs.length} refreshed, ${drop.length} retired, ${held} left as they are.`,
    `This is Long Beard ${here}. Run npm install -D @jonandev/longbeard@latest first if a newer one is out.`,
    flags.global ? "Rewrote ~/.longbeard/AGENTS.md." : "Rewrote the AGENTS.md block.",
    ...(flags.global ? [] : [RESTART]),
  ]);
}

function add(flags, rest) {
  const source = rest[0];
  if (!source || flags.skill.length === 0 || !flags.author || !flags.why) {
    fail(`add needs a source, --skill, --author, and --why.\n\n${help}`);
  }
  checkNames(flags.skill, "--skill");
  if (inRepository() && !flags.global) {
    const manifest = curated();
    const items = catalog(manifest);
    for (const name of flags.skill) {
      if (items.some((item) => item.name === name)) fail(`${name} is already in the catalog.`);
      items.push(entry(name, source, flags));
    }
    setCatalog(manifest, items);
    writeJson(curatedFile, manifest);
    writeFileSync(join(root, "AGENTS.md"), kitRouter());
    heading("add", flags, curated().agents);
    rows("catalog", green, flags.skill.map((name) => entry(name, source, flags)), "", 16);
    finish([green("Done."), "Wrote beard.json and AGENTS.md. Commit them and push. Projects pick this up on update."]);
    return;
  }
  const extra = extraState(flags);
  const manifest = curated();
  for (const name of flags.skill) {
    if (extra.omit.includes(name)) {
      fail(`${name} is omitted here. Delete it from omit in ${extraFile(flags)} and run update.`);
    }
    if (catalog(manifest).some((item) => item.name === name) || extra.items.some((item) => item.name === name)) {
      fail(`${name} is already in the catalog.`);
    }
    extra.items.push(entry(name, source, flags));
  }
  writeExtra(flags, extra);
  const toInstall = flags.skill.map((name) => ({ name, source, author: flags.author, why: flags.why, when: flags.when }));
  const agents = chooseAgents(manifest, flags, { pick: false, lock: readLock(flags) });
  const classified = classify(toInstall, agents, flags);
  plan("add", flags, agents, classified);
  if (classified.missing.length > 0) say(dim("Installing…"));
  installSkills(classified.missing, { global: flags.global, agents });
  remember(classified.lock, flags, classified.missing, agents);
  writePointers(flags, chosen(flags).items);
  finish([
    green("Done."),
    `On this ${flags.global ? "machine" : "project"} catalog: ${flags.skill.join(", ")}.`,
  ]);
}

function remove(flags, rest) {
  const names = rest;
  if (names.length === 0) fail(`remove needs a skill name.\n\n${help}`);
  if (inRepository() && !flags.global) {
    const manifest = curated();
    const items = catalog(manifest);
    const known = new Set(items.map((item) => item.name));
    for (const name of names) {
      if (!known.has(name)) fail(`${name} is not in the catalog.`);
    }
    setCatalog(manifest, items.filter((item) => !names.includes(item.name)));
    writeJson(curatedFile, manifest);
    writeFileSync(join(root, "AGENTS.md"), kitRouter());
    heading("remove", flags, curated().agents);
    rows("catalog", yellow, names.map((name) => ({ name })), "", 16);
    finish([green("Done."), "Wrote beard.json and AGENTS.md. Commit them and push."]);
    return;
  }
  const { manifest, extra } = chosen(flags);
  const lock = readLock(flags);
  // A skill a kit installed can be omitted like a catalog item.
  const shared = new Set([
    ...catalog(manifest).map((item) => item.name),
    ...Object.keys(lock.skills).filter((name) => lock.skills[name].kit),
  ]);
  const extraNames = new Set(extra.items.map((item) => item.name));
  for (const name of names) {
    if (!shared.has(name) && !extraNames.has(name) && !extra.omit.includes(name)) {
      fail(`${name} is not on this ${flags.global ? "machine" : "project"} catalog.`);
    }
  }
  extra.items = extra.items.filter((item) => !names.includes(item.name));
  for (const name of names) {
    if (shared.has(name) && !extra.omit.includes(name)) extra.omit.push(name);
  }
  writeExtra(flags, extra);
  const ours = names.filter((name) => lock.skills[name]);
  const agents = chooseAgents(manifest, flags, { pick: false, lock });
  heading("remove", flags, agents);
  rows("remove", yellow, names.map((name) => ({ name })), shared.has(names[0]) ? "Omitted here. Still in the shared catalog." : "This project only.", 16);
  if (ours.length > 0) {
    say(dim("Removing…"));
    // No --agent, as in update: it would leave the shared .agents/skills folder.
    const args = ["remove", ...ours, "-y"];
    if (flags.global) args.push("--global");
    runSkills(args);
    for (const name of ours) delete lock.skills[name];
    writeLock(flags, lock);
  }
  const next = chosen(flags);
  writePointers(flags, next.items);
  finish([
    green("Done."),
    `Removed ${names.join(", ")} from this ${flags.global ? "machine" : "project"}.`,
  ]);
}

function printSkill(skill, width, extra) {
  const mark = extra.omit?.includes(skill.name) ? yellow("omitted ") : skill.optional ? dim("optional") : green("kept    ");
  const credit = [skill.author, skill.license].filter(Boolean).join(", ");
  say(`${mark}  ${skill.name.padEnd(width)}  ${dim(credit)}`);
  const why = skill.why ?? (skill.kit ? `Every skill ${skill.author} publishes, kept current on update.` : "");
  if (why) say(`        ${why}`);
}

function list(flags) {
  const shared = catalog(curated());
  const extra = extraState(flags);
  const width = nameWidth([shared, extra.items]);
  say();
  say(bold("Long Beard"));
  say(dim("Catalog · beard.json"));
  say();
  for (const item of shared) printSkill(item, width, extra);
  if (extra.items.length > 0) {
    say();
    say(dim(flags.global ? "This machine" : "This project"));
    say();
    for (const item of extra.items) printSkill(item, width, extra);
  }
  say();
}

const { command, rest, flags } = parseArgs(process.argv.slice(2));
if (flags.version) console.log(readJson(join(root, "package.json")).version);
else if (flags.help || command === "help") console.log(help);
else if (command === "init") await init(flags);
else if (command === "add") add(flags, rest);
else if (command === "remove") remove(flags, rest);
else if (command === "update") await update(flags);
else if (command === "list") list(flags);
else if (command === "router") process.stdout.write(kitRouter(flags.design ? "design" : "full"));
else fail(`Unknown command: ${command}\n\n${help}`);
