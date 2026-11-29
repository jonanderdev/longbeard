# References: the format

A references folder is how references reach Long Beard from anywhere: a library tool (Taste exports one), or a folder someone made by hand. `design` reads it as **their board**: no search, no picker.

```
<folder>/
  board.md        one card per reference (required)
  refs/           the pictures the cards' shot, frames and also lines point to
  profiles.json   measured traits per card (optional)
```

Check one before reading it:

```
node <skill>/scripts/check-refs.mjs <folder>
```

It prints what it found (cards, kinds, parts, likes, stars) and every problem, and exits 1 on a problem. A warning (an unknown part, say) never stops the read.

## A card

```
### <name: an id or a short title, unique on the board>
- link: <the page or pin; "none" when shared in chat>
- shot: refs/<file>                    one of shot or frames is required
- frames: refs/<folder>/               a moving reference's recorded frames
- kind: <site | app | poster | print | packaging | object | type | illustration | brand>
- parts: <hero nav footer …>          what the picture shows, from the list below
- tags: <how it looks, in words>
- move: <what it does, about ten words>
- like: <the owner's words: what they like in it, and why>
- avoid: <the owner's words: what to leave out of it>
- star: yes                            the owner starred it
- topic: <a heading to group it under on the board>
- measured: <one line of measured traits>
- also: <part>: refs/<file>            one line per other screen of the same product
```

Every line but the heading and a shot (or frames) is optional. `like`, `avoid` and `star` are the owner's and are never reworded. Paths are relative to the folder, or absolute.

- **Parts:** `hero nav footer index article product pricing about contact gallery form cta features testimonial onboarding settings dashboard mobile`. A `part:` line (one part) is read as `parts:`.
- **A screen** is a card of kind `site` or `app`. A `screen: yes | no` line overrides it.
- **Older lines:** `pattern:` is read as `tags:`.

## Reading it in a design step

- The board is the pool, every card kept. A starred card is a keep, as on their own board.
- A `like` starts the card liked, with those words; an `avoid` fills its Leave out box.
- **A part the board lacks:** say which, and ask once for links or pictures (from their library or anywhere), or "go without". Never search.
