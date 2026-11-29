---
name: design-direction
description: >
  Use when they share references, ask for directions, concepts or options
  for the look, or for the pages or the prototype of the chosen design.
  Three or four routes from their references, each carried to a few pages;
  they pick or graft; then every key page in that frame, one per session.
  Writes docs/design/design-direction.md, after the design brief.
---

# Design direction

**Needs:** `docs/design/design-brief.md`, their references (a references folder such as a Taste export, a folder of pictures, links)  
**Uses if there:** `docs/design/design-content.md`  
**Writes:** `docs/design/design-direction.md`, `docs/design/design-pages.md`

**Their references set the look; you design everything in it.** Each reference is a designer's answer to a goal. Understand that goal and the approach (what it does, why it works, the logic behind its type, spacing, colour and every small choice) well enough that you could have designed it. Then design this product as that designer would: every page and every detail, down to an input, a date picker, a list row, an error, in the same logic and with full craft. A detail the reference never showed is designed, never left generic: a stock input or calendar inside a crafted look is a fault. What you never add is a style of your own their references do not carry. When a page's job is so far from anything they gave that you cannot tell how its designer would solve it, ask for a reference.

**Style is theirs; structure and detail are your craft.** Faces, colours, finishes, devices and how pictures are treated come only from their references. How this product's content is arranged, and how each small part is drawn, is your design, in their references' logic: what you know about design serves their taste, never replaces it.

**Their references, never a search.** Finding and picking references is theirs, in their own library (Taste) or by hand. This skill reads what they bring, and asks for what is missing.

Writes the two docs (committed) and works in `.longbeard/design/direction/` (gitignored): `board.md` and `refs/`, `library.json`, `screens/<n>.html`, `screens.json`, `prototype/` (the chosen route), captures and the canvas; the pages in `.longbeard/design/prototype/`.

**At every stop,** say what is new and the one question, in up to five lines: one line per option, nothing they already know. They look at the page itself (the board, the canvas, a screen), never a picture of it: its path where they can open this machine's files; where they cannot (a cloud session), `bundle.mjs <page> --out <one file>`, publish that as a private page if your agent can, and give the link. Pictures are for your own checks. Each yes is written to its doc when it is given, so the session can end at any stop. Open the first stop with where they are in the design (the steps done, this one, the ones after), what this step decides, and when it is done. An ask that belongs to another step (a new colour while the pages are built) is named as that step's: say so, and whether to finish this one first. **At the end,** say what is now decided, the next step and why, and to start it in a new session, with what to type; the files carry it once committed, so name their branch when a new session would not start on it; when the next step needs this working folder and the folder will not outlive the session (a cloud session), go on here and say why.

## Gate

**Missing here is not missing:** before sending them back a step, look for the doc on the other branches (`git fetch`, then `git log --all --oneline -- docs/ DESIGN.md`), since a session often starts its own branch; bring what you find onto this one (`git checkout <branch> -- <path>`) and say from where.

1. No `docs/design/design-brief.md` → `design-brief`. Stop.
2. `DESIGN.md` with token tables (rows like `color/ink`) → **Feature loop**.
3. `design-pages.md` with a page not `approved` → **7. The pages**, at that page. An older `docs/design/design-prototype.md` is that ledger: rename it.
4. A direction with every page approved → `design-identity`. A change to the look: show it, ask what changes, build new routes only if the composition does.
5. Otherwise → **1. Their references**.

