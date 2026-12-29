# Motion recipes

All of these need `motion.css`. The ones that import a function also need `motion.js`.

## Contents

1. Menu and dialog
2. Added and removed items
3. Lists that reorder
4. Accordion
5. Text that changes
6. First view
7. Loading to content
8. Page transitions
9. With a motion library

## 1. Menu and dialog

```html
<button popovertarget="menu" type="button">Options</button>
<div class="m-pop" id="menu" popover style="--origin: top left">...</div>

<dialog class="m-dialog" id="edit">...</dialog>
```

`--origin` is the corner nearest the button. Open the dialog with `showModal()`. The exit works because `display` and `overlay` are part of the transition with `allow-discrete`. Browsers without `@starting-style` simply show the layer without movement.

In React, keep the `<dialog>` mounted and control it. Rendering it with `{open && <dialog>}` removes it before the exit can play:

```tsx
const ref = useRef<HTMLDialogElement>(null);
useEffect(() => {
  const dialog = ref.current;
  if (!dialog) return;
  if (open && !dialog.open) dialog.showModal();
  if (!open && dialog.open) dialog.close();
}, [open]);

return <dialog ref={ref} className="m-dialog" onClose={onClose}>{children}</dialog>;
```

`onClose` also runs when the user presses Escape, so the state stays in step.

## 2. Added and removed items

```js
import { leave } from "./motion.js";

const toast = document.createElement("div");
toast.className = "m-item";
toast.textContent = "Order archived";
container.append(toast);            // enters by itself
setTimeout(() => leave(toast), 6000); // exits, then is removed
```

In React the state owns the element, so mark it first and drop it after the transition:

```tsx
<div
  className="m-item"
  data-leaving={item.leaving ? "" : undefined}
  onTransitionEnd={(e) => {
    if (item.leaving && e.target === e.currentTarget && e.propertyName === "opacity") remove(item.id);
  }}
>
  {item.text}
</div>
```

`opacity` fades with reduced motion too, so the event always arrives.

## 3. Lists that reorder

```js
import { glide } from "./motion.js";

glide(list, () => {
  for (const row of sortedRows) list.append(row); // moves existing rows
});
```

In React, the change must reach the page before `glide` measures it:

```tsx
import { flushSync } from "react-dom";

const onSort = () => glide(listRef.current!, () => flushSync(() => setSort("name")));
```

Use the item's id as `key`, never the index. Skip `glide` for more than about 100 visible rows.

## 4. Accordion

```html
<button type="button" aria-expanded="false" aria-controls="faq-1">
  How long does delivery take?
  <svg class="m-chevron" aria-hidden="true">...</svg>
</button>
<div class="m-fold" id="faq-1"><div>Two to four days.</div></div>
```

```js
button.addEventListener("click", () => {
  const open = button.getAttribute("aria-expanded") !== "true";
  button.setAttribute("aria-expanded", String(open));
  panel.toggleAttribute("data-open", open);
});
```

`m-fold` needs exactly one child. Put padding on an element inside that child, or a strip stays visible when closed. Closed content is hidden from the keyboard too.

## 5. Text that changes

```js
import { swapText } from "./motion.js";

await navigator.clipboard.writeText(code);
swapText(label, "Copied");
setTimeout(() => swapText(label, "Copy"), 2000);
```

Give the button a fixed `min-width` so its size does not change. For a live number, use `tabular-nums` and update it in place.

In React, a changed `key` remounts the text and replays the entrance: `<span key={label} className="m-enter">{label}</span>`.

## 6. First view

```html
<header class="m-enter">...</header>
<section class="m-enter" style="--i: 1">...</section>
<section class="m-enter" style="--i: 2">...</section>
```

Use it on the main blocks of the first screen only. Do not hide content until a script runs: if the script fails, the page stays empty.

## 7. Loading to content

Keep one container and swap what is inside, so nothing jumps:

```tsx
<div style={{ minHeight: 240 }} aria-busy={loading}>
  {loading ? <OrdersSkeleton /> : <Orders className="m-enter" rows={rows} />}
</div>
```

`OrdersSkeleton` uses `ui-skeleton m-pulse` blocks with the size of real rows. Wait about 300 ms before showing it, so fast responses do not flash.

## 8. Page transitions

For a site with normal page loads, this is all it takes:

```css
@view-transition { navigation: auto; }
::view-transition-old(root), ::view-transition-new(root) { animation-duration: 200ms; }
@media (prefers-reduced-motion: reduce) { @view-transition { navigation: none; } }
```

To let an image travel from a list to its detail page, give both the same unique `view-transition-name`. In a single-page app, wrap the update:

```js
if (!document.startViewTransition || reducedMotion()) update();
else document.startViewTransition(update);
```

Check whether the router has its own support before adding this.

## 9. With a motion library

If the project already uses Motion (formerly Framer Motion), keep it and carry over the same values:

```tsx
<MotionConfig reducedMotion="user" transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
  <AnimatePresence initial={false}>
    {open && (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 6, transition: { duration: 0.16 } }}
      />
    )}
  </AnimatePresence>
</MotionConfig>
```

A library is worth adding for dragging, gestures, or shared elements across complex layouts, not for menus and fades.

## Reference

The timing ranges were checked against the free, MIT-licensed components of [affectUI](https://github.com/flohoeller/affectui) by Florian Höller, which mostly use 120-320 ms, 3-8 px of travel, and one shared ease-out curve. The code here was written separately and does not copy its source.
