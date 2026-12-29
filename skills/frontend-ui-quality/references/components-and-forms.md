# Native controls, forms, and login

Examples use HTML and React. Adapt them to the project's stack.

## A. Native browser controls

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 1 | Dropdown arrow is jammed against the right edge, option list looks flat | Unstyled `<select>` | At minimum `appearance: none`, a custom icon, and `padding-right`. For a custom option list, use a component with keyboard support |
| 2 | Native `alert()` popups | `alert(` | Inline message, modal, or toast, depending on importance |
| 3 | Date picker is hard to use and inconsistent | `type="date"` in an important flow | An accessible component; test time zones and date ranges |
| 4 | Native `confirm()` and `prompt()` dialogs | `confirm(`, `prompt(` | Confirmation modal, or an action that can be undone |
| 5 | Native file input, checkbox, scrollbar, and validation messages clash with the app | `required` without a custom message | Match the app's style and write validation messages in the app's language |

Minimum styling for `<select>` (1):

```css
.select {
  appearance: none;
  padding: 0.5rem 2.5rem 0.5rem 0.75rem;
  background: url("/icons/chevron-down.svg") no-repeat right 0.75rem center / 1rem;
}
```

- Ready-made components: Radix UI, React Aria, or shadcn/ui. Check first whether the project already has one.
- A custom dropdown must open, select, and close with Tab, arrow keys, Enter, and Escape. On phones, a native `<select>` is often nicer.
- Store dates without a time, such as a birth date, as `YYYY-MM-DD`. `new Date("2026-01-05")` is read as UTC, so it can display as the 4th in time zones west of UTC (3).
- For reversible actions, an "Undo" button beats a confirmation that people learn to click without reading (4).

## B. Forms

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 6 | Button disabled without explanation | `disabled={!isValid}` | Keep it active and point out missing fields, or state the requirement |
| 7 | Errors appear only after submit | Validation only in `onSubmit` | Inline validation once a field is finished |
| 8 | Errors appear while still typing | Validation on every `onChange` | Wait for `blur`; once an error shows, clear it as soon as the input is valid |
| 9 | Placeholder used as a label | `placeholder` without `<label>` | Label always visible above the input |
| 10 | Wrong phone keyboard | `type="text"` everywhere | Set `type` and `inputmode` |
| 11 | Birth year list starts at the current year | Dropdown with 100 years | Typed inputs for day, month, and year |

Validation timing that satisfies both 7 and 8:

1. The user types for the first time: stay quiet.
2. The user leaves the field: validate, and show an error if it is wrong. An empty field that was only passed through does not need an error yet.
3. The user corrects a field with an error: validate on every keystroke and clear the error as soon as it is valid.
4. Submit: validate everything, then move focus to the first invalid field.

A field with a connected label and error (7, 9, 43):

```tsx
<div className="field">
  <label htmlFor="email">Email</label>
  <input
    id="email"
    name="email"
    type="email"
    autoComplete="email"
    aria-invalid={Boolean(error)}
    aria-describedby={error ? "email-error" : undefined}
  />
  {error && <p id="email-error">{error}</p>}
</div>
```

Use `noValidate` on the `<form>` when showing your own messages, so the browser's popups do not appear as well (5).

| Input | Attributes (10) |
|---|---|
| Email | `type="email"` |
| Phone | `type="tel"` |
| Numeric code | `type="text" inputmode="numeric"` |
| Decimal amount | `type="text" inputmode="decimal"` |

Avoid `type="number"` for codes, card numbers, or ID numbers: leading zeros can be lost and scrolling can change the value.

## I. Login

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 39 | Split OTP boxes that cannot be pasted into | Six `<input maxlength="1">` | One input with `autocomplete="one-time-code"` |
| 40 | Password manager fails or paste is blocked | `onPaste` with `preventDefault`, inputs outside a `<form>` | A `<form>` with correct `autocomplete`; do not reformat on every keystroke |
| 41 | Password rules are too strict | Regex requiring symbols, short `maxlength` | Fewer composition rules; support long passwords |

```html
<form method="post" action="/login">
  <label for="username">Email</label>
  <input id="username" name="username" type="email" autocomplete="username" />

  <label for="password">Password</label>
  <input id="password" name="password" type="password" autocomplete="current-password" />

  <button type="submit">Sign in</button>
</form>

<label for="otp">Verification code</label>
<input id="otp" name="otp" type="text" inputmode="numeric" autocomplete="one-time-code" />
```

- Sign-up and change-password forms use `autocomplete="new-password"`.
- Strip spaces and hyphens from the OTP on submit, and do not set a `maxlength` that cuts off a pasted value such as `123 456`.
- The six-box look is still possible with CSS on top of a single input.
- Show the remaining password requirements before the user types, not after a failure. The server must enforce the same limits.