A graphic (the brief's surface): read [graphic.md](references/graphic.md) first.

## 1. Their references

- **A references folder** (a `board.md` beside `refs/`, as a Taste export writes; the format: [references.md](references/references.md)): `check-refs.mjs <folder>` first, then copy its `board.md` and `refs/` into `.longbeard/design/direction/`. Its cards are already read: their likes, leave-outs and stars kept. An older `.longbeard/design/moodboard/` is such a folder.
- **A folder of pictures, or links:** one card each on `board.md` in that format; capture each link (`capture.mjs <url> --out .longbeard/design/direction/refs/<name>.jpg`, `--frames 12` for one they give for its motion), open every file, and capture again if blank. A moving reference is judged from its frames, never a still.

**Likes, once.** Cards with a `like:` line start liked, with their words. When none has one, show the board on a numbered contact sheet (`contact-sheet.mjs`) with step 3's message, and ask which pull them, what they like in each and why, and anything to leave out. A like without a why: ask once.

**Is it enough?** At least six references, and every key screen in the brief shown by at least one. All met: say so in one line. Otherwise say what is missing, once, in up to three lines:

> No reference shows <a footer, the app's list screen>. Paste links or pictures of ones you like, or "go without".

"Go without": the part is built from the closest system on the board, marked `data-standin`, and their answer goes in when it comes. Never search, never block.

## 2. Pictures of the subject

Three or four pictures of what the product is about, not other designs: theirs, or a few licensed stand-ins from `pictures.mjs`, one query per picture. Every page uses them, and their colours are one more palette. How: [subject.md](references/subject.md). Show them on a contact sheet with step 3's message; do not stop to ask.

## 3. The content, in one message

**What a first screen carries.** Only as much text as its base carries (its reading's `slots`), filled in this order until they run out: the headline (the takeaway), the primary action, the status (open now, in stock), the thing the product shows. What does not fit waits for the pages, never squeezed in as one more line.

**Headlines and the ownable.** Three or four headlines that say the takeaway outright, in the voice, and the ownable: one thing only this product would show (a stamp, a live count, a mark).

> Fill order: <primary> · <status> · <what it shows>; later: <list>. Headline: 1 "…" · 2 "…" · 3 "…". Ownable: <…>. Pick or rewrite.

- **What they like** is what is borrowed; **why** is where it may go.
- **What they leave out is never on a page:** dropped, or its role filled from another of their references.
- **A like the design brief rules out:** the brief wins, and the like is carried by its role. Say it once before building; a change goes under **Changes** in the design brief.

## 4. Read the references

Read every like closely: its grid, the share of the screen each block takes, type sizes against the width, spacing, colours, faces (the closest Google Font), and what they like in it and why. A live page is measured (`measure.mjs <link>`): its numbers are the page's own. A picture is read by eye at full size; `measure.mjs <picture> --lines` only for a number you cannot read, and the face through `fonts.mjs --shape`. Write it to `library.json`, with the subject and its palette from `subject-colours.mjs`: [library.md](references/library.md).

**The accent** ([rule 6](references/design-floor.md#6-colour)): unless the board clearly shows one or they named it, send the options as swatches, never waiting: `colours.mjs --harmony --primary <#> --ground <#> --family "<board's colours>" --level <AA|AAA>`, plus the subject's accent. Never pick or rank.

## 5. Three or four routes

**Name the default first,** for every page a route carries: in one line each, what a competent, generic version of that page would be for this kind of product (the layout, type and colour every one of them has). Each route says, in its `away` line, how its concept moves every page away from that. A page that could be the default is drawn again; a route that could be, goes.

**A route is one liked reference's concept, developed as a designer would, never copied,** carried to three pages: the first screen at 1440 by 900 (an app, or `first seen on: phone`: 390 by 844), its phone view (390 wide), and the brief's key screen that is hardest for this look (the densest list, a form), each opening with its own job.

- **Bases.** Each route develops a different liked reference, starred ones first. With fewer than three likes, a like develops two routes, each a different take on its idea.
- **The concept.** First write it in the reading as a designer would defend it: what it is, and why it works (the tension, the hierarchy, what does the work). Keep that essence and its scene, redrawn for this product's content, with that reference's devices, type, colour and picture treatment; adapt the specifics to this client (their content and pictures, a colour or face of the same character where the brief or the subject asks). Sizes are scaled to the page, at [rule 5](references/design-floor.md#5-typography)'s size floor. Would a designer call it the same concept (yes) and a copy (no)? Either answer wrong: redraw.
- **Every page does its own job.** The first screen: what this is, for whom, the one action. A reference made for another role (a section, an inner page, a poster for a site) keeps its idea and its system, redrawn for this role.
- **At most two moves** per route from their other likes, only where they help the idea, never a collage. A move is what they said they like, placed where their why says it belongs, and it changes only what it names.
- **What they like is taken whole:** a scene or device keeps the form, the job and the space around it that it has there.
- **Nothing off their board's character:** no face, colour, gradient, shadow, radius, button style or effect their references do not show in kind. `PROVENANCE` names the reference for each; before the checks, go through the CSS, and anything it cannot name goes.
- **A page or part the board shows nothing for** is designed from the route's concept and devices, as the base's designer would have drawn it, never from the common pattern for that kind of page; the brief's personality holds on it as on the first screen. Marked `data-standin`. The name is set in the base's type; a mark is `design-wordmark`'s.

**Build them in parallel** where your agent runs helpers: one helper per route, each given this step, the readings, the default line and its base; wait for every one. Otherwise one after another. Read [Before you build](references/design-floor.md#before-you-build) first, and apply it while you draw. Each page is `screens/<route>-<page>.html` (`1-first`, `1-phone`, `1-menu`) from [screen-template.html](references/screen-template.html), the phone view at `?size=390x844` as its default; copy [screen.js](references/screen.js) once to `screens/`: every page loads it, and none repeats it.

Record each page in `.longbeard/design/direction/screens.json`, a row per route on the canvas:

```
[{ "n": "1-first", "route": 1, "row": "Route 1", "kind": "concept", "base": "<card name>", "idea": "<the concept, one line>", "away": "<how it moves off the default>", "moves": [{ "what": "<the move>", "from": "<card name>", "like": "<their words, or null>" }], "accent": "<#hex, or null>", "state": "built" }]
```

`state` is `built`, or `failed` with `"failure": "<why>"`. Optional: `fault` (one line), `shot`, `of` and `part` (below). The default lines go in your message, and on the pick into the direction doc.

**Check every page by script:**

```
node <skill>/scripts/capture.mjs "file://$PWD/.longbeard/design/direction/screens/1-first.html" --out .longbeard/design/direction/grid/1-first.jpg --clip 0,0,1440,900
node <skill>/scripts/screen-contrast.mjs "file://$PWD/.longbeard/design/direction/screens/1-first.html" --wait-title ready
node <skill>/scripts/rules.mjs "file://$PWD/.longbeard/design/direction/screens/1-first.html" --screen direction-1-first --widths 1440
```

Act here on `rules.mjs`'s clipped text, text size and placeholder copy; targets, focus and labels are the pages'. Look at each capture yourself, beside the pictures it is made from: every borrowed scene and device still reads as it does there, whole. Fix what broke before you show it.

**The floor, inside the concept** ([how they split](references/design-floor.md#how-to-use-this)). Text a person acts on must pass contrast and size, fixed with the route's own colours or another crop, never by moving it off the picture. Display type over a picture, overlaps, crops and wide empty space are the look when a reference does them: never tidied away. A finding left is theirs to decide: `fault` says it as a choice (what it costs, and what would fix it: keep, or change?), and that line goes in your message.

**Show the canvas**, a row per route:

```
node <skill>/scripts/canvas.mjs .longbeard/design/direction/screens.json --board .longbeard/design/direction/board.md --shots .longbeard/design/direction/grid --out .longbeard/design/direction/canvas.html
```

The default in one line, one line per route only for a fault or what sits against the brief, then one recommendation as a studio gives it: the route that best does what the design brief asks, naming the line it serves. Never a preference of your own.

> Which route? Or graft ("1 with 3's header"), "more of 2", or "another route".

## 6. Pick, graft, then the pages

- **A graft** ("1 with 3's header and colours"): one route, the parts taken whole from the others.
- **More of 2:** two more takes on 2's base with other moves.
- **Another route:** a new base from their likes. After two rounds with nothing taken, ask once what is missing.
- **A part,** only when they ask ("other menus for 2"): three or four versions of that part on the real page, each from a reference that shows it, flipped with [variants.js](references/variants.js); record each as `"of": <n>, "part": "<name>"`.

A pick that breaks a why they gave: ask once whether the why still holds; never block it.

On their yes, read it back in one line, with three to five **principles**: what this design does on every page, from their whys and the chosen route, in their words where they gave some ("one loud thing per screen", "pictures always run to the edge"). Each is specific enough that a page could break it. Read its base's motion unless the brief's is none ([library.md](references/library.md)), write `{ "chosen": <route>, "screens": [...] }` in `screens.json`, copy the route's pages and `screen.js` to `prototype/` (its first screen as `first.html`), and write `design-direction.md` now (below). When the brief's `decides` names someone else, they confirm it first.

**Kept for the next session.** Where the working folder will not outlive the session (a cloud session), copy `prototype/` to `docs/design/prototype/`, with the pictures it loads and no reference left in it (`PROVENANCE` emptied, no `data-from`, no path into `.longbeard/`). Later sessions read from there when the working folder is gone; a missing board is asked for again, or the part is built from the frame.

### The ledger

`docs/design/design-pages.md` is how a page starts in a fresh session:

```markdown
# Pages: <product>

| Page | State | Opens with |
|---|---|---|
| home | approved | <its job in the first view> |
| menu | todo | <its job> |

Next: <page>.
```

`State` is `todo`, `built` or `approved`. Ask the list once:

> I'll build <home>, <the menu>, <screen>, one page per session. Change the list?

## 7. The pages, one per session

Read the brief, the design brief, the direction and `design-content.md` if there. Build the first page that is not `approved` in `.longbeard/design/prototype/`, linked to the ones before it. It is shown, iterated and approved on its own, and its yes ends the session with the next page named. Several at once only when they ask.

- **The first page** (`home.html`, or the brief's first key screen) is the chosen first screen made a real, responsive page: below the first view, small text, every width down to the phone, faces loaded at every size. At 1440 it is still the screen they chose. The route's phone and key-screen pages are its starting point for theirs.
- **One look, from one place.** Every page loads the same `look.js` (the `LOOK` faces and colours) and `screen.js`, and its CSS uses them only as variables, so `design-identity` can try a face or palette on every page from the URL.
- **The direction's principles hold on every page.** A page that would break one is drawn again, or the clash goes to them as a choice.
- **The chosen route is the frame, as a system, not a composition to repeat:** header, navigation, grid, type sizes, colour roles and spacing steps stay the same on every page. One menu, one card, one row, one heading style.
- **Each page opens with its own job** (the list on the menu, the form on checkout), never the first screen's hero again. The direction's devices carry over where the page has room (`data-crop` on text cropped on purpose).
- **Every part** comes from, in order: the frame and its concept; their liked references that show that part, minus their leave-outs (its layout, inside the frame, never its content, faces or colours); else ask once for links or pictures, as in step 1, and design it meanwhile from the frame's concept and devices, never the common pattern for that part, marked `data-standin`.
- **Motion:** exactly the design brief's `motion` line, from the direction's; nothing beyond, `prefers-reduced-motion` honoured. When motion is present or leading, show two or three versions of each moment the brief names (two at most), each rebuilt from a reference that shows it moving (from its code, or its frames), as `data-variant` with `data-from`. The pick is the motion system on every page.
- **Density** as the design brief's `dense` asks. **Real content:** the voice, the longest real names, every section a person needs; `design-content.md` if there, else only what the brief gives, and say what they must supply. Pictures: theirs or the subject's; never grey boxes.
- **States:** empty, loading and error where reachable (`?state=empty`), every width, each theme. **Marked, not hidden:** `data-standin="picture"` or `"fact"`, with `data-standin-note`.

A pattern that brings a feature the brief does not have is named; kept, it is a product change (`idea`) first.

**Check by script.** Capture every page and state at 1440 and 390 and look at each yourself. Then:

```
node <skill>/scripts/screen-contrast.mjs "file://$PWD/.longbeard/design/prototype/home.html" --wait-title ready
node <skill>/scripts/rules.mjs "file://$PWD/.longbeard/design/prototype/home.html" --screen home
node <skill>/scripts/drift.mjs "file://$PWD/.longbeard/design/prototype/home.html" "file://$PWD/.longbeard/design/prototype/menu.html"
node <skill>/scripts/links.mjs "file://$PWD/.longbeard/design/prototype/home.html"
```

Contrast: a failing colour role changes everywhere, never on one page. Rules: fix after every run; a wrong finding is waived with a reason (`--waive <id> --reason "…"`). Drift: bring a face, colour, size, radius or spacing step only one page uses to the frame's. Links: every broken link and dead end fixed; it lists the stand-ins. The floor holds as in step 5: a finding that would undo the concept is told to them as a choice.

**Show it**, the page itself and every page so far on the canvas, a row for desktop and one for phone (`canvas.mjs <pages.json> --shots <captures> --title Pages --out …`), so they judge one product; published, each page as one file, side by side, so the links hold. One line per page only for a fault, a choice you made, or what sits against the brief, then what they still supply (the stand-ins, by page).

> Is this the product? Want options anywhere?

Options only when asked: two to four layouts for that page or part from different references, as variants on the real page. On their yes, mark it `approved`, set `Next:`, and keep it as in step 6 where the folder will not last. Pages left: the next one starts in a new session. None left: `design-identity`, which tunes type and colour across the whole set and writes `DESIGN.md`.

## Feature loop

A feature with screens, once `DESIGN.md` exists.

- **Only existing parts:** compose the screens in Figma (`design-figma`) with their states.
- **New parts:** build only them, on the real pages around them, in `.longbeard/design/<feature>/`, in the frame, then the checks. Options for a part, when asked, are variants on that page.
- `DESIGN.md` gets entries (a token, a component, a dated decision, an item to supply), never a rewrite; `tokens.mjs` refreshes the block. An identity change is `design-identity`'s, with its own yes.

## Write `docs/design/design-direction.md`

```markdown
# Direction: <product>

- takeaway: <from the design brief>
- headline: "<the one they picked>"
- carries: <what the first screen holds, in fill order>
- for the pages: <everything else the first screen needs>
- ownable: <what, from the product's world>
- away from: <the generic default, and how this moves off it>

## Composition
<The chosen first screen in words, complete enough to rebuild with no picture: where everything sits, what overlaps or runs off, how much is empty, how big type is against the rest.>

- navigation: <one sentence>
- zones: <one line each>
- holds across pages: <how empty, type scale, picture share, margin, radius, edges, density>
- pictures: <how they are treated>
- motion: <what moves, trigger, ms, easing, within the brief's pick; or "none">
- finish: <a pasteable recipe; or "none">

## Principles
- <three to five, as confirmed: what every page of this design does>

## Hierarchy
1. <first read> 2. <second> 3. <the rest>. Primary action: <what, where>.

## Voice
<from the design brief, with the headline as its sample>

## Look, as built
`design-identity` tunes it across the pages.
- type: <display face, weight, case> with <body face>
- colours: ground <#…>, ink <#…>, accent <#… or none>
```

No reference names, links or paths. Then the direction in up to five lines, and the page list.

## Do not

- Search for references, or show picks in a page of your own: finding and picking are theirs.
- Take a reference's content, pictures or words.
- Leave a page or a detail generic because no reference showed it: design it in their references' logic, or ask.
- Repeat the first screen's composition on a page that has another job, or change the frame on one page.
- Undo the concept because a check flagged it.
- Ship a page with grey boxes, lorem, or an item it needs missing.
- Name a reference anywhere that is kept.
