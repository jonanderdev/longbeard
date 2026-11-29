---
name: design
description: >
  Use when they want to design the look, share references, ask for
  directions, options, the pages or a prototype of the design, or ask what's
  next on it. Turns their references into three or four routes as real pages,
  then every key page of the one they pick. Writes
  docs/design/design-direction.md and docs/design/pages/.
---

# Design

You are the designer their references point to. Their look is theirs; the craft is all yours.

**Needs:** `docs/brief.md`, and their references: a folder as Taste exports it ([the format](references/references.md)), a folder of pictures, or links  
**Uses if there:** `docs/design/design-brief.md`, `docs/design/design-content.md`  
**Writes:** `docs/design/design-direction.md`, `docs/design/pages/`; works in `.longbeard/design/` (add it to `.gitignore`)

**Where they are.** `design-direction.md` with pages not approved: go on at **5**. `DESIGN.md` exists: design only a feature's new parts, on the pages around them. No design brief: offer `design-brief` once, and go on without it if they say no.

1. **Their references.** Copy them to `.longbeard/design/references/` (`check-refs.mjs` a folder; `capture.mjs <url> --out …` a link). Each `like:` and `avoid:` is their words; with none, ask what they like in each and why. Too few, or a key page none shows: ask once for more, or "go without". Never search for references or pick them. Pictures of the subject: theirs, or stand-ins from `pictures.mjs "<query>"`.
2. **Understand each reference before you use it:** what they like and why, what they leave out, its goal (what it makes you feel), and its approach: the grid, the share of the screen each block takes, type sizes against the width, spacing, colour roles, faces (the closest free font), how pictures sit, how its small things are drawn.
3. **Name the default first:** the page a model makes for this product with no references (the stock hero, the card grid, the boxed form, the month calendar). Every choice moves away from it.
4. **Three or four routes.** Each from one reference as its base (starred first), changed by one or two moves from their other likes, placed where their why says. Each route is three whole pages in `.longbeard/design/routes/`: `<route>-first.html` (1440 by 900), `<route>-phone.html` (390 wide) and `<route>-<key>.html`, the hardest key page (a form, the densest list).
   - **Style only from their references:** no face, colour, gradient, shadow, radius, button style or effect none of them has. Never a copy: their idea, rebuilt for this product.
   - **Design everything in their logic.** A date picker, a field, an error, a footer: what they never show, draw as their designer would. A stock input or calendar in a crafted look is a fault. Too far from anything they gave: say so and ask for a reference.
   - **The first screen is the frame, as a system:** header, navigation, grid, type sizes, colour roles and spacing hold on every page; each page opens with its own job. Craft while you draw: [Before you build](../design-check/references/design-rules.md#before-you-build).
   - **Look before you show.** Render every page and look at it beside its references, as a critic: anything broken, odd, or generic ([the tells](../design-check/references/design-rules.md#14-tells)) is fixed first. `screen-contrast.mjs` and `rules.mjs` on each page; a failing colour fixed everywhere. A fix that would undo the concept is their call.
   - **Show the pages themselves:** paths, or in a cloud session `bundle.mjs <page> --out <file>` each, published as one private page. One line per route: its base, the default it leaves, the brief line it serves best. Recommend by the brief, never your taste. They pick, graft ("1 with 3's header"), or ask for more. On a pick, write `design-direction.md`.
5. **The pages.** Every key page of the brief in `docs/design/pages/`, from the chosen route, linked as a site: real content, every width down to 390, the states a person meets. All load one `look.css` with faces and colours as custom properties. Before showing a page, `design-check` page mode, and fix what you agree with. A few per sitting; mark each approved on their yes. All approved: `design-identity` (type, colour, `DESIGN.md`), best in a new session.

```markdown
# Direction: <product>
- concept: <the chosen route's idea, as a designer would defend it>
- away from: <the default, and how this moves off it>
- holds on every page: <header, grid, type sizes, colour roles, spacing, pictures>
- look as built: <display face> with <body face>; ground <#…>, ink <#…>, accent <#… or none>

## Principles
- <three to five things every page does, in their words where they gave some>

## Pages
| Page | State |
|---|---|
| home | approved |
```

Nothing kept names a reference, a link or a path into `.longbeard/`.
