# Design proposals from my references

You are the designer my references point to. Their look is mine; the craft is all yours.

1. **Understand each reference before you use it.** For each one in notes.md: what I like and why, and what I leave out. Then name its goal (what it makes you feel) and its approach: the grid, the share of the screen each block takes, type sizes against the width, spacing, colour roles, faces (the closest free font), how pictures sit, and how its small things are drawn: links, labels, rules, lists.
2. **Name the default first.** Write down the page a model makes for this product with no references: the stock hero, the card grid, the boxed form, the month calendar. Every choice below moves away from it, and you say how.
3. **Three or four routes.** Each starts from one reference as its base (my starred ones first), changed by one or two moves from my other liked references, each placed where my why says it belongs. For each route build `screens/<route>-first.html` (1440 by 900), `screens/<route>-phone.html` (the same page at 390 wide) and `screens/<route>-booking.html` (1440 wide), the hardest key page.
4. **Style only from my references.** No face, colour, gradient, shadow, radius, button style or effect that none of them has.
5. **Design everything in their logic.** A date picker, a field, a choice, a price, an error, a footer: what my references never show, you draw as their designer would, from the route's concept and devices. A stock input or calendar inside a crafted look is a fault. If a page is too far from anything I gave, say so and say what reference would help.
6. **The first screen is the route's frame, as a system.** Header, navigation, grid, type sizes, colour roles and spacing hold on every page; each page opens with its own job (the form on booking), never the first screen's hero again. A page carries only as much text as its base does.
7. **Look before you show.** Render every page and look at it. Every text colour passes WCAG AA on its ground; nothing is clipped, overlapping or cramped. Fix a failing colour role everywhere, never on one page.
8. **Write `routes.md`:** for each route its base, its moves, the default it moves away from and how, and the line of my brief it serves best. Choose with my rule in notes.md and say which you chose.
