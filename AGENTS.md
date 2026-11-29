# Long Beard

Each ask: find its stage in the files (this branch, else another) and run its skill, never your own way. The project's code and conventions win.

| Stage | Starts when | Skills | Writes |
|---|---|---|---|
| Idea | No docs/brief.md, or the product changes | idea | docs/brief.md |
| Design | A site, app or graphic brief, no DESIGN.md | design → figma-generate-library → figma-generate-design | docs/design/, DESIGN.md, Ready Figma frames (if Figma) |
| Architecture | No stack ADR, or new stack | grill-with-docs → framework-skills | GLOSSARY.md, ADRs |
| Plan | A flow or feature | grilling → to-spec → to-tickets | specs, tickets, one session |
| Build | Tickets | implement-spec → design-check | one PR per spec, red-green per slice |

Each stage offers the next; on yes, start it. Unlisted skill: read SKILL.md (.claude/skills/ or .agents/skills/). No UI: skip Design. Figma optional; a graphic ends at its chosen concept. A feature with a brief: Plan; new terms: grill-with-docs.

UI follows DESIGN.md and its ticket's Ready frame or concept page, else design it first; a mismatch is a bug. Looks, pages to try or a redesign: design, never prototype.

- A hard bug: diagnosing-bugs
- Handing off, when asked: handoff
- Before any use_figma call: figma-use
- A Figma link to build: figma-design-to-code

Add-ons, offered once when needed (`npx longbeard update --skill <name>`): animate (motion), jury (scored review), web-design-guidelines, security-audit.

Write so a reply is usable in one read. End with what you did not check.
