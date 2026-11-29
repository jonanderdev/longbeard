---
name: design-brief
description: >
  Use when they want to start the design, or say how it should feel. A
  designer's questions before any looking: what the first screen must do,
  personality, feel, never, apart from, fixed. Writes docs/design/design-
  brief.md, before any other design-* skill.
---

# Design brief

**Needs:** `docs/brief.md`  
**Writes:** `docs/design/design-brief.md`

One doc comes out, `docs/design/design-brief.md`, committed. Every other design skill reads it, so nobody is asked the same question twice. It records what they want the look to do, in words. It chooses no look: no layout, colour, typeface or style name.

**At every stop,** say what is new and the one question, in up to five lines: a path or a link instead of pasted content, one line per option, nothing they already know. Each yes is written to its doc when it is given, so the session can end at any stop. Open the first stop with where they are in the design (the steps done, this one, the ones after), what this step decides, and when it is done. An ask that belongs to another step (a new colour while the pages are built) is named as that step's: say so, and whether to finish this one first. **At the end,** say what is now decided, the next step and why, and to start it in a new session, with what to type; the files carry it once committed, so name their branch when a new session would not start on it; when the next step needs this working folder and the folder will not outlive the session (a cloud session), go on here and say why.

## Gate

**Missing here is not missing:** before sending them back a step, look for the doc on the other branches (`git fetch`, then `git log --all --oneline -- docs/ DESIGN.md`), since a session often starts its own branch; bring what you find onto this one (`git checkout <branch> -- <path>`) and say from where.

1. No `docs/brief.md` → `idea` first. Stop.
2. The brief says no UI → nothing to design. Stop.
3. A design brief exists → this is a change. Read it, ask only about what changes, and add a line under **Changes** with the date and why.

