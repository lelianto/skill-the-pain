---
name: ui-motion
description: Adds purposeful, polished motion to web interfaces with ready-to-copy CSS and small JavaScript helpers, no animation library needed. Covers button press, menus, dialogs, toasts, accordions, tabs, list reordering, loading, page transitions, exit animations, timing, easing, and reduced motion. Use whenever adding or fixing animation, transitions, hover effects, or micro-interactions, and when building interactive components such as menus, modals, or tabs, including requests such as "make it feel smooth", "add animation", "it feels stiff", "it feels laggy", or "make it feel alive". For colors and components use ui-foundation.
---

# UI Motion

Motion is good when it explains what just changed and then gets out of the way. Most polished interfaces use a handful of short movements repeated everywhere. The files here contain those movements, so apply them before writing new ones.

## Steps

1. Copy [assets/motion.css](assets/motion.css) into the project and import it after the other styles. Copy [assets/motion.js](assets/motion.js) only if you need exits, list reordering, or text swaps.
2. If the project already has a motion library or tokens, use those with the values below.
3. For each interaction, find it in the table and add the class. Markup and React versions are in [references/recipes.md](references/recipes.md).
4. Test: click fast and repeatedly, use only the keyboard, then turn on reduced motion.

## Which movement for which moment

| Moment | Recipe | Time |
|---|---|---|
| Button is pressed | `m-press`: scale to 0.97 | 100 ms |
| Color changes on hover or focus | Fade the color only | 140 ms |
| Tooltip appears | Fade with a 3 px drift, after a 500 ms wait; the next one shows at once | 160 ms |
| Menu or popover opens | `m-pop`: grows from its trigger from scale 0.97 | 220 ms, closes in 160 |
| Dialog opens | `m-dialog`: rises 6 px, backdrop fades | 260 ms, closes in 160 |
| Toast, chip, or row is added or removed | `m-item` with `leave()` | 220 ms, leaves in 160 |
| Section folds open | `m-fold` with `m-chevron` | 320 ms |
| Selected tab or segment changes | `m-thumb`: the marker travels | 320 ms |
| List is sorted, filtered, or loses an item | `glide()` | 320 ms |
| Short text changes ("Copy" to "Copied") | `swapText()` | 220 ms |
| Content is loading | `m-pulse` on a skeleton of the same size | Calm loop |
| First view of a page | `m-enter` on 3 to 6 main blocks, once | 420 ms, 40 ms apart |
| Chart line appears | `m-draw`, once | 900 ms |
| Moving between pages | View Transition cross-fade | 200 ms |

## Rules

1. **Give a reason.** Motion shows where something came from, what changed, or that a click registered. If it does none of these, leave it out.
2. **Stay short.** Interface transitions take 100 to 320 ms. Only one-time moments go longer. When unsure, go faster.
3. **Start fast, land softly.** Use `--ease-out` for anything answering the user. Never `linear` or `ease-in` for something that appears; both feel slow to respond.
4. **Leave faster than you arrive.** The user has already decided.
5. **Move a little.** 3 to 8 px and scale 0.96 to 0.98. Long slides and scale from 0 look cheap.
6. **Grow from the source.** Set `--origin` so a menu opens from its button. Dialogs open from the center.
7. **Animate `translate`, `scale`, and `opacity`.** Width, height, top, and margin make the browser lay out the page on every frame. `m-fold` is the one exception, for short content.
8. **Allow interruption.** Use transitions, not keyframes, for anything the user can toggle. A transition turns around halfway; a keyframe animation jumps.
9. **Keep frequent actions quiet.** Things done hundreds of times a day, such as typing, keyboard shortcuts, and moving through a list, get no animation or a very short one.
10. **Never make the user wait.** Input works and focus moves at once, while the movement plays.

## Leave these out

- Fade-and-slide-up on every section while scrolling
- Every card lifting on hover, especially cards that cannot be clicked
- Looping decoration: floating shapes, bouncing arrows, pulsing buttons
- `transition: all`, which animates things you did not intend
- Bouncy springs in serious tools; keep them for playful products and small elements
- Numbers counting up from zero on each visit
- Scroll hijacking

One planned moment per page is enough. The rest of the motion answers the user.

## Reduced motion

Some people get dizzy or sick from movement. `motion.css` handles it in the tokens: distances and scales become zero, travel becomes instant, and short fades stay. If you write a new movement, build it from the tokens and it follows along. In JavaScript, check `reducedMotion()` first. Autoplaying motion longer than 5 seconds also needs a pause control.

## When something feels wrong

| Feels | Likely cause | Fix |
|---|---|---|
| Slow | Too long, or a slow start | Cut to 160-220 ms, use `--ease-out` |
| Stiff | Color or state changes instantly | Add a 140 ms color fade and `m-press` |
| Cheap | Large distance, scale from 0, or bounce | Use the token distances |
| Jumpy | Layout moves, or the loading state has another size | Reserve the space, use `translate` |
| Stutters | Animating layout, large blur, or large shadow | Animate `translate`, `scale`, `opacity` only |
| Vanishes abruptly | Removed from the page before its exit | `leave()`, or `allow-discrete` for `display` |
| Plays again and again | Component remounts or an unstable key | Stable keys; play entrances once |
