# A focal visual without stock photos

A public page needs something to look at besides text. Without it, even tidy work looks unfinished. Use the best option you really have:

1. **The user's own photo or product screenshot,** shown large.
2. **The product itself:** a working piece of the interface, a real chart, or a live value.
3. **A drawing of one object from the subject,** made in SVG as described below.
4. **Type as the image:** one word, number, or price at 8 rem or more, set tightly, cropped by the edge if it still reads well.

Do not fill the space with gradient blobs, abstract waves, or an icon in a circle. Do not present a drawing as a photo of the real place or product.

## Draw one object in SVG

1. **Pick the object** people in this trade touch every day. Prefer simple geometry seen straight on: a wheel, plate, dial, record, jar, key, loaf, lens, leaf.
2. **Go large.** It fills 40 to 50% of the hero's width. Letting 10 to 25% run off the edge often looks more confident than a small centered object.
3. **Use three line weights:** a heavy outline, a medium inner shape, and fine detail. Equal weights look like an icon blown up.
4. **Use tokens for color:** `--ink` for the mass, `--line-control` for fine detail, and `--accent` for one part only.
5. **Add real detail.** Repetition gives richness cheaply: ticks, spokes, teeth, seeds, threads. Aim for at least three kinds of parts.
6. **Label it if that helps.** Two or three short labels with thin lines turn a decoration into information, such as part names or a real measurement.

Repeating parts around a circle needs no script. `pathLength` sets how many units the circle has, and the dash pattern draws one mark per unit:

```html
<svg class="visual" viewBox="0 0 400 400" fill="none" aria-hidden="true">
  <!-- heavy mass -->
  <circle cx="200" cy="200" r="180" stroke="var(--ink)" stroke-width="16" />
  <!-- 60 fine ticks: 0.12 drawn, 0.88 gap -->
  <circle cx="200" cy="200" r="158" stroke="var(--line-control)" stroke-width="14" pathLength="60" stroke-dasharray="0.12 0.88" />
  <!-- 12 strong ticks -->
  <circle cx="200" cy="200" r="154" stroke="var(--ink)" stroke-width="22" pathLength="12" stroke-dasharray="0.06 0.94" />
  <!-- one accent part -->
  <path d="M200 200 292 118" stroke="var(--accent)" stroke-width="7" stroke-linecap="round" />
  <circle cx="200" cy="200" r="13" fill="var(--accent)" />
</svg>
```

For other repeated parts, draw one in `<defs>` and place copies with `<use href="#part" transform="rotate(30 200 200)" />`.

## Place it

```css
.hero { display: grid; gap: 2rem; align-items: center; overflow: clip; }
.visual { width: 100%; height: auto; }
@media (min-width: 56rem) {
  .hero { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); }
  .hero .visual { width: 118%; max-width: none; } /* runs off the edge */
}
```

On phones, put it below the main action and limit its height to about 16 rem, so the action stays on the first screen.

## Movement

One quiet movement at most: draw the main line once with `m-draw`, or turn or shift the object slightly when it answers the user, such as a filter choice. No endless spinning.

## Check

Look at a screenshot and ask:

- Would someone name the object without help?
- Does it have thick, medium, and fine parts?
- Does it still look right in dark mode?

If the drawing is unconvincing after two attempts, use option 4. Bold type beats a clumsy drawing.
