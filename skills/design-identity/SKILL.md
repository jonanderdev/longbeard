---
name: design-identity
description: >
  Use when they ask to set the type, fonts or colours, to finish the design,
  or for a rebrand. Tunes them across every approved page from rendered
  options, then the identity board and DESIGN.md. Writes
  docs/design/design-identity.md and DESIGN.md, after the direction's pages.
---

# Design identity

**Needs:** `docs/design/design-direction.md` with its pages approved, and the concept pages in `docs/design/concepts/`  
**Writes:** `docs/design/design-identity.md`, `docs/design/design-identity.html`, `DESIGN.md`

The pages were built in one look. This locks its type and colour across them, and so across every page drawn later, as a studio signs them off: from what the pages were built with, with close alternatives rendered on the pages themselves. Every option comes from somewhere they can point to; you never invent a palette or pick a face by taste. Options live in `.longbeard/design/identity/`.

If a `DESIGN.md` exists: an identity change goes in as an entry, never a rewrite. One they brought (no token tables) is theirs: ask before replacing it, and its faces and colours come first in every option row.

## 1. Options, on the pages

**Type, three to five pairings** (display and text face), the first as built. Neighbours are measured, never from memory: `fonts.mjs "<face>" --weight <n>` lists free faces of the same kind, nearest in shape first, with how widely each is used. A face another of their references uses is an option too. No face none of their references points to.

**Colour, three to five palettes** (ground, ink, accent, each colour with a role), the first as built: even steps around it from `colours.mjs --ground <#> --ink <#> --accent <#> --level <AA|AAA>`, a palette whole from another of their references, and theirs if they own one. The accent is asked even when the concept had one. A colour they liked by name is never stepped to pass contrast: fix the pair with its other colour, or keep it with its warning.

**Rendered, never listed.** Each option is a copy of the pages' `look.css` with its faces and colours (`.longbeard/design/identity/type-2.css`); render the first page and the hardest page at 1440 and the first at 390 with it, and show them side by side, numbered, one line each on where it comes from ("as built", "a narrower, less used cousin"), and a fact where it sits against the design brief. Never rank them.

> Pick a pairing and a palette ("type 2, colours 4"), or say what you're after. "Keep" leaves the pages as built.

One round of nearby choices on what they picked, then the board.

## 2. The board

Copy [identity-board.html](references/identity-board.html) to `docs/design/design-identity.html`, fill its `IDENTITY` block (the real name, one line in the voice with a word in the other face, the faces, the colours with roles, and up to two of the product's own approved pictures, such as a sticker or the main image, if it has any; never a stand-in or a reference), render it and check every face loaded and nothing is clipped. Show it beside the pages in the new look.

> Is this us?

On yes, write `design-identity.md` (below), put the identity in `look.css`, render every page at 1440 and 390, and run `screen-contrast.mjs` on each: a failing colour role changes everywhere.

```markdown
# Identity: <product>

## Type
- display: <face>, <weight>, <case>, <tracking>: <why, in plain words>
- text: <face>, <weight>: <why>

## Colour
| Name | Value | Role | Reads on |
|---|---|---|---|
| <name> | #… | ground | ink 17.0:1 |
```

## 3. `DESIGN.md`, in one go

From [design-md-template.md](references/design-md-template.md):

- **Contrast first:** every text, control and focus pair through `contrast.mjs "#111 on #eee"` (4.5:1 body, 3:1 large and non-text; AAA when the brief asks). Never a failing pair, except a liked colour kept, marked `WARN liked, kept` with its why under Decisions.
- **Tokens are code names** (`color/ink`, `type/body`, `space/md`, `radius/md`, `motion/enter`), the same in Figma, read from the pages' `look.css` and styles. The token block is generated: `tokens.mjs DESIGN.md --name "<product>"` (`--check` says when block and tables disagree).
- **Principles** from the direction. **Still to supply:** the stand-ins `links.mjs <first page>` lists, in words. No reference, site, person, link or `.longbeard/` path.

Then `design-check` on `DESIGN.md` and `docs/design/`, and fix what it finds. Next: `design-figma`. If the name is only set in the display face, offer `design-wordmark` once.
