# Design eval

A repeatable end-to-end run of the design skills, judged by the files it leaves and by the owner's eye, blind. Compare each run with the last.

**Which run, when.** A full run takes an hour or more of agent time, so it is not the check for every change:

- **The short run** (`--short`), before a release that carries a design change, and after a change to how the direction's screens are built: it starts from fixed readings, builds and checks the first round only, offline, and scores it, in about 15 minutes.
- **A full run**, after a big change to the Design stage (a skill added, dropped or reordered, or a change to the moodboard or the readings). Then freeze its readings for the short run: `node eval/design/freeze.mjs <run>`.
- A change to any other design skill: the tests.

## What is fixed

- `fixture/docs/brief.md`: the product brief of a fictional pet photographer (Ada Lund), with key screens, flows, real content and an empty case.
- `fixture/board.json`: the person's moodboard, ten references from the owner's own taste library, each with its file name, a public picture link and its library id. The pictures are never committed: `board.mjs` fetches them once into `fixture/board/` (gitignored), from the link, else from the taste library (`LB_TASTE`, or `../longbeard-taste`). If a link dies and you have no taste library, the run says which picture is missing: put it in `fixture/board/` by hand, or run on your own board with `--fixture` (any folder with a `board/` of pictures, `docs/brief.md` and `answers.md`).
- `fixture/sources.json`: the names that appear on the board and the sites the person loves, which a committed doc must never carry.
- `fixture/answers.md`: the person's answer at every stop. A stop it does not cover is taken as "yes" and logged as **uncovered**.
- `fixture/plain.md`: the content the screens carry, for the baselines.
- `fixture/pictures/`: five CC0 photographs of the subject, standing in for the photographer's own (credited in its `credits.tsv`). Every run's `pictures.mjs` hands these out instead of searching (`mock/pictures.mjs`), so every run designs with the same pictures and none waits on the network; `--live` runs the real search. A fixture folder with its own `pictures/` and `plain.md` uses those.
- `fixture/readings/`: a run's design brief, moodboard, subject pictures and readings, frozen after design-direction step 2 (`freeze.mjs`): what the short run builds on. Pictures it shares with the board or `pictures/` are restored from there (`restore.json`).
- `fixture/fonts/`: the faces those readings name, from Google Fonts, for the short run's offline Chrome.

## Run

```
node eval/design/run.mjs --short --out ../lb-short --agent '…'              # the short run: first round, offline, scored
node eval/design/run.mjs --out ../lb-eval                                   # builds the project, prints the command
node eval/design/run.mjs --out ../lb-eval --agent 'claude -p {prompt} --permission-mode acceptEdits --allowedTools "Bash(node:*)" "Bash(git:*)" "Bash(mkdir:*)" "Bash(cp:*)" Read Write Edit Glob Grep'
                                                                            # builds it and runs the agent
node eval/design/run.mjs --out ../lb-eval-2 --from ../lb-eval --agent …     # only the direction's screens
node eval/design/score.mjs ../lb-eval
```

`run.mjs` builds a fresh project outside this repo: the brief, the answers, the moodboard folder, the design skills as an install lays them out, `AGENTS.md` from the router, and `PROMPT.txt`. The agent runs from `design` to `DESIGN.md`, never Figma, and keeps `eval-log.md`. It needs Chrome, and a full run the network for Google Fonts. The short run needs none: its Chrome resolves no host, and the faces the readings name are installed for it from `fixture/fonts` through fontconfig, which Chrome uses on Linux; elsewhere they fall back to installed faces, so run it on Linux to compare sheets. `score.mjs` renders a short run in the same Chrome. `--agent` takes the prompt where it says `{prompt}`, else last; put it first when a flag takes a list (`--allowedTools` does), or the list swallows it. A headless agent has nobody to approve what it asks to do, so the example gives it what the flow needs: write files, run the skills' node scripts, git.

