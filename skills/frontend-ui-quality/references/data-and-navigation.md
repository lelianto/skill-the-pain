# Tables, dashboards, and navigation

## G. Tables and dashboards

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 27 | Filters disappear after going back | Filters only in `useState` | Keep filters, sorting, and page in the URL |
| 28 | No "Clear all filters" | Filters must be reset one by one | A single reset button |
| 29 | "Select all" selects only the visible page | Selection based on rendered rows | State how many are selected and offer to select all results |
| 30 | Header disappears while scrolling | `<th>` without `sticky` | Sticky header |
| 31 | Name column scrolls away | Wide table without a frozen column | Freeze the first column |
| 32 | Horizontal scroll resets after sorting or filtering | Table replaced by a spinner, then rendered again | Keep the scroll position when data updates |
| 33 | Left-aligned numbers, mixed formats | `toString()` or manual formatting | Right-align, `tabular-nums`, one number format |

Filters in the URL (27, 28):

```ts
function setFilter(key: string, value: string | null) {
  const params = new URLSearchParams(location.search);
  if (value) params.set(key, value);
  else params.delete(key);
  params.delete("page"); // the results changed, so start again from page 1
  router.replace(`${location.pathname}?${params}`);
}
```

- `replace` suits small changes such as typing a search, so Back does not step through every letter. `push` suits moving between result pages.
- Validate values from the URL before using them; users can edit them.
- Do not put personal data or tokens in the URL.

Select all (29): show "25 rows on this page selected. Select all 1,240 results". When the user selects all results, send the filters to the server rather than the IDs on screen, and state the count again before a bulk action.

Frozen header and column (30, 31, 33):

```css
.table-wrap { overflow: auto; max-height: 70vh; }
.table th { position: sticky; top: 0; z-index: 2; background: var(--surface); }
.table :is(th, td):first-child { position: sticky; left: 0; z-index: 1; background: var(--surface); }
.table th:first-child { z-index: 3; }
.table .number { text-align: right; font-variant-numeric: tabular-nums; }
```

- `sticky` attaches to the nearest ancestor with `overflow`. If it does not work, check the ancestors first.
- Frozen cells need a solid background, or other content shows through behind them.
- For 32, keep the old table mounted while loading (dimmed with an indicator, for example) and do not change the `key` of the scroll container.
- Format numbers with `Intl.NumberFormat` and the app's locale in one shared function.

## H. Navigation

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 34 | Ctrl+click does not open a new tab | `<div onClick={() => router.push(...)}>` | `<a href>` or the router's `Link` component |
| 35 | Scroll position is lost after Back | `scrollTo(0, 0)` on every route change | Enable scroll restoration in the router |
| 36 | Refresh returns to the first tab or step | `useState(0)` for tabs | Keep the active tab or step in the URL |
| 37 | Same browser tab title everywhere | `<title>` only in the layout | A unique title per page |
| 38 | Browser shortcuts hijacked | `preventDefault` for Ctrl+F, Ctrl+P, and similar | Do not override standard shortcuts |

- The rule for 34: going to a page uses a link, performing an action uses a `<button>`.
- Clickable table rows: make the name in the first column a real link. Wrapping a `<tr>` in an `<a>` is not valid HTML.
- If you must handle link clicks yourself, leave clicks with a modifier key to the browser:

```ts
if (event.defaultPrevented || event.button !== 0 ||
    event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
```

- Scroll restoration (35) fails when the list is still empty as the page reappears. Cache the data so the page height is already right.
- In a wizard (36), the URL holds the step while the input is saved as a draft. Do not let users into a step whose requirements are not met.
- Title format (37): most specific part first, for example `Order 1042 - App Name`.
- Single-letter shortcuts (38) must not fire while the user is typing in an input.
