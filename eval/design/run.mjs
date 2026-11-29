#!/usr/bin/env node
// A repeatable run of the design skill: a fresh project with a fixed product brief, design brief,
// a references folder as a Taste export writes it, the subject's stand-in pictures, the person's
// answers, and the skills as an install lays them out. One prompt asks for the look; the run ends
// when the concepts are shown. Then score.mjs checks the pages, and compare.mjs puts two runs side by
// side, blind.
//
//   node eval/design/run.mjs --out ../lb-eval --agent 'claude -p {prompt} …'   the skills as they are here
//   node eval/design/run.mjs --out ../lb-eval-b --skills ../variant/skills --agent …   a variant's skills
//   node eval/design/run.mjs --out ../lb-plain --plain --agent …               the baseline: the same inputs, no skills
//   node eval/design/run.mjs --out ../lb-eval                                 builds the project, prints the prompt
//
// --agent is any shell command that takes the prompt where it says {prompt}, else last. Put {prompt}
// first when a flag takes a list (--allowedTools does):
//   --agent 'claude -p {prompt} --permission-mode acceptEdits --allowedTools "Bash(node:*)" "Bash(git:*)" "Bash(mkdir:*)" "Bash(cp:*)" Read Write Edit Glob Grep Task'
// The agent gets a plain environment (PATH, HOME, the shell's basics, CHROME_PATH, proxy and certificate
// settings, ANTHROPIC_* and CLAUDE_*; more with --env NAME) and --timeout minutes (default 60).
// It needs Chrome, and the network for Google Fonts. Pictures never come from the network: the
// fixture's CC0 photographs stand in (mock/pictures.mjs), unless --live.
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ensureBoard } from "./board.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "../..");
const args = process.argv.slice(2);
const flag = (name, def = "") => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? def : (args.splice(i, 2)[1] ?? "");
};
const toggle = (name) => {
  const i = args.indexOf(`--${name}`);
  return i !== -1 && Boolean(args.splice(i, 1));
};
const outArg = flag("out");
const out = outArg && resolve(outArg);
const agent = flag("agent");
const skillsDir = resolve(flag("skills", join(repo, "skills")));
const fixture = resolve(flag("fixture", join(here, "fixture")));
const timeoutMinutes = Number(flag("timeout", "60"));
const extraEnv = flag("env").split(",").filter(Boolean);
const plain = toggle("plain");
const live = toggle("live");
const usage = 'usage: node eval/design/run.mjs --out <new folder outside this repo> [--plain] [--skills <folder>] [--fixture <folder>] [--live] [--agent "claude -p {prompt}"] [--timeout <minutes, default 60>] [--env NAME]';
if (!out || args.length || !(timeoutMinutes > 0) || (plain && !agent)) {
  console.error(usage);
  process.exit(2);
}
if (out.startsWith(repo + "/") || out === repo) {
  console.error("run: --out must be outside this repo");
  process.exit(2);
}
if (existsSync(out) && readdirSync(out).length) {
  console.error(`run: ${out} is not empty`);
  process.exit(2);
}

const fx = (...p) => (existsSync(join(fixture, ...p)) ? join(fixture, ...p) : join(here, "fixture", ...p));
ensureBoard(fixture, repo);

// ------------------------------------------------------------------ the project
mkdirSync(out, { recursive: true });
cpSync(fx("docs"), join(out, "docs"), { recursive: true });
cpSync(fx("answers.md"), join(out, "answers.md"));
cpSync(fx("references/board.md"), join(out, "references/board.md"));
for (const f of readdirSync(fx("board")).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))) cpSync(fx("board", f), join(out, "references/refs", f));
for (const f of readdirSync(fx("pictures"))) cpSync(fx("pictures", f), join(out, "pictures", f), { recursive: true });
writeFileSync(join(out, ".gitignore"), ".longbeard/\n");

