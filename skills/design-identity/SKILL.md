---
name: design-identity
description: >
  Use when they ask to set the type, fonts or colours, to finish the design,
  or for a rebrand. Tunes them across every approved page from rendered
  options traced to their board, then the identity board and DESIGN.md.
  Writes docs/design/design-identity.md and DESIGN.md, after the pages.
---

# Design identity

**Needs:** `docs/design/design-brief.md`, `docs/design/design-direction.md`, `docs/design/design-pages.md` with every page approved  
**Writes:** `docs/design/design-identity.md`, `docs/design/design-identity.html`, `DESIGN.md`

The direction found the look and built every key page in it. This skill makes it the product's own, as a studio signs off type and colour on the whole set, never on one hero: it starts from what the pages were built with, shows close alternatives on those pages, and locks one pairing and one palette. Every option comes from somewhere they can point to. The agent never invents a palette or picks a face by taste.

Three files come out, all committed:

- **`docs/design/design-identity.md`**: the faces and the colours with their values and roles, and why, in plain words.
- **`docs/design/design-identity.html`**: the identity board. `design-figma` puts it on the Figma Cover.
- **`DESIGN.md`**: the whole design system, written once the identity holds on every page.

Options and captures live in `.longbeard/design/identity/`, gitignored.

Four stops, no more: options, one refinement, the board, `DESIGN.md`.

**At every stop,** say what is new and the one question, in up to five lines: one line per option, nothing they already know. They look at the page itself (the board, the canvas, a screen), never a picture of it: its path where they can open this machine's files; where they cannot (a cloud session), `bundle.mjs <page> --out <one file>`, publish that as a private page if your agent can, and give the link. Pictures are for your own checks. Each yes is written to its doc when it is given, so the session can end at any stop. Open the first stop with where they are in the design (the steps done, this one, the ones after), what this step decides, and when it is done. An ask that belongs to another step (a new page or layout while the identity is set) is named as that step's: say so, and whether to finish this one first. **At the end,** say what is now decided, the next step and why, and to start it in a new session, with what to type; the files carry it once committed, so name their branch when a new session would not start on it; when the next step needs this working folder and the folder will not outlive the session (a cloud session), go on here and say why.

## Gate

**Missing here is not missing:** before sending them back a step, look for the doc on the other branches (`git fetch`, then `git log --all --oneline -- docs/ DESIGN.md`), since a session often starts its own branch; bring what you find onto this one (`git checkout <branch> -- <path>`) and say from where.

1. No `docs/design/design-brief.md` → `design-brief`. No `docs/design/design-direction.md`, or a page in `design-pages.md` not `approved` → `design-direction`. Stop, and say which.
2. An identity exists → a change. Show the board, ask what changes, and reopen only that; `DESIGN.md` gets the change as an entry, never a rewrite.
3. A `DESIGN.md` with no token tables (rows like `color/ink`) is one they brought: this writes ours; ask before replacing it.

A graphic (the brief's surface): read [graphic.md](references/graphic.md) first.

Read the design brief (words, personality, feel, never, what is fixed, accessibility, voice, decides) and the direction's principles and "Look, as built". The pages are in `.longbeard/design/prototype/` (every page loads `look.js` and `screen.js`), the chosen first screen in `.longbeard/design/direction/prototype/first.html`; if the working folder is gone, take the kept copies in `docs/design/prototype/`. **The set** for every option: the first page and the page hardest for the look (the densest list, a form), at 1440, and the first page at 390. **What is fixed is fixed:** a face or colour they own is in every option; a refused one is in none; light, dark or both decides which grounds count.

**At `pace: quick`** (the design brief): no options and no refinement. The pages' type and colours, as built, are the identity: check every pair with `contrast.mjs` (at the brief's level), fix a failing ink with the nearest step that passes (`colours.mjs`, with `--level AAA` when the brief asks for it); a colour they liked by name is never stepped: it stays, with its warning. The accent is still asked (below), then go to **3. The board**, and on to `DESIGN.md`. They can ask for options at the board; that is full pace from there.

## 1. Options, on the set, in one message

When the project brought a `DESIGN.md` with tokens (see `design`), its faces and colours come first in each row, "as brought", ahead of the options below, and are rendered on the set like any other. They are the person's choice and are never overruled.

**Type pairings, three to five.** A pairing is a display face and a text face. The first is the one the pages were built with.

