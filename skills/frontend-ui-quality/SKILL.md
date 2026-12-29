---
name: frontend-ui-quality
description: Prevents and fixes the UI problems users complain about most, covering native browser controls, forms, modals, toasts, data tables, navigation, login and OTP, layout shift, mobile, and accessibility. Use whenever building, changing, fixing, or reviewing any web UI (React, Vue, Svelte, Next.js, plain HTML/CSS), including when the user only says "build a form", "make an admin page", "add a modal", "the button does nothing", "filters disappear when I go back", or "clean up the UI", and even if they never mention UX quality. Not for APIs, databases, or server logic; use backend-api-quality for those.
---

# Frontend UI Quality

A UI often looks finished in a demo and then lets people down in use: input disappears, buttons stay silent, Ctrl+click breaks. This skill collects problems like these, each with a fix. Issue numbers are the same in every file, so use them when reporting.

## Choose a mode

- **Building or changing UI:** apply the relevant rules from the start, then run the quick tests below on the parts you touched.
- **Review or audit:** read the code, compare it with the references, and report using the format at the end. Do not change code unless asked.
- **Fixing a complaint:** find the root cause, fix it, then check whether other components share the same pattern.

## Steps

1. Identify the existing stack, base components, and styles. Reuse the project's components and libraries; adding a new library for one dropdown is rarely worth it.
2. Read only the references that match the work:

| Working on | Read | Issues |
|---|---|---|
| Dropdowns, date pickers, native dialogs, forms, login, OTP | [references/components-and-forms.md](references/components-and-forms.md) | 1-11, 39-41 |
| Buttons, loading, modals, toasts | [references/feedback-and-overlays.md](references/feedback-and-overlays.md) | 12-14, 18-26 |
| Tables, filters, dashboards, links, routing | [references/data-and-navigation.md](references/data-and-navigation.md) | 27-38 |
| Layout, mobile, contrast, labels | [references/layout-and-accessibility.md](references/layout-and-accessibility.md) | 15-17, 42-44 |
| Where a claim or number comes from | [references/sources.md](references/sources.md) | - |

3. When a problem repeats, fix it in the base component rather than on each page.
4. Test in a browser when one is available. If not, say what remains untested.

## Check these first

These issues make people lose work or get stuck:

| No. | Problem | Expected behavior |
|---|---|---|
| 12 | Clicking a button does nothing visible | Loading is visible, double submission is prevented, the result is shown |
| 6 | Button disabled without a reason | Button stays active and points out missing fields, or the requirement is written down |
| 7 | Errors appear only after submit | Each field is validated once the user finishes it |
| 18 | Clicking outside a modal erases input | A modal with input does not simply close |
| 27 | Filters disappear after going back | Filters, sorting, and page are in the URL |
| 34 | Ctrl+click does not open a new tab | Navigation uses `<a href>` |
| 39 | OTP cannot be pasted | One input with `autocomplete="one-time-code"` |

## Principles for cases not listed

- **Do not lose the user's work.** Input, filters, scroll position, and the current step should survive (18, 19, 27, 35, 36).
- **Do not break the browser.** Back, new tabs, paste, find, and password managers should keep working (20, 34, 38, 39, 40).
- **Do not stay silent.** Every action shows that it is in progress, succeeded, or failed (12, 24, 29).

Native controls are not always wrong. A native `<select>` is often nicer on a phone, and a custom component without keyboard support is worse than the native one. Replace a control only when the replacement is equally accessible.

## Quick tests

- [ ] Click save twice quickly: only one request is sent (12)
- [ ] Go offline and save: the error is clear and the input is still there (12, 25)
- [ ] Fill in a modal, click outside, then select text until the cursor leaves the modal: the input is still there (18, 19)
- [ ] Set filters, open a detail page, press Back: filters and scroll position return (27, 35)
- [ ] Ctrl+click every link and table row that opens a page: a new tab opens (34)
- [ ] Complete the main flow with only a keyboard: focus is visible and nothing is skipped (1, 13)
- [ ] Try empty data, very long text, and a slow network (14)
- [ ] Open at 375 px wide: the page has no horizontal scroll (17)
- [ ] Paste an OTP and fill in the login form with a password manager (39, 40)

## Review report format

Sort by impact, highest first. Report only what you actually found in the code; skip issues that do not apply.

```markdown
## UI review results

| Priority | No. | Location | User impact | Fix |
|---|---|---|---|---|
| High | 18 | src/EditModal.tsx:42 | Input is lost when clicking outside | Block closing while the form has changes |

**Not confirmed:** anything that needs testing in a browser or on a phone.
```
