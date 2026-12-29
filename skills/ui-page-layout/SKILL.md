---
name: ui-page-layout
description: Arranges complete web pages with clear hierarchy and responsive behavior, using proven blueprints for landing pages, dashboards, list and detail screens, settings, sign-in, checkout, pricing, and AI chat. Use whenever building or restructuring a whole page or screen, or when a layout feels empty, crowded, flat, unbalanced, or like a template, including requests such as "build a landing page", "make a dashboard", "make a settings page", "improve the layout", or "make it responsive". For colors and components use ui-foundation; for movement use ui-motion.
---

# UI Page Layout

Weak pages usually come from stacking components before deciding what matters. Decide the order of importance first, then place things.

## Steps

1. **Write three lines before any code**, and show them to the user in your reply:
   - Job: the one thing a person must be able to do or learn here
   - First look: the single element that gets the most size and space. On a public page this is a visual from the subject together with the headline, never the headline alone
   - Content: the real items on the page, most important first
2. **Pick a blueprint** in [references/blueprints.md](references/blueprints.md). Change it where the content asks for it. The user's own layout wins.
3. **Build the structure in plain HTML** with real content: `header`, `nav`, `main`, `section`, one `h1`. It should make sense without CSS.
4. **Place it on the grid** below, mobile first.
5. **Remove one thing.** Look for a decoration, label, or repeated text the page does not need.
6. **Look at it** at 375, 768, and 1280 px, then with long text and with no data.

## Grid

```css
.page {
  display: grid;
  grid-template-columns:
    [full-start] minmax(1rem, 1fr)
    [content-start] minmax(0, 72rem) [content-end]
    minmax(1rem, 1fr) [full-end];
  row-gap: clamp(3rem, 2rem + 4vw, 6rem);
}
.page > * { grid-column: content; }
.page > .full { grid-column: full; }

/* Cards or tiles that wrap by themselves, without breakpoints */
.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr)); gap: 1rem; }

/* Main content with a side column that drops below when space is short */
.split { display: grid; gap: 2rem; }
@media (min-width: 60rem) { .split { grid-template-columns: minmax(0, 2fr) minmax(16rem, 1fr); } }
```

| Page type | Content width |
|---|---|
| Article, form, settings | 36-44 rem |
| Marketing page | 68-76 rem |
| Dashboard, table, tool | Full width up to about 90 rem |

`minmax(0, 1fr)` matters: plain `1fr` lets a long word or a table push the page wider than the screen.

## Composition

- **Contrast in size.** The most important element should be at least twice the size of the next. Four equal boxes say nothing.
- **Uneven splits.** 2:1 or 3:2 looks intentional; 1:1 fits only true comparisons.
- **One left edge.** Align headings, text, and controls to it. Center only short, isolated content such as a sign-in form or an empty state.
- **No accidental emptiness.** Space around something looks intentional; half a hero with nothing in it looks unfinished. Fill it with the focal visual or let the text use the width.
- **Keep related things close.** In a wide row, a name on the far left and its price on the far right are hard to connect. Limit such lists to about 48 rem or use two columns.
- **Vary the rhythm.** Two neighboring sections should not have the same shape. Follow a wide image with a narrow text, or a dense table with an open area.
- **Group by space first,** then a line, then a background, and only then a box.
- **Let content set the count.** Two strong points beat six weak ones. Do not fill a row of three with an invented third.

## Responsive

| Wide | Narrow |
|---|---|
| Sidebar | Menu button with a drawer, or up to five items in a bottom bar |
| Table with many columns | Keep the 2-3 columns that matter and move the rest to the detail page, or scroll inside the table |
| Side-by-side panes | One pane at a time, with a way back |
| Actions in the header | Keep the primary one visible, move the rest to a menu |
| Text next to an image | Text first, image after |

The page itself must never scroll sideways. Do not hide something on mobile that people need to finish their task.

## Before finishing

- [ ] The first look is obvious after one second
- [ ] Every section adds something new, and no text repeats
- [ ] Loading, empty, and error states exist for each area with data
- [ ] Headings alone tell the story of the page
- [ ] No invented numbers, customers, reviews, or logos; mark anything the user must supply
