---
name: ui-polish-check
description: Checks finished web UI work with two scripts and a short visual review, then fixes what falls short. Finds transition-all, layout animation, missing reduced motion, low contrast, sideways scrolling, tiny targets, unnamed buttons, placeholder text, inconsistent sizes, and generic AI-looking styling. Use after building or changing any web page or component and before saying it is done, and for requests such as "polish this", "why does this look off", "is the UI good enough", "check the design", or "it looks AI-generated". Useful after ui-foundation, ui-motion, or ui-page-layout, but works on its own.
---

# UI Polish Check

It is hard to judge your own UI from code. This check replaces opinion with evidence: a source scan, a check of the rendered page, and a look at real screenshots.

Paths below are relative to this skill's folder.

## 1. Scan the source

```bash
node <this-skill>/scripts/check-ui.mjs src
```

It needs only Node.js, changes nothing, and lists `file:line` with advice. Fix every error. For each warning, fix it or be able to say why it is right here. Put `ui-ok` in a comment on a line that is intentional.

The scan matches patterns line by line, so it can miss things and is sometimes wrong. Read the line before changing it.

## 2. Check the rendered page

Open the page in a browser. Run the full contents of [scripts/check-page.js](scripts/check-page.js) in the console or through your browser tool. It returns a list of problems and changes nothing.

Run it for each of these:

- 1280 px wide, light
- 1280 px wide, dark, if the page supports it
- 375 px wide
- With the main dialog or menu open

Wait until animations have finished, or fading text is reported as low contrast. Text over images and gradients is not measured, so check it by eye.

## 3. Look at screenshots

Take one at 1280 px and one at 375 px. Wait for animations to finish first. Write down an answer to each question, yes or no, naming what you see. Clean scripts do not mean a good design; this step decides it.

1. Is there one clear focal point?
2. Do related things sit closer together than unrelated things?
3. Do the left edges line up?
4. Is there only one filled primary button in view?
5. Is every text readable and nothing cut off, overlapping, or wrapped badly? Does each highlight sit on the option that is really selected?
6. Do radii, borders, shadows, and icons look like one family?
7. On a public page: is there a strong visual, and does no large area look empty by accident?
8. Would someone recognize what this product is about with the logo covered?
9. Is all content real and specific? No promises the user did not give you, such as "same-day service" or "free parts".

Every "no" needs a fix. If question 7 or 8 is a "no", the page is plain or generic: change the focal element or the content, not just the colors.

## 4. Try it

- [ ] Tab through the page: focus is always visible and the order makes sense
- [ ] Open and close each layer quickly, several times: nothing jumps or gets stuck
- [ ] Escape closes the top layer and focus returns to where it was
- [ ] Turn on reduced motion: nothing slides or zooms, and everything still works
- [ ] Loading, empty, error, and very long content all look intentional

## 5. Fix and repeat

Fix in this order: broken, unreadable, unclear, inconsistent, plain. Prefer changing a token or base component to patching one page. Run the scripts again after fixing. Two rounds are usually enough; stop when the scripts are clean and all nine answers are "yes".

## Report

```markdown
**Checked:** source scan, page check at 1280 light, 1280 dark, 375
**Visual review:** 9 of 9 yes; focal point is the large kiln curve next to the temperature
**Fixed:** 3 errors (transition-all, two low-contrast labels), uneven spacing in the header
**Left as is:** 1 warning, 100vh in the print view
**Not checked:** real phone, screen reader
```

List only what you actually ran. If there was no browser, say that steps 2 to 4 were not done.