- **Measured neighbours, never from memory:** `fonts.mjs` lists every Google Fonts face of the same kind, measured (width, x-height, darkness, stroke contrast), nearest first, each with how widely it is used.

  ```
  node <skill>/scripts/fonts.mjs "Newsreader" --weight 300
  node <skill>/scripts/fonts.mjs "Inter" --body
  node <skill>/scripts/fonts.mjs "Their Face" --kind sans --css "<its stylesheet>"
  ```

- **From their other references:** a face another like uses (the library's `type`), when it suits this composition.
- At least two of the pairings use faces from beyond the hundred most used (`used` over 100), so the set is not only what every site has. A face read `by: eye` is a stand-in: say so, and offer the free faces nearest it. Every face is free to license, or theirs.

**Palettes, three to five.** A palette is three to five colours, each with a role: `ground` (a surface it can stand on), `ink` (text), `accent`. A colour can hold more than one role. The first is the one the pages were built with.

- **Even steps** around it: `colours.mjs` gives lighter, darker, warmer, cooler in OKLCH, and the derived roles, and leaves out what fails contrast.

  ```
  node <skill>/scripts/colours.mjs --ground "#f1ede4" --ink "#111111" --accent "#fe2601" --family "<the references' colours>" --theirs "<theirs>" --level <AA|AAA, the design brief's accessibility>
  ```

- **From their other references,** the palettes in the direction's readings (`library.json`), each whole.
- **From the subject:** the light, dark and signature palettes `subject-colours.mjs .longbeard/design/pictures --level <AA|AAA>` proposes: the pictures' own colours, chosen and tuned to their roles by rule, never sampled raw. Often the most ownable, because they are the product's own world. Say for each the thing in the picture it came from ("the crust, lightened to carry white text"); a colour that cannot be named as part of the subject is not offered.
- **Theirs,** what the design brief records as owned.
- Every palette meets [rule 6](references/design-floor.md#6-colour)'s contrast at the brief's level; the scripts offer only that, so pass `--level` every time. A colour they liked by name is never stepped to pass: fix the pair with its other colour, or move it to a fill, a mark or large text; else keep it with its warning and ratio, and let them choose.

**The accent, at every pace.** Picking a route is not picking its accent: unless they named it or the board leaves no doubt, render the harmony options (`colours.mjs --harmony`), the subject's and the built one on the set, and ask.

**Render them on the set, never list them.** Every page takes overrides in its URL, so each option is a capture of each page in the set, not a rebuild:

```
node <skill>/scripts/capture.mjs "file://$PWD/.longbeard/design/prototype/home.html?face=Newsreader&body=Inter&weight=300" --out .longbeard/design/identity/type-1-home.jpg --clip 0,0,1440,900
node <skill>/scripts/capture.mjs "file://$PWD/.longbeard/design/prototype/menu.html?ground=%23f1ede4&ink=%23111111&accent=%23fe2601" --out .longbeard/design/identity/colour-1-menu.jpg --clip 0,0,1440,900
node <skill>/scripts/canvas.mjs .longbeard/design/identity/options.json --shots .longbeard/design/identity --title Identity --out .longbeard/design/identity/canvas.html
```

`options.json` lists each capture: `{ "n": "type 1 home", "row": "Type", "note": "as built", "shot": ".longbeard/design/identity/type-1-home.jpg", "state": "built" }`. On the canvas, a row of pairings (each on the pages' colours) and a row of palettes (each on the pages' type), each option on every page of the set, so each choice is seen alone and across the product. Number them, never rank them. For each, one line of where it comes from (its `note`) ("as built", "a narrower, darker cousin, less used", "from the bread's crust and flour"), never which is best. Where an option sits plainly against the design brief (a script face for a serious 1, a cold palette for a warm 1, its never word) or breaks one of the direction's principles, add that as a fact on the same line; it stays an option.

> Pick a pairing and a palette (any mix: "type 2, colours 4"), or tell me what you're after: "warmer", "no green", "something like the type in X". "Keep" leaves the pages as built.

## 2. One refinement

On what they picked, one row of nearby choices on the same canvas (`"row": "Refine"`), rendered on the set the same way: the display face's nearest neighbours, each colour's even steps. Or build what they asked for in words, and show it before it counts.

In the same message, the chosen first screen (`first.html`) with their pick and a few live controls (type scale, line spacing, accent strength, corner radius), each limited to what their references measure, so they judge a value by seeing it. How: [controls.md](references/controls.md).

> Keep this, or take any from the row? Or open the first screen, press Adjust, and paste the copy-out.

"Go" keeps what they picked.

## 3. The board

Copy [identity-board.html](references/identity-board.html) to `docs/design/design-identity.html`, write its `IDENTITY` block (the product's real name, one line in the voice, the faces, the colours with roles), capture it and read it yourself (every face loaded, every colour shown, nothing clipped). Then show the board itself, the page, and the set in the identity beside it.

> Is this us?

A note reopens only that row, then the board again. A yes is the identity. When the design brief's `decides` names someone else, the board is what they confirm: give it the same way, and write the identity once they say it holds.

## Write `docs/design/design-identity.md`

~~~markdown
# Identity: <product>

## Type
- display: <face>, <weight>, <case>, <tracking> — <why, in plain words: "narrow and dark, so one word can fill a screen">
- text: <face>, <weight> — <why>

## Colour
| Name | Value | Role | Reads on |
|---|---|---|---|
| <name> | #… | ground | ink 17.0:1 |

## Adjusted
<one line per control they moved, "headline 96 to 110 px"; or "none">

## Board
docs/design/design-identity.html

```json identity
{ "name": "…", "display": { "face": "…", "weight": 500, "case": "uppercase", "tracking": "-0.01em", "css": null },
  "body": { "face": "…", "weight": 400, "css": null },
  "colours": [{ "name": "…", "hex": "#…", "role": ["ground", "accent"] }] }
```
~~~

Contrast is checked before it is written (`contrast.mjs "#111 on #eee"`, with `--level AAA` when the design brief asks for it). Faces with a stylesheet outside Google Fonts carry its `css`. Names and values only: no reference, site or person.

Then put the identity on every page: in `look.js` (and `first.html`'s `LOOK`), set the identity's faces and colours (the display face and weight, the body face, the ground, the ink, the accent, and any other colour by its role in `more`), and the **Adjusted** lines in the shared stylesheet. Capture every page at 1440 and 390 and look at each; run `screen-contrast.mjs` on each page (if a colour role fails, change that role everywhere, never on one page). Nothing else changes. Kept copies in `docs/design/prototype/` take the same change.

## 4. Write `DESIGN.md` in one go

When the `decides` person, if named, said yes. Write the whole file from [design-md-template.md](references/design-md-template.md):

- **Contrast first:** every text, control and focus pair through `contrast.mjs` (4.5:1 body, 3:1 large and non-text; AAA: 7 and 4.5). Never a failing pair, except a liked colour kept: `WARN liked, kept` after the ratio, its why under Decisions.
- **Themes:** each colour token once, a value per theme, every pair checked in each.
- **Tokens are code names** (`color/ink`, `type/body`, `space/md`, `radius/md`, `motion/enter`), the same in Figma. Colour, type, spacing, radius and motion are tables, read from the pages' shared stylesheet; the direction's `finish:` is the Finish line; the **Adjusted** lines are built in.
- **The token block** is generated from the tables, never written by hand: `node <skill>/scripts/tokens.mjs DESIGN.md --name "<product>"` (exit 2 names a row it cannot read; `--check` exits 1 when block and tables disagree).
- **Principles** from the direction, kept as the pages proved them. **What makes it this design** goes under Components, with values. **Soft rules overridden on purpose** go under Decisions, with the reason.
- **Still to supply:** `links.mjs <first page>` lists the stand-ins; the list by page, in words, never a file name; "nothing" when empty.
- **Ideas, not sources:** no reference, site, person, link or `.longbeard/` path.

Then `design-check` docs mode on `DESIGN.md` and `docs/design/` (it runs `tokens.mjs --check`), and fix what it finds.

Then the next step in one line: `design-figma`. If the name is only set in the display face, offer `design-wordmark` once, in the same line; no mark is a fine answer.

## Do not

- Pick a face or a colour for them, rank options, or hide a failing contrast.
- List faces from memory, or describe an option instead of rendering it.
- Run more than one refinement round before the board.
- Choose spacing, layout or a logo here, or change one page's look alone.
- Write `DESIGN.md` before the identity holds on every page, or rewrite it for a change.