The agent is run with a time limit and a plain environment. `--timeout <minutes>` stops it, and everything it started, when it runs past that; the default is 180 (three hours), and 30 for `--short`. A headless agent ends when its turn does, and takes with it any helper still running in the background (a full run once lost its prototype that way), so the agent's background tasks are turned off (`CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1`) and the prompt tells it to wait for every helper. A run that was stopped says so and exits 1, and what it wrote can still be scored. It gets only `PATH`, `HOME`, the shell's basics (`USER`, `SHELL`, `TERM`, `LANG`, `LC_*`, `TMPDIR`, `TZ`), `CHROME_PATH`, proxy and certificate settings, and anything named `ANTHROPIC_*` or `CLAUDE_*`. Another variable it needs, such as a key for a different agent's API, is named with `--env NAME` (repeat the flag, or separate names with commas); everything else in your shell stays out.

`--from <finished run>` takes a run's design brief, moodboard, readings, pictures and board, and the agent builds and checks the first round only. `--short` is `--from` the fixture's frozen readings, offline, scored at the end. Every such run builds on the same inputs, so a difference between sheets is the rules'.

## Score

`score.mjs` checks, hard unless marked soft:

- every design doc and `DESIGN.md` is there; the design brief has every line, all seven scales, a distance and AA or AAA;
- no committed doc names a reference or a loved site, links to one, or points into `.longbeard/`. A name is matched as the board draws it (case and all) and as a whole word, so a name that is also a plain word (`Mara` in `Marathon`) trips only on the name itself, never on ordinary use;
- every screen has a base and moves from cards on the board, every reference is a base (soft), and a screen was chosen;
- the identity's json block parses; `DESIGN.md` records the brief's accessibility level, and every contrast pair on its colour tokens passes at it;
- `DESIGN.md`'s token block at the top agrees with its tables (`tokens.mjs --check`, from the project's installed skill): no block is a fail, and tables it cannot read leave the check `NOT RUN`;
- a finished run lists its stand-ins (soft): `DESIGN.md` has a Still to supply section, and where `links.mjs` finds stand-ins in the prototype it is not the "Nothing" line. The walk needs Chrome, so with `--no-browser` only the section's being there is checked;
- rendered (skipped with `--no-browser`): the chosen screen and every prototype page pass contrast; every prototype page has a way on and no broken link: a link, a form that submits to another page, or a button that navigates by script (`links.mjs` scans every page in the folder; whether a person reaches each key screen is not scored);
- the round's screens (`screens.mjs`): no text under 12px at 1440, no clipped text, contrast on every screen (a colour they liked, kept under the level with its warning and ratio in the screen's `fault`, is a soft warning, as the skill allows); no more text blocks than the base carries and one more (soft);
- every screen has a `build` (quick or full) and a `state` in `screens.json`, a failed one with its why (soft);
- the tells of a generic page in each screen's source (soft): gradient text, gradients of two hues, frosted glass, soft drop shadows, pills, a default face, a violet accent, tracked caps labels, emoji, stock marketing words. The colours are read as the screen renders with them: in its CSS, and in its `LOOK` object (where the template keeps them, named in the CSS as `var(--ground)` and the like). Emoji are the pictures; ©, ™, ® and arrows are not. Facts, not verdicts: a reference may use one on purpose;
- `eval-log.md` reports nothing the agent could not follow (soft).

It also tells, outside the score, the time to the first sheet: from `run.mjs --agent`'s start (`.longbeard/eval/started.txt`; for a run by hand, `date +%s000 > .longbeard/eval/started.txt` before the agent starts) to `grid/sheet.png`. Read it on `--from` runs, which stop at the first sheet; an end-to-end run may draw later sheets over it. The first round is quick and should arrive in minutes.

