<div align="center">
  <img src="logo.svg" alt="Long Beard" width="138" height="288">
  <h1>Long Beard</h1>
  <p><strong>Designs from your references, not the model's defaults. Codes like a Senior Engineer.</strong></p>
</div>

A beard like this takes years: moving logos two pixels left, reviewing pull requests at midnight.  
Your agent gets it on day one. It asks before it draws, and it draws before it codes.

Long Beard is a pipeline for the agents you already use: Cursor, Claude Code and the rest. Start with an idea in an empty folder; end with reviewed pull requests built from a design you approved. One block in `AGENTS.md` tells the agent which stage it is in.

It is not an agent runtime or a marketplace, and it does not turn one prompt into a finished page. It is a base you keep building on.

## The pipeline

| Stage | What happens | You get |
|---|---|---|
| 1. Idea | The agent grills the idea, each question with its recommendation | `docs/brief.md` |
| 2. Design | Your references (a Taste export, any folder or links) become three or four concepts drawn as pages, every detail in their logic; you pick one, it is finished as the direction with its type and colour, on your yes; every other page comes later, one at a time, when a feature needs it | `DESIGN.md`, and Figma screens marked Ready if you use Figma |
| 3. Architecture | The stack and the words the product uses, then skills for that stack, on your yes | `GLOSSARY.md`, decisions |
| 4. Plan | Each flow is grilled, then becomes a spec and tickets in the same session | specs and tickets |
| 5. Build | One agent per ticket, red-green one slice at a time, reviewed, checked against its Figma frame or concept page. Type `/retro` after a build that went sideways | one pull request per spec |

Each stage writes a file the next one reads, so you can stop anywhere and come back, or join with a project that already has some of them. A CLI, API or library skips Design.

## How it designs

> What matters is your eye and your references. A model left alone makes the same page everyone gets: the stock hero, the card grid, the boxed form. Long Beard does good work from your references; it can't make magic without them.