A graphic (the brief's surface): read [graphic.md](references/graphic.md) first.

## The round: one message, then wait

Read `docs/brief.md` first. It gives the subject, the people, the surface, the key screens, the position and the identity nouns. Never ask for those again. Ask only what the product brief cannot answer.

Every question carries a suggested answer in brackets, drawn from the brief, so "yes" settles it. A suggestion is the agent's best reading of the brief, never a look.

```
Before any design, a few questions. Each has my suggestion in brackets: "yes" takes it, "go" takes all of them.

1. First screen, in five seconds: what should someone think, and what should they do? And is it mostly seen on a phone or a desktop? [<from the brief's remembered-for, first flow and surface>]
2. Three words it should be, and one word it must never be. [<three and one, from the brief's people and position>]
3. Personality, 1 to 5. Lean on each one you can; a 3 says nothing:
   quiet 1 · · · 5 loud
   type-led 1 · · · 5 picture-led
   plain 1 · · · 5 rich
   warm 1 · · · 5 cool
   serious 1 · · · 5 playful
   classic 1 · · · 5 new
   airy 1 · · · 5 dense
   [<a suggestion for each, leaning off 3 wherever the brief gives a reason>]
4. How should it feel, and never feel? Anything you tried before and didn't like, and why?
5. Sites, apps, brands, books or places you love for this? Paste links or pictures: they join your references. (Their names stay out of the docs.)
6. Who should it stand apart from? And how far from what that kind of product usually looks like: 1 familiar to its users · · · 5 nothing like the category? [<the alternatives the brief names, and a number>]
7. What is fixed? A new brand, or a refresh (and what stays)? Colours, typefaces or a logo you own or refuse; light, dark or both; your own pictures, or none yet; languages; accessibility, AA or AAA. [<what the brief or the repo shows; AA unless the people need more>]
8. Motion: pick what fits, or "none" (state changes only):
   how much, one: quiet (fades only) · present (moves that guide the eye) · leading (motion is part of the identity)
   driven by, any: scroll (reveals, pinned sections) · cursor (things that follow or react) · time (on load, on change)
   character, with where it applies: physics (inertia, springs, weight) · smooth (eased, calm) · snappy (fast, crisp); e.g. physics on scroll, snappy on buttons
   moments, any: page transitions · type that splits and assembles · pictures that move on scroll
   A site whose motion you love? Paste the link, if any.
   [<a pick for each, or none, from the personality scales>]
9. Your references: a Taste export (a references folder), a folder of pictures, screenshots or links. The design is built from them, so bring at least six, covering the key screens.
10. How much design does this need? Full: the look is part of what the product is. Quick: an internal tool or a first version, done well but fast, with fewer stops. [<quick for an internal or admin tool, full otherwise>]

Anyone else who has to say yes?
```

Never search, open references or propose a look in this turn.

## Read back, once

Two lines, then their yes or a correction. The second is the voice: how the product talks, drafted from the brief and their words, with one sample line in it. They have not been asked about the voice, so this is where they correct it; every headline and every piece of copy is written in it.

> Leads with <takeaway>, first seen on <phone | desktop>; <pace>; <three words>, never <word>; loud 2, picture-led 4, cool 2, playful 1, new 4, dense 2; never <…>; apart from <kind of product>, 4 of 5 from the category; fixed: <…>, AA; motion present, driven by scroll, smooth character; references from a Taste export.
> Voice: <how it talks>, e.g. "<one sample line>". Right?

Give each number as the scale's right end (loud 2 is fairly quiet), so the read-back says what the doc will. A correction is one more line, not a second round. Several 3s left after the read-back: ask once which way they lean on those, in the same line. Answers that contradict the product brief are `grilling`, not this skill.

## Write `docs/design/design-brief.md`

```markdown
# Design brief: <product>

- takeaway: <what someone thinks in five seconds, and the one thing they do>
- first seen on: <phone | desktop>
- pace: <full | quick>
- words: <three words it is> · never <one word>
- personality: loud <n> · picture-led <n> · rich <n> · cool <n> · playful <n> · new <n> · dense <n> (each 1 to 5, 5 the named end: loud 2 is fairly quiet; one left out was not answered)
- feel: <their words>
- never: <their words, and what they tried and did not like, as looks, not names>
- apart from: <the kind of product it must not be mistaken for, described> · distance <n> (1 familiar to its users, 5 nothing like the category)
- fixed: <new brand, or a refresh and what stays; owned or refused colours and faces as values; light/dark/both; pictures: theirs or none yet; languages>
- accessibility: <AA or AAA>
- motion: <none | quiet, present or leading> · driven by <scroll, cursor, time: any of them> · character <physics, smooth or snappy, each with where it applies> · moments <page transitions, split type, pictures that move on scroll> · loves: <what moves in the site they pasted, and why, in their words> (how much, or none, is always there; a pick they left out is left out of the rest of the line)
- voice: <how it talks, as confirmed in the read-back, and one sample line>
- decides: <who else says yes, or "only them">

## Changes
- <date>: <what changed and why>
```

**Motion is theirs.** The suggestion follows the personality scales, never the agent's opinion of good motion. Nothing is searched for here: a pasted link goes to `brief-loves.md` with what they like in its motion and why, and a request to "show me some" is answered with: bring a few you like, from your library or anywhere.

**Names stay out.** The sites and brands they love, and the competitors they named, go to `.longbeard/design/brief-loves.md`; the links they pasted are references for `design-direction`. Before that first write, add `.longbeard/design/` to `.gitignore` if it is missing, and say why in one line: the names must never be committed. The committed doc describes what those things do ("long editorial pages, one picture at a time"), never who. Owned colours and faces are theirs, so their values are written.

Every line is read by a later step, so nobody asks again and each answer changes something.

`pace: quick` asks the same questions (they take a minute, and everything after reads them); each later skill says what it skips. They can switch to full at any step; the design brief records it under **Changes**.

## Then

Say the next step in one line, from what they answered:

- References given → `design-direction`.
- None yet → ask for them once (at least six, covering the key screens: from their Taste library or anywhere), then `design-direction`. Long Beard never searches for them.

## Do not

- Ask what the product brief already says. Ask a second round.
- Write the voice without showing it in the read-back.
- Put a layout, colour, typeface or style name in a suggested answer.
- Write a site, brand, person or link into the committed doc.
- Suggest motion from your own sense of what looks good, or fill a pick they left out.
