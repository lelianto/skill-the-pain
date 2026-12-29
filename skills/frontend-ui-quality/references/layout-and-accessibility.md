# Layout, mobile, and accessibility

## D. Layout and interaction

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 15 | Layout shifts while loading | `<img>` without dimensions, a small spinner replaced by tall content | Set `width` and `height`; reserve space for late content |
| 16 | Filters freeze the page on every selection | The whole page is blocked while loading | Load in the background, or provide an "Apply" button |
| 17 | Neglected mobile version | Fixed px widths, actions only on hover | Test on a real phone; check touch targets and layout width |

Images without layout shift (15):

```html
<img src="/product.jpg" alt="Cream canvas bag" width="800" height="600" />
```

```css
img { max-width: 100%; height: auto; }
```

- A skeleton should be as tall as the final content. Reserve space for late banners from the start, or show them as an overlay.
- For 16, delay text search by about 300 ms and cancel old requests, so old results do not overwrite new ones. An "Apply" button suits slow queries or users who usually pick many filters.
- For 17:
  - A comfortable touch target is about 44 x 44 px; WCAG 2.2 level AA requires at least 24 x 24 px, with some exceptions.
  - Use an input font size of at least 16 px, because Safari on iPhone zooms the page when it is smaller.
  - Use `100dvh`, not `100vh`, for full-screen height.
  - Every action revealed on hover needs another way to reach it on a touch screen.
  - Browser emulation helps but does not replace a real phone. Say so if nothing was tested on a real device.

## J. Readability and accessibility

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 42 | Text is too pale | Light gray on white | Contrast of at least 4.5:1 for normal text |
| 43 | Input without a label | `<input>` without `<label>` | Connect a `<label>` to every input |
| 44 | Icon button without a name | `<button><Icon /></button>` | Add text or an `aria-label` |

```tsx
<button type="button" aria-label="Delete Canvas bag">
  <TrashIcon aria-hidden="true" />
</button>
```

- Measure contrast with a tool (DevTools, axe, or Lighthouse), not by eye. Large text and component boundaries may use 3:1. Check dark mode and text over images too.
- A search field designed without a visible label still needs an `aria-label`. For regular forms, use a visible label (9).
- A button's name describes the action and its object. "Delete Canvas bag" is more useful than twenty buttons named "Delete".
- Color alone is not enough to mark an error or status; add text or an icon.
- Automated tools find only some problems. Still try the main flow with a keyboard.