A first-round run (`--from`, `--short`) stops at the first sheet, so what comes after it (the chosen screen, the identity, the prototype, `DESIGN.md`) is skipped, not failed. It prints `score: passed/checked` and exits 1 on any hard fail. A score counts only the checks that ran. A check that could not run (no Chrome, a checker that crashed or gave no result, a fixture folder that cannot be read) is reported `NOT RUN`: it is not counted, it is never a pass, a hard one stays hard and fails the run, and the line says why. `SKIP` is only what you asked for (`--no-browser`) or what has nothing to check. The fixture is found from any checkout: a project records the path it was built from, and when that folder is not here, the same folder of this checkout is used. What it cannot judge: whether the screens are good. That is the owner's, below.

## A second look

The score measures facts; whether a page is good is still the owner's. Before the owner looks, a fresh agent with no stake in the build can give a studio's second opinion:

```
node eval/design/run.mjs --short --judge --out ../lb-short --agent '…'    # judged once the run is scored
node eval/design/judge.mjs ../lb-eval --agent 'claude -p {prompt} --permission-mode acceptEdits --allowedTools Read Write'
```

It judges the prototype's pages when the run reached them, else the round's screens by route. It works in a folder of its own and gets what a critic would be handed: each page's picture and source, the pictures of the references it is built from, the person's words on them, the brief and the design brief; never the run's log or the builder's account of what it meant. For each page, one word and one line each: **adapted** (or too close, or the idea lost), **generic** (any stock part, named), **craft** (clean, rough or messy, and what), **consistent** with its route's other pages. A bold look that breaks a soft rule the way its references do is the look, not a fault. It writes `.longbeard/eval/judge/judge.md`, and the next score shows its tally, outside the score.

It is a report, never a gate, and it exits 0 whatever it says. Read it beside the sheets; never tune a skill against it (a skill changes for a principle broken across runs, stated as a principle). One agent, no helpers, the default limit 20 minutes.

## Against the default, blind

A round should beat what an agent makes from the same brief with no board.

```
node eval/design/run.mjs --out ../lb-plain --plain --from ../lb-eval --agent 'claude -p {prompt}'   # the baseline, once
node eval/design/score.mjs ../lb-eval --plain ../lb-plain
```

- **The baseline:** the same product brief, design brief, pictures and content, built by an agent with no board and no skills, in a folder of its own: eight first screens. Keep one for a series of runs, so each round meets the same default.
- **The blind sheet:** the round and the baseline shuffled into one sheet, numbered only (`.longbeard/eval/blind/sheet.png`, the key apart in `key.json`). The owner writes good, OK or bad beside each number in `marks.md`; the next score tallies the marks by set, and only then shows the baseline's tells.
- **Sameness** (`--other <run on the other board>`, soft): faces, ground, ink, how empty, picture share and headline size, measured alike on both runs; screens from two boards should be no more alike than screens of one. `.longbeard/eval/sameness/closest.html` shows the closest pairs.

## Against the same references in one prompt, blind

Beating an agent with no board shows the board matters. It does not show the flow's steps do. For that, the second baseline gets everything the person gives the flow (the brief, the design-brief answers, the board with its lead, likes, whys and leave-outs, and the subject's pictures) in one prompt, with no skills, and builds every key screen.

```
node eval/design/run.mjs --out ../lb-refs --refs --agent 'claude -p {prompt}'
node eval/design/compare.mjs --out ../lb-compare ../lb-refs ../lb-eval ../lb-quick
```

`compare.mjs` gives each run a letter at random and shows every key screen side by side, then each letter's screens as one set (`index.html`; the key apart in `key.json`). A step earns its place when leaving it out makes the result worse on the owner's blind picks: where the one-prompt baseline or a quick run comes as close as a full run, the steps between them did not earn their time.

`test/eval-score.test.js` keeps the scorer honest: a hand-made good run passes every check; a leaked name, a gap in the brief, a failing pair, a screen with no move and a dead link each fail; a checker that crashes is not run and fails the run; the tells are found; the blind sheet is shuffled once and tallied by set.
