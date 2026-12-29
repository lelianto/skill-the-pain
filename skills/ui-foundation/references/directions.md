# Visual directions

Choose by subject, not by habit. If two fit, take the one you would use less often. Paste the block after the defaults in `tokens.css`, then change the accent to the brand color if there is one.

| Direction | Fits | Character | Boldness goes into |
|---|---|---|---|
| Workshop | Craft, food, health, hospitality | Cool porcelain, green glaze, soft corners | One oversized live number or photo |
| Ledger | Finance, legal, insurance, admin tools | Crisp, dense, small corners | Precise tables and aligned figures |
| Signal | Developer tools, monitoring, infrastructure | No accent hue at all; only status has color | A chart or live state |
| Playground | Education, hobbies, consumer apps | Warm pink, large corners, friendly type | Illustration or a big rounded shape |
| Gallery | Portfolio, fashion, architecture, publishing | White space, near-square corners, serif display | One large image or headline |

Fonts are suggestions available on Google Fonts. Load at most two families and only the weights in use, keep the fallback, and ask before adding an external request to a project that has none.

If the page must work offline or without external requests, web fonts are out and plain system text looks bland at large sizes. Give headings a stack with character instead:

| Mood | `--font-display` |
|---|---|
| Warm, crafted | `"Iowan Old Style", "Palatino Linotype", Palatino, serif` |
| Confident, solid | `"Avenir Next Condensed", "Bahnschrift", "Arial Narrow", sans-serif` |
| Friendly | `ui-rounded, "Hiragino Maru Gothic ProN", "Segoe UI Variable Display", sans-serif` |

## Workshop

```css
:root {
  --bg: light-dark(#f3f6f5, #101514);
  --surface: light-dark(#ffffff, #182020);
  --subtle: light-dark(#e6ecea, #232d2c);
  --raised: light-dark(#ffffff, #2e3a38);
  --ink: light-dark(#14211f, #ebf2f0);
  --muted: light-dark(#50615d, #9db0ab);
  --line: light-dark(#dbe3e0, #293433);
  --line-control: light-dark(#7a8b87, #677a75);
  --accent: light-dark(#1b6355, #8fd3c1);
  --on-accent: light-dark(#ffffff, #08241e);
  --font-text: "Figtree", ui-sans-serif, system-ui, sans-serif;
}
```

## Ledger

```css
:root {
  --bg: light-dark(#f4f6f9, #0f1319);
  --surface: light-dark(#ffffff, #171c24);
  --subtle: light-dark(#e8ecf2, #222934);
  --raised: light-dark(#ffffff, #2b3442);
  --ink: light-dark(#121a27, #e9eef6);
  --muted: light-dark(#515d70, #9aa8bd);
  --line: light-dark(#dce2ea, #28303c);
  --line-control: light-dark(#7b889b, #647288);
  --accent: light-dark(#1d4596, #a3bdf5);
  --on-accent: light-dark(#ffffff, #0b1b3d);
  --font-text: "IBM Plex Sans", ui-sans-serif, system-ui, sans-serif;
  --r-sm: 4px;
  --r-md: 6px;
  --r-lg: 10px;
  --control-h: 2.25rem;
}
```

## Signal

```css
:root {
  --bg: light-dark(#f5f5f6, #131416);
  --surface: light-dark(#ffffff, #1b1d20);
  --subtle: light-dark(#e9eaec, #272a2e);
  --raised: light-dark(#ffffff, #32363b);
  --ink: light-dark(#1b1d20, #eff0f2);
  --muted: light-dark(#5b6068, #a4a9b1);
  --line: light-dark(#e0e2e5, #2d3034);
  --line-control: light-dark(#858a92, #6f757e);
  --accent: light-dark(#26292e, #e6e8eb);
  --on-accent: light-dark(#ffffff, #17191c);
  --font-text: "Instrument Sans", ui-sans-serif, system-ui, sans-serif;
  --r-sm: 5px;
  --r-md: 8px;
  --r-lg: 12px;
}
```

## Playground

```css
:root {
  --bg: light-dark(#fdf5f7, #1a1316);
  --surface: light-dark(#ffffff, #241b1f);
  --subtle: light-dark(#f7e6eb, #33262b);
  --raised: light-dark(#ffffff, #413037);
  --ink: light-dark(#331a24, #fbeef2);
  --muted: light-dark(#75525f, #c9a8b4);
  --line: light-dark(#f0dbe1, #3b2c32);
  --line-control: light-dark(#a37a88, #8d6e7a);
  --accent: light-dark(#bb1f55, #ff9dbd);
  --on-accent: light-dark(#ffffff, #40071c);
  --font-text: "Nunito Sans", ui-rounded, system-ui, sans-serif;
  --r-sm: 10px;
  --r-md: 16px;
  --r-lg: 28px;
  --control-h: 2.75rem;
}
```

## Gallery

```css
:root {
  --bg: light-dark(#ffffff, #141313);
  --surface: light-dark(#ffffff, #1c1b1b);
  --subtle: light-dark(#f0f0f0, #292727);
  --raised: light-dark(#ffffff, #353232);
  --ink: light-dark(#171515, #f4f2f2);
  --muted: light-dark(#625d5d, #aca6a6);
  --line: light-dark(#e2e0e0, #312f2f);
  --line-control: light-dark(#8b8585, #777070);
  --accent: light-dark(#7a1f2f, #f0a5b0);
  --on-accent: light-dark(#ffffff, #36070f);
  --font-text: "Hanken Grotesk", ui-sans-serif, system-ui, sans-serif;
  --font-display: "Newsreader", ui-serif, Georgia, serif;
  --r-sm: 2px;
  --r-md: 3px;
  --r-lg: 4px;
}
```

## Making your own

1. Take the accent from the subject's world: a material, a place, a tool, the brand.
2. Tint every neutral slightly toward that hue. Pure gray next to a colored accent looks unfinished.
3. Light mode: accent dark enough for white text. Dark mode: a pale version with dark text.
4. Check contrast: text 4.5:1 on `--bg`, `--surface`, and `--subtle`; `--line-control` 3:1 on `--surface`.
5. Set radius and control height to the mood: small and dense for expert tools, larger and roomier for casual use.
