# Page blueprints

Sketches show the wide layout. On narrow screens, everything stacks from top to bottom in reading order unless noted.

## Contents

1. Landing page
2. Dashboard
3. List
4. Detail
5. Settings
6. Sign-in
7. Checkout and long forms
8. Pricing
9. AI chat

## 1. Landing page

```text
| Logo            Product  Pricing   [Start free]  |
|                                                  |
| What it does, for whom      | The product itself,|
| in under ten words          | working or shown   |
| One supporting sentence     | large, may run off |
| [Main action]  Second link  | the edge           |
|--------------------------------------------------|
| The main benefit, shown rather than described    |
| Two or three details, each in a different shape  |
| Real proof: a number, quote, or customer         |
| The questions that stop people from starting     |
| [Main action] again, with what happens next      |
```

- Show the real product or subject in the first screen, at 40 to 50% of the width. A stock photo or an abstract blob says nothing. Without a photo, draw one object from the subject in SVG; `ui-foundation` explains how in `references/visuals.md`.
- Give one section a different background across the full width, so the page has a rhythm.
- For a local business, make the practical facts easy to find: prices, opening hours, address.
- The headline names the result: "Know when every kiln is ready", not "Reimagine your workflow".
- Use proof only if the user supplies it. Otherwise leave the section out and say so.
- Write "Start free" only if that is true, and keep the same wording for the action everywhere.

## 2. Dashboard

```text
| Nav | Title                      [Range] [Action] |
|     | The one number or state that  |  Its trend  |
|     | matters most, large           |  as a chart |
|     |-----------------------------------------------|
|     | What needs attention: a short, actionable list|
|     | Detail table with filters                     |
```

- Start from the question people open it with. The answer is the largest element.
- Two to four supporting figures are enough. Each has a comparison: "12% more than last week".
- Do not build a row of identical cards with an icon and a number just because dashboards have one.
- A chart has a title that states what it shows, labeled axes, and few colors.

## 3. List

```text
| Title  (count)                         [New item] |
| [Search]  [Filter]  [Filter]      Clear filters   |
| Name            Owner     Status         Amount   |
| ------------------------------------------------- |
| Rows: name is a link, menu at the end             |
|                          1-25 of 240  [<] [>]     |
```

- Order columns by what people scan for. Numbers are right-aligned.
- Selecting rows shows the bulk actions in place of the filters.
- "Nothing yet" offers the first action. "No matches" offers to clear the filters.
- On narrow screens, keep the name, status, and one key figure.

## 4. Detail

```text
| < Orders                                          |
| Order 1042   Paid                [Main action] [...]|
|---------------------------------------------------|
| Main content                   | Facts: customer, |
| (items, activity, document)    | dates, totals    |
```

- The way back returns to the same filters and scroll position.
- The title is the thing itself, with its state next to it.
- Show facts as a simple label and value list, not as a row of disabled inputs.

## 5. Settings

```text
| Sections    | Section title                       |
| - Profile   | One line that explains it           |
| - Billing   | Label             [Control]         |
| - Team      | Label             [Control]         |
|             |                      [Save changes] |
|             | Dangerous actions, separate, last   |
```

- Keep the width around 40 rem so labels stay close to their controls.
- Either save instantly and confirm it, or use one save button per section. Do not mix both.
- State what a dangerous action does and whether it can be undone.

## 6. Sign-in

```text
|              Logo                                 |
|              Sign in                              |
|              [Continue with ...]                  |
|              Email                                |
|              Password              Forgot it?     |
|              [Sign in]                            |
|              New here? Create an account          |
```

- One column of about 22 rem. This is a good place to center.
- An image or brand area beside it is optional and disappears on narrow screens.
- Put the most used method first. Keep the page quick and free of distractions.

## 7. Checkout and long forms

```text
| Step 2 of 3: Delivery           | Summary         |
| Fields in one column            | Items           |
| Groups with short headings      | Total           |
| [Continue to payment]   Back    |                 |
```

- One column of fields. Pair only what belongs together, such as postcode and city.
- Field width hints at the expected length.
- The button names the next step. The final one states the amount: "Pay 48.00".
- The summary stays visible on wide screens and folds on narrow ones, with the total still showing.
- Show every cost before the last step.

## 8. Pricing

```text
| One sentence on how pricing works   [Month|Year]  |
| Plan A        | Plan B             | Plan C       |
| For whom      | For whom           | For whom     |
| Price         | Price              | Price        |
| [Action]      | [Main action]      | [Action]     |
| What it adds  | Everything in A, + | ...          |
| Full comparison table                             |
| Questions about billing                           |
```

- Say who each plan is for. List only the differences.
- Mark one plan with a stronger border or filled button, not with a bigger card and a ribbon.
- Yearly prices state what is actually charged and when.

## 9. AI chat

```text
| Chats   | Title                                   |
| ...     | Messages, about 44 rem wide             |
|         |   Tool step: one line, opens for details|
|         |   Answer grows downward                 |
|         | [ Message                      ] [Send] |
```

- The composer stays at the bottom. Send becomes Stop while an answer is running.
- Follow the new text only if the user is already at the bottom. Otherwise show a "Jump to latest" button.
- Reserve space for the actions under a message so they do not shift the text when they appear.
- Show each tool call as one readable line with its state. Failures say what happened and offer a retry.
- Ask before actions that cannot be undone, showing exactly what will happen.
- The empty state offers three or four realistic example prompts.
