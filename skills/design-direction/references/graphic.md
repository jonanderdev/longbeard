# Direction for a graphic

Read when the product brief's surface is a graphic. Everything in `SKILL.md` holds except what is said here. A piece counts as a screen wherever a skill says screen. A route is one piece at the format (no phone view or key screen); for a set, a route also shows one more piece of the set.

## The size

The size is the format in `docs/brief.md`, never phone or desktop. The design brief has no `first seen on` line for a graphic.

- **On screen:** the pixels the format gives.
- **In print:** the paper's ratio, at a working width of 1200 px (A3 portrait is 1200 × 1697). Figma carries the real size later.
- **Build at it:** each screen is built at `?size=<width>x<height>`, and the page's own default size is set to the format, so every later capture is the whole piece. "1440 by 900" means this working size, and every measure stays a share of the piece's width and height.
- **Capture at it.** Every `--clip 0,0,1440,900` is `--width <w> --clip 0,0,<w>,<h>` at this size, whole piece, never its top half. On the canvas a tall piece shows whole, at its own proportions; look at it before showing it.
- **A reference of another proportion** (a wide poster for a tall brief) is a base only if its layout survives at the format's ratio, with each measure kept as a share of its own sides. Otherwise it lends moves and is never a base.

## Their references

- **A piece of the same kind is a reference, not the exception.** A poster is a `screen: yes` card for a poster brief, and so are a card for a card and a social post for a post. A page of a site, an app screen or a type specimen is `screen: no`: it lends colour, type or picture treatment, not an arrangement. Where a card carries a `format` tag, that tag says its kind.
- **Is it enough:** at least six of the piece's kind; with a set, each piece's format has one.
- **Motion is not a part.** The design brief's `motion` is `none`.

## What the pieces carry

- **Fill order:** the headline, then the facts in the order the brief lists them (what, when, where, who), then a link or a code if the brief has one, then the ownable. Each piece takes as many as its base carries, from the top, and stops. A fact the brief gives is never left off the chosen piece.
- **The headline** says the takeaway. A fact the brief marks missing is never invented: it is written in the piece as a stand-in (`data-standin="fact"` with `data-standin-note`) and listed for them.
- **The primary action is optional.** A link, a QR code or a date to save is on the piece only when the brief gives one.
- **No navigation.** The direction doc says `navigation: none`.
- **The rest** (the second language, the small print, other sizes of a set) is written down for the pages (step 7).

## Checks and the trim

- **Checks:** the same rule, a check reports and the concept wins. Contrast where text sits is fixed; so is a fact the brief gives that is not on the piece, added where the facts sit. Text over a picture, giant type, crops, overlaps and collisions are never faults here, and type cropped by the edge on purpose carries `data-crop`.
- **Nothing important in the trim:** on a print piece, mark where the trim and a safe margin fall at the working size (3 mm each by default, theirs if they give one). A word or a fact in the trim is a fault. A crop or a picture that runs off the edge on purpose is not.

## The doc

`docs/design/design-direction.md` as in the skill, with `navigation: none` and the format on the first line of Composition. `Primary action:` says "none" or the link, the code or the date to save.

## The pages

1. **Finish the chosen piece.** `first.html` is fixed at the format's size, so `home.html` is the same page at that size, not responsive, and `first.html` stays beside it. Keep the faces loaded and the direction's devices untouched. Widths and states do not apply. The facts left for the pages (a second language, the small print) are placed in the composition's own system. A fact the brief marks missing stays a stand-in, marked.
2. **A set.** List the other pieces and their sizes once in the ledger. Each is built from the chosen piece: reflowed to its size, never scaled, with the same type, colours, devices and facts. A piece's own choices (which fact leads when there is less room) are named, never silent.
3. **The checks.** Capture each piece whole at its working size. `screen-contrast.mjs` as usual. `rules.mjs` with `--widths <the piece's width>`: read only its copy findings (rule 11) and its cut text (rule 5); its targets, focus and labels are "not applicable to a graphic", never fixed or waived. Links and drift are not run. Look at each piece at the size it reaches the eye (a poster across a street, about 400 px on its long side; a feed post at phone size) against the design brief's `read from` and its takeaway. Every fact in the brief is on the piece, spelt as given; nothing important sits in the trim.