const keys = (readFileSync(fx("docs/brief.md"), "utf8").match(/## Key screens\n([\s\S]*?)\n## /)?.[1] ?? "").match(/^- (\w+):/gm)?.map((l) => l.slice(2, -1)) ?? [];
let prompt;
if (plain) {
  prompt = [
    "Design the website for the product in docs/brief.md; docs/design/design-brief.md says how it should feel.",
    "My references are in references/: board.md says what I like in each and why, the pictures are in references/refs/. Pictures of the subject are in pictures/.",
    `Make three or four directions. For each, build screens/<n>-first.html (the first screen, 1440 by 900), screens/<n>-phone.html (the same page, 390 wide) and screens/<n>-booking.html (the booking page), as self-contained HTML and CSS (web fonts are fine), with real content from the brief.`,
    "Work alone in this folder; when every page is written, stop.",
  ].join(" ");
} else {
  for (const folder of [".claude/skills", ".agents/skills"]) {
    for (const name of readdirSync(skillsDir).filter((n) => n === "design" || n.startsWith("design-"))) {
      cpSync(join(skillsDir, name), join(out, folder, name), { recursive: true });
      if (!live && existsSync(join(out, folder, name, "scripts/pictures.mjs"))) cpSync(join(here, "mock/pictures.mjs"), join(out, folder, name, "scripts/pictures.mjs"));
    }
  }
  const router = spawnSync(process.execPath, [join(repo, "bin/long-beard.js"), "router"], { encoding: "utf8" });
  if (router.status !== 0) {
    console.error(router.stderr);
    process.exit(1);
  }
  writeFileSync(join(out, "AGENTS.md"), router.stdout);
  writeFileSync(join(out, "CLAUDE.md"), "@AGENTS.md\n");
  prompt = [
    "Let's design the look of this site. My references are in references/, and pictures of the subject are in pictures/.",
    "I'm away: answer every question you would ask me from answers.md, as my words, and go on.",
    "Keep eval-log.md: one line per step you took, and anything in the skills you could not follow as written, and why.",
    "When the concepts are drawn, checked and shown, stop there: that is the end of this run.",
  ].join(" ");
}
spawnSync("git", ["init", "-q"], { cwd: out });
spawnSync("git", ["add", "-A"], { cwd: out });
spawnSync("git", ["-c", "user.name=eval", "-c", "user.email=eval@example.com", "commit", "-qm", "start"], { cwd: out });
mkdirSync(join(out, ".longbeard/eval"), { recursive: true });
writeFileSync(join(out, ".longbeard/eval/mode.txt"), plain ? "plain\n" : `skills ${skillsDir}\n`);
writeFileSync(join(out, "PROMPT.txt"), `${prompt}\n`);
console.log(`project: ${out} (${plain ? "no skills" : "skills from " + skillsDir}; key screens: ${keys.join(", ")})`);

if (!agent) {
  console.log(`prompt: ${join(out, "PROMPT.txt")}\nrun your agent there, then: node ${join(here, "score.mjs")} ${out}`);
  process.exit(0);
}
const started = Date.now();
writeFileSync(join(out, ".longbeard/eval/started.txt"), `${started}\n`);
const run = await runAgent(out, prompt);
writeFileSync(join(out, ".longbeard/eval/ended.txt"), `${Date.now()}\n`);
console.log(`agent ${run.timedOut ? `stopped after ${timeoutMinutes} minutes` : `exited ${run.status}`} in ${Math.round((Date.now() - started) / 60000)} min`);
const score = spawnSync(process.execPath, [join(here, "score.mjs"), out], { stdio: "inherit" });
process.exit(run.timedOut ? 1 : score.status ?? 1);

// ------------------------------------------------------------------ the agent
function agentEnv(text) {
  const allowed = /^(PATH|HOME|USER|LOGNAME|SHELL|TERM|LANG|LANGUAGE|LC_[A-Z_]+|TMPDIR|TZ|PWD|CHROME_PATH|NODE_EXTRA_CA_CERTS|SSL_CERT_FILE|SSL_CERT_DIR|(HTTPS?|NO|ALL)_PROXY|ANTHROPIC_[A-Z0-9_]+|CLAUDE_[A-Z0-9_]+)$/i;
  const env = {};
  for (const [k, v] of Object.entries(process.env)) if (allowed.test(k) || extraEnv.includes(k)) env[k] = v;
  // A headless agent ends when its turn does, and takes any helper still running in the background with it.
  delete env.CLAUDE_AUTO_BACKGROUND_TASKS;
  env.CLAUDE_CODE_DISABLE_BACKGROUND_TASKS = "1";
  env.LB_EVAL_PICTURES = fx("pictures");
  env.LB_PROMPT = text;
  return env;
}

// Through the shell so the command may quote; its own process group, so the time limit stops all it started.
function runAgent(cwd, text) {
  const line = agent.includes("{prompt}") ? agent.replaceAll("{prompt}", '"$LB_PROMPT"') : `${agent} "$LB_PROMPT"`;
  return new Promise((done) => {
    const child = spawn("/bin/sh", ["-c", line], { cwd, stdio: "inherit", env: agentEnv(text), detached: true });
    let timedOut = false;
    const stop = () => {
      try {
        process.kill(-child.pid, "SIGKILL");
      } catch {
        child.kill("SIGKILL");
      }
    };
    const timer = setTimeout(() => ((timedOut = true), stop()), timeoutMinutes * 60000);
    const interrupt = () => (stop(), process.exit(130));
    process.once("SIGINT", interrupt);
    process.once("SIGTERM", interrupt);
    child.on("error", (e) => {
      console.error(`run: ${e.message}`);
      process.exit(1);
    });
    child.on("close", (status) => {
      clearTimeout(timer);
      process.off("SIGINT", interrupt);
      process.off("SIGTERM", interrupt);
      done({ status, timedOut });
    });
  });
}