- **You bring the references** and say what you like in each. Long Beard never searches for them. Need good ones, or a place to keep them? [Taste](https://github.com/jonanderdev/longbeard-taste) is a free library of your own references that grows with every project, and it can search design galleries for you. Long Beard reads its export, a folder of pictures, or links, and needs none of it installed.
- **The agent designs as their designer would.** It names the default it is moving away from, then draws three or four concepts as pages: the first screen, the phone view and the hardest page (a form, a dense list). Every detail, down to a date picker, is drawn in your references' logic; style comes only from them.
- **Guardrails, not someone else's taste.** Scripts check the floor on the real page (contrast, nothing cut off, no sideways scroll, labelled fields, visible focus) before you see it and again in the build. Your look is never a finding: giant type, overlaps and crops your references use are kept.
- **One core skill and small helpers.** `design` does the work; the brief questions, type and colour, a mark and Figma are separate skills you run when you need them.
- **Concepts are throwaway.** Each is deleted once what it drew exists for real, a Ready Figma frame or the shipped page; without Figma, the code is the design. A site you already have starts from its own pages. With Figma, every page after the direction is designed straight in Figma.

**You leave with** `DESIGN.md` with the reasons behind each choice, a Figma file that is yours if you use Figma, and code checked against those screens.

## The kit

Long Beard's own skills live in [`skills/`](skills/). The others are installed from their authors' originals.

| Skill | What it is for | Author |
|---|---|---|
| [idea](skills/idea/SKILL.md) | Grills an idea, or an existing repo, into `docs/brief.md` | Long Beard |
| [design](skills/design/SKILL.md) | Your references into concepts drawn as pages, you pick one and it is finished as the direction; later, each new page in that look. Concepts are throwaway: Figma or the shipped code is the design | Long Beard |
| &nbsp;&nbsp;&nbsp;↳ [design-brief](skills/design-brief/SKILL.md) | Optional: a studio's questions, in one message | Long Beard |
| &nbsp;&nbsp;&nbsp;↳ [design-identity](skills/design-identity/SKILL.md) | Type and colour, tuned across every page, then `DESIGN.md` | Long Beard |
| &nbsp;&nbsp;&nbsp;↳ [design-figma](skills/design-figma/SKILL.md) | Optional: tokens, components and Ready screens in Figma | Long Beard |
| &nbsp;&nbsp;&nbsp;↳ [design-content](skills/design-content/SKILL.md) | Optional: copy and the picture list | Long Beard |
| &nbsp;&nbsp;&nbsp;↳ [design-wordmark](skills/design-wordmark/SKILL.md) | Optional: a mark made from your type | Long Beard |
| [design-check](skills/design-check/SKILL.md) | Checks a page, a Figma frame or a built screen: the floor (what breaks it for a person) and fidelity to your references and `DESIGN.md`. Reports; never redesigns | Long Beard |
| [framework-skills](skills/framework-skills/SKILL.md) | Finds skills for your stack (the framework's own first, else the most installed), reads them, and installs the ones you say yes to | Long Beard |
| [Matt Pocock's skills](https://github.com/mattpocock/skills) | Grilling, specs, tickets, test-first building, review, pull requests, debugging, handoff | Matt Pocock |
| [figma-use](https://github.com/figma/mcp-server-guide/tree/main/skills/figma-use), [figma-generate-library](https://github.com/figma/mcp-server-guide/tree/main/skills/figma-generate-library), [figma-generate-design](https://github.com/figma/mcp-server-guide/tree/main/skills/figma-generate-design) | How `design-figma` writes tokens, components and screens in Figma | Figma |
| [figma-design-to-code](https://github.com/figma/mcp-server-guide/tree/main/skills/figma-design-to-code) | Builds from a Figma file a designer handed over | Figma |

Add-ons are your choice: `init` lets you tick them, and the agent offers one when it is needed. Take one later with `npx longbeard update --skill <name>`, or all with `--all`.

| Add-on | What it is for | Author |
|---|---|---|
| [animate](https://github.com/emilkowalski/skills/tree/main/skills/animate) | One control or transition you asked to animate | emilkowalski |
| [jury](https://github.com/juliobsz/skills/tree/main/jury) | Scores a live or local build when you ask. Does not redesign | juliobsz |
| [web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) | Reviews UI and accessibility when you ask | Vercel |
| [modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance/tree/main/skills/modern-web-guidance) | Current browser APIs instead of legacy patterns. Ticked at `init`; needs the network | Google Chrome |
| [security-audit](https://github.com/cloudflare/security-audit-skill/tree/main/skills/security-audit) | Reviews a trust boundary when you ask | Cloudflare |

- **A kit** is an author's whole flow, as they publish it. `update` follows what they add and retire, unless you edited a skill.
- **The list** `init` installs is [`beard.json`](beard.json). Don't copy it into your project: that forks the kit. A skill for one stack belongs in the project that uses it.
- **Design files:** `docs/design/` and `DESIGN.md` are committed and describe the style, never its references. `.longbeard/design/` is the agents' scratch folder, out of git.

## The difference

What the Design stage adds: your references, carried into every page, instead of the model's defaults.

<img src="assets/comparison.jpg" alt="Two first screens made by asking the agent directly, beside two made with Long Beard from references">

## You need

- Node 18+ for the installer; Node 22+ and Chrome for the design skills' pages and checks.
- Optional: the Figma connection in your agent, to keep the design in Figma.

## Install

In a project:

```bash
npm install --save-dev @jonandev/longbeard
npx longbeard init
```

`init` installs the skills, writes the `AGENTS.md` block and records it all in `beard-lock.json`. It asks which agents and which add-ons; without a terminal, or with `--yes`, it takes Cursor, Claude Code and the ticked add-ons.

- `--agent cursor` picks an agent (repeat to add more); `--global` installs for every project on this machine.
- `--all` takes every add-on, `--skill <name>` one, `--no-addons` none.

### Design only

```bash
npx longbeard init --design
```

Only the Idea and Design stages: `idea`, the design skills, `design-check` and the Figma skills. It ends in `DESIGN.md`, and in Figma if you use it. Take the rest later with `npx longbeard update --full`; your design files stay as they are.

## Start

Open your agent in the project and say what you want to make:

> I want to build a shared shopping list for flatmates.

It sees there is no brief and starts at Idea. Each stage offers the next; nothing moves on without your yes. A few steps start only when you type them (`/grill-with-docs`, `/to-spec`), and the agent tells you when.

### A project you already have

> Catch this project up to the pipeline. Draft the brief from what is here and skip the stages it already has.

The agent drafts `docs/brief.md` from your docs and code and asks only about the gaps. A stage whose file exists is done. Then type `/grill-with-docs`. Existing Figma screens are marked Ready one at a time, as features touch them.

## Update

```bash
npx longbeard update
```

It adds new skills, removes dropped ones, rewrites the `AGENTS.md` block and refreshes the rest. A skill you edited stays unless you pass `--force`; skills you installed yourself are left alone.

For a newer Long Beard, install it first:

```bash
npm install --save-dev @jonandev/longbeard@latest
npx longbeard update
```

An agent loads its skills and the `AGENTS.md` block when a session starts. Commit and merge the update, then start a new session: one already open, a cloud thread included, keeps working from the old ones.

## Skip or add

Skip one:

```bash
npx longbeard remove wayfinder
```

Add one:

```bash
npx longbeard add https://github.com/someone/skills --skill their-skill --author TheirName --why "One sentence."
```

That writes `beard.local.json`; commit it so clones get it too. `npx longbeard list` shows the kit and your changes.

## Releases

Notes for each version are in [CHANGELOG.md](CHANGELOG.md), tagged `v<version>`. While it is `0.x`, a new minor can change the kit.
