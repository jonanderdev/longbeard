---
name: design-figma
description: >
  Optional: use when they keep the design in Figma and ask for it there, or
  for its frames or components. Tokens, the cover, the identity board, components and each approved screen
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
- **The same pages in every file, in this order, and no others:**
  - `Cover`: the file's thumbnail (below).
  - `Identity`: the identity board (below).
  - `Foundations`, only when it shows what variables cannot: text styles at each device size side by side, the spacing scale, grids, and the exceptions to them. Never a page that repeats the variables.
  - `Components`: only what the screens use, each with its states.
  - `Screens — <flow>`: one per flow in the brief.
  - `Explorations`: anything kept for later.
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

The project's share image (the card a shared link shows), placed whole, if it has one: it already stands for the product. If not, a small card: the wordmark or mark beside the name, and at most one quiet line under them, on the ground colour. Nothing else: no type specimens, no swatches. Set it as the file's thumbnail.

## The identity board

One frame, `Identity`, on the Identity page, rebuilt from `docs/design/design-identity.html` and bound to the variables and styles. Every product gets the same bento, so only its faces, colours and pictures change it:

- **Frame:** 1440 wide on the ground colour, content 1120 wide and centred, auto layout. A header first: the name on the left, `Identity` on the right, a hairline under them.
- **Cards:** a 12-column grid, 16 apart; every bento card the same height, with the same radius, padding and soft shadow, each starting with a label row (what it is and the face on the left, its role on the right, muted).
- **Row 1:** primary type (8 columns): the face's name set large, never the product's name, and beside it the line in the voice with one word in the secondary face, so the pair is seen together. Then the first picture (4 columns).
- **Row 2:** the second picture (4 columns), then secondary type (8 columns): its name set large, and the alphabet and figures.
- **Pictures** are the product's own and approved (a sticker, the main image), at most two, each on a card filled with one of the palette's own neutrals (bound to its variable, never a new colour) and a short caption. A row without one gives its type card the full width; never a stand-in, never a reference.
- **Colour:** a label row, then one row per theme of square cards, six columns wide whatever the count (more wrap). Each card is an auto-layout frame with even padding: its name top left, its value and token stacked at the bottom, labels in ink or ground, whichever reads on that colour, so a dark card keeps light text in every theme. The card's corner is the board's own (about a fifth of the card's width, squircle), never the product's radius.
- **Swatches carry no stroke.** The colour is the edge. A soft drop shadow lifts a card that melts into the ground; a light grey hairline at most, never black or the ink.
- **Nothing clipped.** Every text box, and every frame holding text, hugs its content (auto width, or fixed width with hug height), never a fixed height; read each back and check no frame cuts it.
- Add the wordmark to the header if `design-wordmark` made one. A face Figma lacks gets a stand-in, noted under its label.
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
