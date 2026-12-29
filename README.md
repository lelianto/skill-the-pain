# skill-the-pain

> Skills that stop AI from shipping sloppy UI and APIs. Real-world pain points, each with a fix.

Skills for AI coding agents such as Claude Code, written so that smaller, cheaper models can follow them too: ready-to-copy files, exact values, and scripts that check the result instead of advice to "make it beautiful". Install one or all.

![Demo page: a pottery kiln at 1,240 degrees, with glazed pots, bent cones, and the temperature curve](demo/preview-light.png)

The [demo page](demo/index.html) was built by Claude Haiku, a small and inexpensive model, using these skills. A larger model wrote the brief, tested the result, and sent back problems for Haiku to fix. Press Play to watch a firing, or drag along the curve: the kiln glows, the glaze melts, and the cones bend at their temperatures. It is plain HTML, CSS, and JavaScript, with no framework or animation library. To try the motion, deploy it to Vercel or run it locally:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Flelianto%2Fskill-the-pain)

```bash
node demo/build.mjs
npx serve dist
```

| Skill | Use it for | What it brings |
|---|---|---|
| [ui-foundation](skills/ui-foundation/SKILL.md) | A polished, distinctive look | Tokens with dark mode, base components, five visual directions |
| [ui-motion](skills/ui-motion/SKILL.md) | Movement that feels right | Motion CSS and small helpers, timing rules, reduced motion |
| [ui-page-layout](skills/ui-page-layout/SKILL.md) | Arranging a whole page | Blueprints for landing, dashboard, list, detail, settings, sign-in, checkout, pricing, and AI chat |
| [ui-polish-check](skills/ui-polish-check/SKILL.md) | Checking before calling it done | A source scanner, a page checker, and a visual review |
| [frontend-ui-quality](skills/frontend-ui-quality/SKILL.md) | UI that does not frustrate people | Fixes for lost modal input, silent buttons, filters gone after Back, and more |
| [backend-api-quality](skills/backend-api-quality/SKILL.md) | APIs that hold up in production | Fixes for duplicate orders, exposed user data, negative stock, and more |

## Installation

Requires Node.js. Run from your project folder:

```bash
# Choose from a list
npx skills add lelianto/skill-the-pain

# Or install one directly
npx skills add lelianto/skill-the-pain --skill ui-foundation
```

Add `-g` to make a skill available in all your projects.

**Without Node.js:** copy the skill folder you want from `skills/` to `.claude/skills/` in your project, or to `~/.claude/skills/` for all projects.

## Usage

The agent picks up a skill on its own when the task matches. Smaller models do better when you name the skills and the order:

```text
Build a landing page for my bakery. Use ui-foundation, then ui-page-layout,
then ui-motion. Finish with ui-polish-check and fix what it finds.
```

```text
Review this checkout page with frontend-ui-quality
Use backend-api-quality to check whether the orders API is ready to release
```

## Problems covered

`frontend-ui-quality` and `backend-api-quality` cover these. The numbers match the ones used in the skills and in review reports. Each topic links to the fixes.

### Frontend

**[Native browser controls](skills/frontend-ui-quality/references/components-and-forms.md)**

| No. | Problem |
|---|---|
| 1 | Dropdown arrow is jammed against the right edge, option list looks flat |
| 2 | Native `alert()` popups |
| 3 | Date picker is hard to use and inconsistent |
| 4 | Native `confirm()` and `prompt()` dialogs |
| 5 | Native file input, checkbox, scrollbar, and validation messages clash with the app |

**[Forms](skills/frontend-ui-quality/references/components-and-forms.md)**

| No. | Problem |
|---|---|
| 6 | Button disabled without explanation |
| 7 | Errors appear only after submit |
| 8 | Errors appear while still typing |
| 9 | Placeholder used as a label |
| 10 | Wrong phone keyboard |
| 11 | Birth year list starts at the current year |

**[States and feedback](skills/frontend-ui-quality/references/feedback-and-overlays.md)**

| No. | Problem |
|---|---|
| 12 | Clicking a button does nothing visible |
| 13 | Missing hover, focus, active, and disabled states |
| 14 | Looks good only with sample data |

**[Layout and interaction](skills/frontend-ui-quality/references/layout-and-accessibility.md)**

| No. | Problem |
|---|---|
| 15 | Layout shifts while loading |
| 16 | Filters freeze the page on every selection |
| 17 | Neglected mobile version |

**[Modals](skills/frontend-ui-quality/references/feedback-and-overlays.md)**

| No. | Problem |
|---|---|
| 18 | Clicking outside loses input |
| 19 | Closes while selecting text |
| 20 | Back button does not close the modal |
| 21 | Old data flashes in an edit modal |
| 22 | Modal inside a modal, scroll inside a scroll |
| 23 | Page behind the modal scrolls |

**[Toasts](skills/frontend-ui-quality/references/feedback-and-overlays.md)**

| No. | Problem |
|---|---|
| 24 | Message disappears before it can be read |
| 25 | Important errors shown only in a toast |
| 26 | Covers buttons or piles up |

**[Tables and dashboards](skills/frontend-ui-quality/references/data-and-navigation.md)**

