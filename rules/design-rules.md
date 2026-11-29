# Design rules

How a screen is checked, in two layers. `design-check` owns them. Neither one judges the look: the look is the person's, from their references and then `DESIGN.md`.

- **The floor** is what breaks a page for a person. It is hard: a finding blocks. Most of it is measured (`rules.mjs`, `screen-contrast.mjs`); the rest is seen on a shot at real size.
- **Fidelity** is whether the screen follows the person's own decisions. It is soft: a finding is reported, and the person decides.

Never a finding: a choice their references or `DESIGN.md` make. Giant type, an overlap, a crop off the edge, small labels where the look puts them, a cream ground with a red accent, one word in italics, one radius on everything: theirs, so kept. These rules hold no taste of their own: no colour proportion, no harmony, no count of sizes, no list of things that look like AI. Taste is theirs.

A finding is four things: the layer and the check, hard or soft, where on the screen, and the smallest fix inside their look (their own ink, another crop, a device they already use). Never a new colour, face or component.

## The floor

- **Phone width:** at 360 to 390px nothing scrolls sideways, and nothing a person must read or press is cut off or hidden.
- **Overlap is the look's to use.** A picture across a word, type over a photo, a print over the edge: on purpose, kept. A finding only when it hides what a person must read or press (a price, a label, a field, a button), or when it is plainly accidental: the same layout without it at another width.
- **Text:** nothing is cut by its box or cut mid-word (a crop on purpose carries `data-crop`). Nothing is under 12px; body text, running text a person reads, is at least 16px. A size the person liked or asked for is kept and marked `data-board-size`: a warning with its measure.
- **Contrast:** text against what is behind it, across its whole area, over pictures too: 4.5:1, and 3:1 for large text (24px, or 18.66px bold) and for the visible edge of a control. AAA when `DESIGN.md` or the design brief asks: 7:1 and 4.5:1. Display type laid over a picture as the look's own move: the look wins, and the measure is written down for them. A colour they liked by name and kept under the level: `WARN liked, kept` in `DESIGN.md`, a warning.
- **Controls:** each looks like it can be used, without hovering, and nothing looks usable that is not. Targets are at least 24 by 24px, or have that much clear space (an app on touch: 44pt or 48dp). Every field has a visible label; a placeholder is not one. Focus is visible, at 3:1. Colour is never the only signal of an error, a choice or a required field.
- **States a person meets:** an error says what went wrong and how to put it right; an empty list says what goes there and the one action that fills it; loading keeps the layout's shape. A state a person can reach has a frame or a page.
- **Real content:** no lorem ipsum, "Title" or "Button". Every number, name and quote comes from the brief, or is marked `data-standin` (a picture, or a fact) until the real one comes.
- **Themes:** with more than one, each theme passes the floor.
- **Sites:** the first screen says what this is and who it is for, at phone and desktop, without scrolling.
- **Apps:** the person always knows where they are: the current place in the navigation is marked.
- **Graphics** (a poster, a card, a post): readable at the distance it is seen (a poster across a street: about 400px on its long side), and nothing important in the trim. States, controls and phone width do not apply.

## Fidelity

Before `DESIGN.md` exists, the person's references and the direction are the decisions. After, `DESIGN.md` is.

- **Their style only.** Every face, colour, effect, radius and button style is one their references show, or one `DESIGN.md` names.
- **Every detail in their logic.** A field, a date picker, a price, an error, a footer: drawn as their references' designer would. A stock form, month calendar, card grid or hero inside their look is a finding.
- **One product.** Header, navigation, grid, type sizes, colour roles and spacing hold on every page; each page opens with its own job, never the first screen's hero again. Beside the first screen, with the name covered, it is the same product.
- **Their principles.** The direction's principles, then `DESIGN.md`'s, hold on the screen; the ownable idea shows somewhere you can point to. The design brief's `never` does not.
- **Their system.** After `DESIGN.md`: colours, type and gaps are its tokens; a component is its component, not a near copy; one action has one look; the voice is its voice.
- **Faithful.** A Figma frame or a built screen keeps what they approved on the concept page: the same sections, order, words and states. A difference without their yes is a finding, and a hard one when it breaks the floor or changes structure or words.

## Sources

The floor is WCAG 2.2 (contrast 1.4.3 and 1.4.11, focus visible 2.4.7, target size 2.5.8, labels 3.3.2), with Apple's and Material's touch sizes for apps. Everything else is the person's.
