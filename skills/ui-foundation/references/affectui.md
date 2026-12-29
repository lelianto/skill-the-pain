# Ready-made React components from affectUI

[affectUI](https://www.affectui.com) is a React 19 library by Florian Höller. Its free items are MIT-licensed: each is one `.tsx` file with its styles inside, no animation library, with dark mode and reduced motion included. Install one when the project uses React 19 and needs a component the base set does not cover. This beats asking a small model to write a date picker from scratch.

## Install

Tell the user which item you want to add and get their OK, since it brings third-party code into the project. Then:

```bash
npx shadcn@latest add https://www.affectui.com/r/date-picker.json
```

The file lands in `components/ui`. Read it before use, keep its styles and motion, and change only content and props. Keep the copyright and license notice with any copied source.

## Free items

| Need | Names for the URL |
|---|---|
| Inputs | `button` `icon-button` `text-field` `text-area` `form-field` `number-input` `otp-input` `select` `checkbox` `switch` `segmented-control` `toggle-group` `tag-input` `date-picker` `time-picker` `color-picker` `rating` |
| Overlays and menus | `dialog` `popover` `tooltip` `hover-card` `dropdown-menu` `context-menu` `profile-menu` `filter-menu` |
| Display | `avatar` `badge` `card` `code-block` `kbd` `separator` `skeleton` `spinner` `tree-view` `scroll-area` `resizable` `progress-tracker` `empty-state` |
| Navigation and feedback | `breadcrumb` `pagination` `notification-stack` `tips-panel` |
| AI products and collaboration | `tool-call-card` `thinking-loader` `message-actions` `decision-inbox` `change-summary` `smart-recommendation` `email-draft` `comment-thread` `reaction-bar` |
| Page blocks | `logo-marquee` `testimonial-wall` |

Many also have a flatter style under the same name with `-clean` added, for example `button-clean`. Pick one style and use it throughout.

If the registry answers 401, the item is part of the paid version. Tell the user instead of looking for a copy elsewhere.

## Match it to this foundation

The components read `--aui-*` variables. Map them once so everything shares one look:

```css
:root {
  --aui-ink: var(--ink);
  --aui-muted: var(--muted);
  --aui-surface: var(--surface);
  --aui-subtle: var(--subtle);
  --aui-border: var(--line);
  --aui-blue: var(--accent);
  --aui-danger: var(--danger);
  --aui-focus: var(--accent);
  --aui-radius-sm: var(--r-sm);
  --aui-radius: var(--r-md);
  --aui-radius-lg: var(--r-lg);
}
```

Check the result in both light and dark: not every color in a component comes from these variables. Details are in the [theming docs](https://www.affectui.com/docs/theming).
