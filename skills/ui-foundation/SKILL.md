---
name: ui-foundation
description: Gives a web UI a polished, distinctive visual base with ready-to-copy design tokens and components (color, dark mode, typography, spacing, radius, depth, buttons, fields, tables, menus, dialogs, toasts, empty states). Use whenever starting a new web page or app, styling components, choosing colors or fonts, adding dark mode, or when a UI looks generic, plain, cheap, inconsistent, or "AI-made", including requests such as "make it look premium", "make it beautiful", "modern design", "build a landing page", or "restyle this". Works with plain CSS, React, Vue, Svelte, and Tailwind. For movement use ui-motion; for arranging a whole page use ui-page-layout.
---

# UI Foundation

A UI looks expensive when few decisions are repeated consistently, not when many effects are added. This skill supplies those decisions as files, so copy them instead of inventing values.

## Steps

1. **Check for an existing design system.** Look for tokens, a Tailwind theme, or a component library. If there is one, keep it, apply only the rules below, and skip the copying.
2. **Name the subject** in one line: what the product is, who uses it, and the one job of this screen. Ask only if you truly cannot tell.
3. **Pick a direction** from [references/directions.md](references/directions.md) that fits the subject. If the user gave brand colors or a style, those win.
4. **Copy the files** into the project and import them in this order:
   - [assets/tokens.css](assets/tokens.css), then paste the direction's values over the defaults
   - [assets/components.css](assets/components.css)
5. **For a public page, make a focal visual** with [references/visuals.md](references/visuals.md). Text alone is not enough there. Tools and forms do not need one.
6. **Build with the classes.** Markup for each component is in [references/components.md](references/components.md), including Tailwind setup.
7. **Look at the result** in a browser, in light and dark, at 1280 px and 375 px. If you cannot, say so.

For a React project that needs more than the base set (date picker, OTP input, tree view, tool call card), see [references/affectui.md](references/affectui.md).

## Rules with exact values

Use a token for every color, size, space, radius, and shadow. A raw value in a component is a mistake unless it is a one-off illustration.

| Topic | Do | Do not |
|---|---|---|
| Color | Neutrals for about 90% of the screen, one accent for the main action, selection, and focus | A second accent, or status colors as decoration |
| Primary action | One filled button per view | Several filled buttons competing |
| Text color | `--ink` for content, `--muted` for support | Opacity or lighter grays for hierarchy |
| Type size | 14 px in dense tools, 16 px for reading, and at most one very large size per page | More than six sizes, or anything under 12 px |
| Weight | 400 for text, 550-600 for titles and buttons | 700-900 everywhere |
| Large text | Letter spacing -0.02em to -0.045em, line height 1-1.15 | Default spacing on big headings |
| Line length | 45-75 characters | Full-width paragraphs |
| Space | Space inside a group is about half of the space between groups | The same gap everywhere |
| Radius | Inner radius = outer radius minus padding | One large radius on everything |
| Depth | Border or background step for things on the page, shadow only for things that float | A gray shadow under every card |
| Numbers | `tabular-nums`, right-aligned in tables | Digits that jump when they change |
| Icons | One outline set, one stroke width, 16-20 px, `currentColor` | Emoji, or mixed icon styles |

## Two kinds of screens

Calm is right for tools, but the same calm makes a public page look empty. Decide which one this is:

| | Tool: dashboard, settings, list | Public page: landing, portfolio, shop |
|---|---|---|
| Largest text | `--text-xl`, or one key number | `--text-2xl` or larger |
| Section headings | `--text-lg` | `--text-xl` to `--text-2xl` |
| Focal point | The key data | A large visual from the subject |
| Color | Accent on controls only | Also one full-width `ui-band` |
| Space between sections | 2-3 rem | 5-8 rem |

## Hierarchy test

Before finishing, name the first, second, and third thing the eye lands on. The first should be the reason the screen exists. If everything is equally loud, make the first larger, the rest quieter, and remove something.

Spend boldness in one place: one oversized number, one strong image, or one unusual layout. Keep everything around it calm.

## Habits that make a page look generated

Each of these is fine when the brief asks for it. As a default it signals that nobody made a choice:

- Purple-to-blue gradients, gradient text, glowing blobs, glass panels
- Cream background with a serif headline and a terracotta accent
- Near-black background with one neon accent
- Three identical cards with an icon, a title, and two lines of text
- A small all-caps label above every heading, or a pill badge above the headline
- Numbered markers (01, 02, 03) for things that are not a sequence
- One word of the headline in italics or in another color
- An arrow after every link and button
- Everything centered

## Dark mode

Tokens use `light-dark()`, so both modes come from one line. In dark mode, higher layers are lighter (`--bg`, `--surface`, `--raised`) because shadows barely show. The accent becomes lighter and its text dark. When adding a color, always fill in both values.

## Writing on the interface

- Sentence case. Plain verbs. No filler, no exclamation marks.
- A button says what happens: "Schedule firing", not "Submit". The confirmation repeats the verb: "Scheduled".
- An error says what is wrong and what to do: "Enter what goes into the kiln."
- Use real, specific content for the product. Never leave lorem ipsum, "John Doe", or invented customer logos and testimonials.
