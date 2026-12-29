# Component markup

Copy the markup and change the content. Classes starting with `m-` add movement and need the `ui-motion` skill; without it they do nothing.

In React, wrap each one in a component once and reuse it. Attribute names change to `className`, `htmlFor`, `popoverTarget`, and `aria-busy={pending}`.

## Tailwind CSS v4

Import the files into layers so utilities can still override them:

```css
@import "tailwindcss";
@import "./tokens.css" layer(base);
@import "./components.css" layer(components);

@theme inline {
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-subtle: var(--subtle);
  --color-ink: var(--ink);
  --color-muted: var(--muted);
  --color-line: var(--line);
  --color-accent: var(--accent);
}
```

Then use `bg-surface text-muted border-line`. The token names `--text-sm` to `--text-2xl` replace Tailwind's own values on purpose, so `text-lg` follows the scale here.

## Button

```html
<button class="ui-btn m-press" data-variant="primary" type="submit"><span>Save changes</span></button>
<button class="ui-btn m-press" data-variant="secondary" type="button"><span>Export</span></button>
<button class="ui-btn m-press" type="button"><span>Cancel</span></button>
<button class="ui-btn m-press" data-icon-only type="button" aria-label="Close"><svg>...</svg></button>
```

- Variants: `primary`, `secondary`, `danger`, or none for a quiet button. Sizes: default or `data-size="sm"`.
- Loading: set `aria-busy="true"` and ignore clicks. The width does not change. Always wrap the label in a `<span>`, or it stays visible under the spinner.
- Going to another page is a link: `<a class="ui-btn" href="...">`.

## Field

```html
<div class="ui-field">
  <label for="email">Email</label>
  <input class="ui-input" id="email" type="email" autocomplete="email" aria-describedby="email-note" />
  <p class="ui-hint" id="email-note">We send the receipt here.</p>
</div>
```

For an error, set `aria-invalid="true"` on the input, change the note's class to `ui-error`, and replace its text. The note keeps its place, so the form does not jump. `<select>` and `<textarea>` use `ui-input` too.

## Segmented control

```html
<fieldset class="ui-segmented m-thumb" style="--count: 3">
  <legend class="sr-only">Time range</legend>
  <label><input type="radio" name="view" value="day" checked />Day</label>
  <label><input type="radio" name="view" value="week" />Week</label>
  <label><input type="radio" name="view" value="month" />Month</label>
</fieldset>
```

For two to five short options. `--count` must match the number of labels. Use a select for more options, and links styled as tabs for separate pages.

## Theme switch

```html
<button class="ui-btn m-press" data-icon-only type="button" id="theme" aria-label="Dark mode" aria-pressed="false"><!-- moon icon --></button>
```

```js
const root = document.documentElement;
const button = document.querySelector("#theme");
const isDark = () => (root.dataset.theme ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark";
button.setAttribute("aria-pressed", isDark());
button.addEventListener("click", () => {
  root.dataset.theme = isDark() ? "light" : "dark";
  button.setAttribute("aria-pressed", isDark());
  try { localStorage.setItem("theme", root.dataset.theme); } catch { /* storage blocked */ }
});
```

Use an icon, not words, so the header still fits on a phone. Put this in `<head>`, before the styles, so the saved choice applies without a flash:

```html
<script>try { const t = localStorage.getItem("theme"); if (t) document.documentElement.dataset.theme = t; } catch {}</script>
```

## Badge

```html
<span class="ui-badge" data-tone="success">Paid</span>
```

Tones: `accent`, `success`, `warning`, `danger`, or none. The word carries the meaning, not only the color.

## Panel and table

```html
<section class="ui-panel" aria-labelledby="orders">
  <h2 id="orders">Orders</h2>
  <div class="ui-table-wrap">
    <table class="ui-table">
      <thead><tr><th>Customer</th><th class="num">Total</th></tr></thead>
      <tbody><tr><td><a href="/orders/1042">Rina Halim</a></td><td class="num">1,240.00</td></tr></tbody>
    </table>
  </div>
</section>
```

Use a panel only when a group needs its own surface. A heading and space are often enough. Never put a panel inside a panel.

## Band

```html
<section class="ui-band full"><div class="inner">...</div></section>
```

One section in the dark palette breaks up a long, light page. Use it once, for the part people should remember, such as opening hours, the main proof, or the last call to action. All components inside adapt by themselves. Give the inner element the same width as the rest of the page.

## Menu

```html
<button class="ui-btn m-press" data-icon-only type="button" popovertarget="row-menu" aria-label="Actions for order 1042"><svg>...</svg></button>
<div class="ui-menu m-pop" id="row-menu" popover>
  <button type="button">Duplicate</button>
  <hr />
  <button type="button" data-danger>Delete</button>
</div>
```

The browser handles opening, Escape, clicking outside, and the top layer. Positioning next to the button uses CSS anchor positioning; browsers without it show the menu centered, so use the project's menu component if older browsers matter.

## Dialog

```html
<dialog class="ui-dialog m-dialog" id="edit" aria-labelledby="edit-title">
  <h2 id="edit-title">Edit customer</h2>
  <form>
    <!-- fields -->
    <div class="ui-dialog-actions">
      <button class="ui-btn m-press" type="button"><span>Cancel</span></button>
      <button class="ui-btn m-press" type="submit" data-variant="primary"><span>Save changes</span></button>
    </div>
  </form>
</dialog>
```

Open with `showModal()` and close with `close()`, never by adding the `open` attribute: only `showModal()` traps focus and blocks the page behind. In React, call them from an effect or event handler through a ref.

Never set `display` on a dialog or popover itself, only on `dialog[open]` or `:popover-open`. Otherwise it stays on the page while closed, and an invisible one swallows clicks.

Do not close a form dialog on a click outside: one slip erases what the person typed. Escape also closes a dialog, so keep the values until the form is sent instead of resetting it in the `close` event.

## Toast

```html
<div class="ui-toasts" role="status">
  <div class="ui-toast m-item"><span>Order archived</span><button class="ui-btn" data-size="sm" type="button"><span>Undo</span></button></div>
</div>
```

Keep the `ui-toasts` container in the page from the start so screen readers announce what is added. Show for about 6 seconds, pause on hover, and keep errors in the page instead.

## Empty and loading

```html
<div class="ui-empty">
  <h3>No firings planned</h3>
  <p>Schedule one and it appears here with its start time and peak.</p>
  <button class="ui-btn m-press" data-variant="primary" type="button"><span>Schedule firing</span></button>
</div>

<div class="ui-skeleton m-pulse" style="height: 1rem; width: 12rem" aria-hidden="true"></div>
```

A skeleton has the size of the real content. Skip it when loading usually takes under about 300 ms.
