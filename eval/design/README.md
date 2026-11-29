# Design eval

A repeatable run of the `design` skill on a fixed product, judged by what it builds and by the owner's eye, blind. Run it after a change to the design skills, before a release that carries one.

## What is fixed

- `fixture/docs/`: the product brief of a fictional pet photographer (Ada Lund) and its design brief.
- `fixture/references/board.md`: the person's references as a Taste export writes them, with their likes, leave-outs and stars. The pictures are ten from the owner's taste library, listed in `fixture/board.json` and never committed: `board.mjs` fetches them once into `fixture/board/` (from the link, else the taste library at `LB_TASTE` or `../longbeard-taste`).
- `fixture/pictures/`: five CC0 photographs of the subject. Every run's `pictures.mjs` hands these out instead of searching (`mock/pictures.mjs`); `--live` searches.
- `fixture/answers.md`: the person's answer at every stop.
- `fixture/sources.json`: names that must never reach a committed file.

## Run

```
node eval/design/run.mjs --out ../lb-eval --agent 'claude -p {prompt} --permission-mode acceptEdits --allowedTools "Bash(node:*)" "Bash(git:*)" "Bash(mkdir:*)" "Bash(cp:*)" Read Write Edit Glob Grep Task'
node eval/design/run.mjs --out ../lb-plain --plain --agent '…'       # the baseline: same inputs, no skills
node eval/design/run.mjs --out ../lb-b --skills ../variant/skills --agent '…'   # a variant
node eval/design/compare.mjs --out ../sheets ../lb-eval ../lb-plain   # blind sheets, one per concept
node eval/design/usage.mjs ../lb-eval                                 # tokens and time
```

`run.mjs` builds a fresh project outside this repo (the brief, the references, the pictures, the answers, the design skills as an install lays them out, `AGENTS.md` and `CLAUDE.md`), runs the agent with one plain prompt and a time limit (`--timeout`, 60 minutes), and ends when the concepts are shown. Then `score.mjs` captures every concept page, runs `screen-contrast.mjs` and `rules.mjs` on each, looks for a reference's name in the committed files, and lists what the agent's `eval-log.md` says it could not follow. It needs Chrome and the network for Google Fonts.

Runs vary a lot from one to the next: compare runs made fresh the same day, never a new run against one saved best, and read a 3–1 split as a tie. The score is facts, not a verdict. The look is judged by the owner on `compare.mjs`'s sheets, blind: which run is A changes from sheet to sheet, and `key.json` says which after the picks. A failing run is read, never fixed by adding a rule for it to the skills.

## A second look

`node eval/design/judge.mjs <run> --agent 'claude -p {prompt} --allowedTools Read Write'` gives a fresh agent the concept pages, the references with the person's words, and the briefs, never the run's log, and asks per page: adapted or too close, anything generic, clean craft, one product per concept. About 2 minutes. It writes `.longbeard/eval/judge/judge.md`: a report read beside the sheets, never a gate, and never something to tune the skills against.