| No. | Problem |
|---|---|
| 27 | Filters disappear after going back |
| 28 | No "Clear all filters" |
| 29 | "Select all" selects only the visible page |
| 30 | Header disappears while scrolling |
| 31 | Name column scrolls away |
| 32 | Horizontal scroll resets after sorting or filtering |
| 33 | Left-aligned numbers, mixed formats |

**[Navigation](skills/frontend-ui-quality/references/data-and-navigation.md)**

| No. | Problem |
|---|---|
| 34 | Ctrl+click does not open a new tab |
| 35 | Scroll position is lost after Back |
| 36 | Refresh returns to the first tab or step |
| 37 | Same browser tab title everywhere |
| 38 | Browser shortcuts hijacked |

**[Login](skills/frontend-ui-quality/references/components-and-forms.md)**

| No. | Problem |
|---|---|
| 39 | Split OTP boxes that cannot be pasted into |
| 40 | Password manager fails or paste is blocked |
| 41 | Password rules are too strict |

**[Readability and accessibility](skills/frontend-ui-quality/references/layout-and-accessibility.md)**

| No. | Problem |
|---|---|
| 42 | Text is too pale |
| 43 | Input without a label |
| 44 | Icon button without a name |

### Backend

**[Error handling](skills/backend-api-quality/references/errors-and-contracts.md)**

| No. | Problem |
|---|---|
| 1 | Errors are caught and then ignored |
| 2 | Status 200 on failure |
| 3 | Different error format per endpoint |
| 4 | The message is just "An error occurred" |
| 5 | Stack trace or query leaks to the client |

**[Duplicate data and consistency](skills/backend-api-quality/references/data-and-consistency.md)**

| No. | Problem |
|---|---|
| 6 | Retries create duplicate orders or payments |
| 7 | Check first, then insert: two simultaneous requests both pass |
| 8 | Several writes without a transaction |
| 9 | Updates overwrite each other |
| 10 | Stock or balance calculated in code, then written |
| 11 | Data is saved but the event is not sent, or the reverse |
| 12 | Money stored as a float |
| 13 | Time without a zone |

**[Security](skills/backend-api-quality/references/security.md)**

| No. | Problem |
|---|---|
| 14 | Changing the ID in the URL opens someone else's data |
| 15 | Permissions checked only in the frontend |
| 16 | Request body goes straight into the database |
| 17 | Response leaks sensitive fields |
| 18 | Validation only in the form |
| 19 | Secrets in code or sent to the frontend |
| 20 | Tokens that never expire or cannot be revoked |
| 21 | Queries built from strings |
| 22 | CORS open to every origin |
| 23 | Server fetches a user-supplied URL (SSRF) |
| 24 | Uploads without size limits or type checks |
| 25 | Incoming webhooks are not verified |

**[Load and performance](skills/backend-api-quality/references/performance-and-integrations.md)**

| No. | Problem |
|---|---|
| 26 | No rate limit |
| 27 | Lists without pagination |
| 28 | N+1 queries |
| 29 | Filter columns without an index |
| 30 | Heavy work inside a request |
| 31 | Database connections run out |
| 32 | Personal data ends up in a public cache |

**[Third-party services](skills/backend-api-quality/references/performance-and-integrations.md)**

| No. | Problem |
|---|---|
| 33 | No timeout |
| 34 | Immediate, endless retries |
| 35 | Retries at every layer |
| 36 | One service goes down and takes everything with it |
| 37 | Webhooks processed twice or out of order |

**[Design and contracts](skills/backend-api-quality/references/errors-and-contracts.md)**

| No. | Problem |
|---|---|
| 38 | Every endpoint is POST, or GET changes data |
| 39 | Mixed naming and response shapes |
| 40 | Changes break existing clients |
| 41 | Documentation does not match the code |
| 42 | Undocumented status codes and enums |

**[Operations](skills/backend-api-quality/references/operations.md)**

| No. | Problem |
|---|---|
| 43 | No traceable logs |
| 44 | No metrics or alerts |
| 45 | Health check always says "ok" |
| 46 | Deploys cut off running requests |
| 47 | Migrations lock tables or cannot be reversed |
| 48 | Important actions without an audit log |
| 49 | Tests cover only the happy path |

## Structure

```text
demo/                      Example page built with the skills, and its build script
skills/
├── ui-foundation/         assets: tokens.css, components.css
├── ui-motion/             assets: motion.css, motion.js
├── ui-page-layout/        references: page blueprints
├── ui-polish-check/       scripts: check-ui.mjs, check-page.js
├── frontend-ui-quality/   references by topic, with sources
└── backend-api-quality/   references by topic, with sources
```

The agent reads a skill's `SKILL.md` first, then opens only the files it needs. Each skill works on its own. In the two quality skills, every issue has a permanent number so it is easy to refer to; new issues get the next number.

## Limitations

- For the two quality skills, sources were read as search result excerpts, not full articles. Some rules come from general knowledge and are marked in `sources.md`.
- Code examples use React, TypeScript, and PostgreSQL. Adapt them to your stack.
- The UI files target current browsers. In older ones, layers appear without movement and menus may not sit next to their button.
- These skills support a review. They do not replace a security audit or testing with real users.

## Credits

The motion ranges and component advice in the UI skills were informed by the free, MIT-licensed components of [affectUI](https://github.com/flohoeller/affectui) by Florian Höller. No affectUI source code is included here.

## License

[MIT](LICENSE)
