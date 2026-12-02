---
name: design-figma
description: >
  Optional: use when they keep the design in Figma and ask for it there, or
  for its frames or components. Tokens, a small cover, the identity board, components and each approved screen
  and state, marked Ready on approval. Runs once DESIGN.md exists, or for a
  feature's screens.
---

# Design Figma

**Needs:** `DESIGN.md`, `docs/design/design-identity.html`  
**Writes:** Ready Figma frames

Figma is optional. With it, Figma is the truth for screens and `DESIGN.md` the written summary of the rules behind them; without it, `DESIGN.md` and the concept pages lead until the code ships, and the code is the design. This skill builds the first from the second, faithful to the approved pages.

Load `figma-use`, `figma-generate-library` and `figma-generate-design`, and follow them. This skill adds only what they do not decide.

## Gate

1. No `DESIGN.md` → `design-identity` first (or `design` while a page is not approved). Stop.
2. No Figma connection → say the design goes on without Figma (the code becomes the design), and stop.

Open the approved concept pages (`docs/design/concepts/`) beside every screen you build.

## Rules

- **One file per product.** A new one if the project has none. Its URL goes in `DESIGN.md`.
- **Our tokens, not a kit.** Variables and styles come from `DESIGN.md`. New files can come with community kits attached; their steps say to reuse them. Do not: search the file only, and build what is missing from `DESIGN.md`. Read its tables or the token block at the top (the same tokens, written from the tables); if they differ, the tables win and `design-check` docs mode reports it.
- **Build, do not capture.** Compose screens from tokens and components. Never run `generate_figma_design` on the pages. For pictures, create the image frames, then `upload_assets` the pages's own files.
- **Themes are modes.** One colour collection, a mode per theme; each screen built once. If Figma refuses the modes, stop and ask.
- **Pages:** Cover, Identity, Components, one `Screens — <flow>` per flow in the brief, `Explorations` for anything kept for later.
- **Order:** tokens and styles → the Cover → the identity board → only the components the approved screens need → those screens → their states. A page asked for after the direction is composed here directly from the components and `DESIGN.md`, with no concept page first, and checked and approved the same way. The library grows with features.
- **States:** a frame for each of empty, loading and error a person can reach, beside the default. One nobody can reach gets no frame: add it, with the reason, under Decisions in `DESIGN.md`.
- **Names:** `<screen> — <state>`; `<screen> · <device> — <state>` when the layout differs by device. Never the theme.
- **Components have their states:** focus and pressed for every control, before a screen uses it.
- **One text style per weight used.** A weight `DESIGN.md` lacks is a new style and a new row there.
- **Trust the file, not the picture.** Screenshot only after an edit returns, and read text back from the nodes. Re-wire a cloned variant's text properties; replace a swapped instance that keeps old overrides.
- **Stand-ins are said on the frame.** Each item under Still to supply in `DESIGN.md` gets a short note beside the frame that shows it (what is a stand-in or assumed, and what replaces it), and a stand-in picture's layer is named `… (stand-in)`. The note is not part of the design. It stays until the real one is in.
- **Finish and motion.** A static finish (a grain, a shadow, a blend) is built as fills and effects from the Finish line. Motion Figma cannot carry (scroll, physics) is a note beside the frame, from the Motion section, and not built.
- **Faithful.** Match the approved pages. Anything that cannot be built the same way: say so and ask. Never simplify silently.
- **Check each screen** with `design-check` frame mode, passing the pages shot. Fix its hard findings.
- **Ready:** on their yes to a frame, add `— Ready` to its name. Tickets link Ready frames.

## The Cover

A small card, like a file thumbnail: the wordmark or mark beside the name, and at most one quiet line under them. One auto-layout frame on the ground colour, bound to variables. Nothing else: no type specimens, no swatches.

## The identity board

Rebuild `docs/design/design-identity.html` on one frame, `Identity`, on the Identity page (never the Cover): the same board they approved, now bound to the variables and styles. Read top to bottom in clear groups: primary type at size with its name, secondary type the same, then the colours. Each colour is a squircle swatch with its token name and value, for each theme. Add the wordmark if `design-wordmark` made one.

- **Swatches carry no dark stroke.** The colour is the edge. If a light swatch melts into the ground, give it a soft bottom shadow or a hairline in a light grey, never black or the ink.
- **Labels read on their swatch.** Bind each label to ink or ground, whichever contrasts with that swatch, so a dark swatch keeps light text in every theme.
- **Nothing clipped.** Every text box hugs its content (auto width, or fixed width with hug height); read each back and check no frame cuts it. Leave room: groups breathe, the board is never packed to its edge.
- Every fill, text and radius bound to a variable or style, so the board changes when the tokens do. A face Figma lacks gets a stand-in, noted on the board.
- Real copy: the name and one line in the voice. No reference's name or picture.
- Screenshot it, read the text back, and show it. A no is a change to `DESIGN.md` first, then the board again. It is not marked Ready: it is not a screen.

If a Figma decision changes a rule (a new token, a variant, a spacing step), update `DESIGN.md` in the same turn and say what changed.

## Then

Say in two lines what they now have: a Figma file of their own, with its link, built from variables and components, so a change to a token changes every screen. They can keep working in it by hand or by asking; a change to a rule goes into `DESIGN.md` too.

Every key screen Ready: delete the concepts (`docs/design/concepts/`, in a commit of its own, so git keeps them) and offer to delete `.longbeard/design/`. From here Figma is the design and `DESIGN.md` its rules; a concept is never the source again. Then the next stage the router lists: architecture, which they start by typing `/grill-with-docs`: the stack, and the words the brief and these screens use, ending with the stack as an ADR in `docs/adr/`. A design-only install has none, and ends here.

## Do not

- Use a community kit's components or variables.
- Build the whole component library before the screens need it.
- Mark a frame Ready that lacks a reachable state or has open hard findings.
- Name a reference in a layer, description or comment.
