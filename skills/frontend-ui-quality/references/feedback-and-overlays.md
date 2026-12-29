# States, modals, and toasts

## C. States and feedback

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 12 | Clicking a button does nothing visible | Async handler without a loading state or `catch` | Show loading, prevent double submission, then show success or failure |
| 13 | Missing hover, focus, active, and disabled states | `outline: none` without a replacement | Define every state in the base component |
| 14 | Looks good only with sample data | No branch for empty or error | Test long text, empty data, slow connections, and errors |

Submit pattern (12):

```tsx
const inFlight = useRef(false);
const [pending, setPending] = useState(false);
const [error, setError] = useState<string | null>(null);

async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  if (inFlight.current) return; // React state may not have updated by the second click
  inFlight.current = true;
  setPending(true);
  setError(null);
  try {
    await save(new FormData(event.currentTarget));
    onSaved();
  } catch {
    setError("Could not save. Your input is still here, please try again.");
  } finally {
    inFlight.current = false;
    setPending(false);
  }
}
```

- If the project already uses a form or data library (React Hook Form, TanStack Query, server actions), use its pending state.
- UI protection is not enough for payments or orders. The server still needs an idempotency key, because the network can resend a request.
- `fetch` does not throw on 4xx and 5xx statuses. Check `response.ok`.

A safe focus state (13):

```css
.button:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
```

Every data view has four states (14): loading, empty (explain what the user can do), error (with a retry button), and filled. Distinguish "no data yet" from "nothing matches the filters".

## E. Modals

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 18 | Clicking outside loses input | `onClick={onClose}` on a form overlay | Disable auto-close when there is input, or save a draft |
| 19 | Closes while selecting text | Overlay relies on `onClick` alone | Close only when the click starts and ends outside |
| 20 | Back button does not close the modal | Modal state only in memory | Back closes the overlay first |
| 21 | Old data flashes in an edit modal | Form state not reset when the item changes | Clear the state; show loading |
| 22 | Modal inside a modal, scroll inside a scroll | Nested modal components | Move it to its own page |
| 23 | Page behind the modal scrolls | No scroll lock | Lock page scroll; `overscroll-behavior: contain` |

A safe overlay (18, 19):

```tsx
const startedOutside = useRef(false);

function requestClose() {
  if (isDirty) setAskDiscard(true); // show "Discard changes?" inside this modal
  else onClose();
}

<div
  className="overlay"
  onPointerDown={(e) => { startedOutside.current = e.target === e.currentTarget; }}
  onClick={(e) => {
    if (startedOutside.current && e.target === e.currentTarget) requestClose();
  }}
>
  <div role="dialog" aria-modal="true" aria-labelledby="modal-title">...</div>
</div>
```

- Escape and the X button must go through the same `requestClose`. Otherwise input can still be lost another way.
- Prefer `<dialog>` with `showModal()` or the project's dialog component, since focus handling is built in. A hand-made overlay must trap focus and return it to the button that opened it.
- For 20, the simplest approach is to put the modal in the URL, for example `?edit=42`. Opening it adds a history entry, so Back closes it automatically. If there is input, Back needs a confirmation too.
- For 21, `key={item.id}` on a React form resets its state when the item changes. Also ignore old responses that arrive late (`AbortController`).

```css
html:has(dialog[open]) { overflow: hidden; }
dialog { overscroll-behavior: contain; }
```

## F. Toasts

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 24 | Message disappears before it can be read | Short duration for long text | Extend it, add a close button, or provide a notification history |
| 25 | Important errors shown only in a toast | `toast.error` in a form's `catch` | Persistent error near its source |
| 26 | Covers buttons or piles up | No limit on the number shown | Adjust the position and limit how many are shown |

| Message type | Where it goes |
|---|---|
| Invalid field | Below the field |
| Save failed | Persistent, near the button or at the top of the form |
| Success, nothing left to do | Toast |
| Dangerous action | Confirmation modal or an undo button |

- Pause the timer while the toast is hovered or focused.
- Any button that exists only in a toast, including "Undo", needs another way to reach it, because a toast can be missed.
- Add `role="status"` to ordinary messages so screen readers announce them.
