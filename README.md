# skill-the-pain

> Skills that stop AI from shipping sloppy UI and APIs. Real-world pain points, each with a fix.

Two skills for AI agents such as Claude Code, so the code they write holds up beyond the demo. Frontend and backend are separate: install one or both.

| Skill | Covers | Examples of what it prevents |
|---|---|---|
| [frontend-ui-quality](skills/frontend-ui-quality/SKILL.md) | UI problems | Lost modal input, silent buttons, filters gone after Back, OTP fields that block paste |
| [backend-api-quality](skills/backend-api-quality/SKILL.md) | API and backend problems | Duplicate orders, exposed user data, negative stock, third-party calls without a timeout |

## Installation

Requires Node.js. Run from your project folder:

```bash
# Frontend only
npx skills add lelianto/skill-the-pain --skill frontend-ui-quality

# Backend only
npx skills add lelianto/skill-the-pain --skill backend-api-quality
```

Add `-g` to make a skill available in all your projects.

**Without Node.js:** copy the skill folder you want from `skills/` to `.claude/skills/` in your project, or to `~/.claude/skills/` for all projects.

## Usage

The agent picks up a skill on its own when the task matches. You can also ask for it directly:

```text
Review this checkout page with frontend-ui-quality
Use backend-api-quality to check whether the orders API is ready to release
```

Each skill works in two ways: applying the rules while writing code, or reviewing existing code and reporting findings by priority.

## Problems covered

The numbers match the ones used in the skills and in review reports. Each topic links to the fixes.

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
skills/
├── frontend-ui-quality/
│   ├── SKILL.md                            Workflow, priorities, quick tests
│   └── references/
│       ├── components-and-forms.md         Native controls, forms, login
│       ├── feedback-and-overlays.md        States, modals, toasts
│       ├── data-and-navigation.md          Tables, filters, navigation
│       ├── layout-and-accessibility.md     Layout, mobile, readability
│       └── sources.md
└── backend-api-quality/
    ├── SKILL.md                            Workflow, priorities, quick tests
    └── references/
        ├── errors-and-contracts.md         Errors, design, documentation
        ├── data-and-consistency.md         Duplicates, transactions, money
        ├── security.md                     Access, validation, secrets
        ├── performance-and-integrations.md Load, caching, third parties
        ├── operations.md                   Logs, deploys, migrations, tests
        └── sources.md
```

The agent reads `SKILL.md` first, then opens only the references it needs. Every issue has a permanent number so it is easy to refer to; new issues get the next number.

## Limitations

- Sources were read as search result excerpts, not full articles. Some rules come from general knowledge and are marked in `sources.md`.
- Code examples use React, TypeScript, and PostgreSQL. Adapt them to your stack.
- These skills support a review. They do not replace a security audit or testing with real users.

## License

[MIT](LICENSE)
