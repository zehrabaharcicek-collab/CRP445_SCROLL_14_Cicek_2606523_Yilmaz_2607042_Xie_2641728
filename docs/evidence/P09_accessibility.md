# P09 — Accessibility Pass Evidence (Case 14: Six Floors of Sky)

Measured on `2026-12-17` via headless Chrome CDP keyboard dispatch (`Tab`, `Enter`, `Escape`), `prefers-reduced-motion: reduce` media emulation, `375x780` mobile viewport check, and exact WCAG 2.1 luminance ratio calculation.

## CDP keyboard-only trace

```json
{
  "tab1": "A.skip#",
  "afterSkip": {
    "active": "story-text",
    "textHidden": false,
    "beatsCount": 6,
    "claimsCount": 6
  },
  "tabInText": "text-back",
  "afterEsc": {
    "active": "text-toggle",
    "textHidden": true
  },
  "mobileText": {
    "innerWidth": 379,
    "scrollWidth": 379,
    "overflow": false
  },
  "missingClaims": []
}
```

## Real defect caught and fixed

- **Defect:** Starter `index.html` linked `.skip` to `#story-text`, which carried `hidden` while the scroll stage was active, so pressing `Enter` on the skip link left `#story-text` hidden.
- **Fix:** Added a click listener on `.skip` in `src/app.js` calling `setTextMode(true, { focus: true })`, added `tabindex="-1"` to `#story-text` in `index.html`, added a visible `2px solid var(--accent)` focus ring on `.text-route:focus`, and restored focus to `#text-toggle` on `Escape` or `Back to the scroll`.
