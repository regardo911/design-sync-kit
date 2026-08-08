# Chapter 11: Agency-grade means accessible

In the most recent scan of the top million home pages, 95.9 percent had detectable
accessibility failures. Low contrast was the single most common one, found on 84 percent of
the pages that failed. That is not an engineering bug. It is a colour decision, which means it
is a designer's decision, which means it is yours. There are exactly two accessibility rules a
script can check as mechanically as the token gate, and they map straight onto the tokens you
already have.

## The one command

```bash
node contrast-gate.mjs
```

Expected output on the shipped fixture:

```
ok   light: --text-body on --surface-1 = 17.40
FAIL dark: --text-body on --surface-1 = 3.29 (need 4.5)
```

Exit code 1. This is the chapter's whole thesis in two lines. The same two token names,
`--text-body` on `--surface-1`, pass in light mode at 17.40 and fail in dark at 3.29, because
the dark surface `#3a3a3a` is too close to the dark body text `#8a8a8a`. The numbers are
computed on the shipped fixture, not claimed. Point the gate at your own tokens:
`node contrast-gate.mjs your-tokens.json`.

## Contrast belongs to the pair, not the token

A contrast ratio is a property of a pair of colours as they resolve on screen, not of a token
name. Your conventions file names tokens, not pairs. Your token gate checks that you used an
approved token, and both `--text-body` and `--surface-1` are approved, so it passes. Every
instrument you have built reasons about names; contrast lives in values, in a specific theme,
at render time. That is a drift source, in a book named after drift: same names, resolved two
ways, passing in one theme and failing in the other, invisible to every other check.

## The two thresholds, and the fixture that stands in for the missing one

The thresholds are 4.5:1 for normal text, 3:1 for large text (18pt, or 14pt bold), and 24 by
24 CSS pixels for tap targets. The book prints the resolved light and dark maps and never
defines `USED_PAIRS`, because the pairs your components actually put together are yours to
list. So the gate reads a real input:

```json
{
  "light": { "--text-body": "#1a1a1a", "--surface-1": "#ffffff" },
  "dark":  { "--text-body": "#8a8a8a", "--surface-1": "#3a3a3a" },
  "usedPairs": [ ["--text-body", "--surface-1"] ]
}
```

`fixtures/tokens.light-dark.json` is exactly that. Replace it with your own resolved maps and
your own `usedPairs`. The `contrast()` function is printed verbatim from the chapter: relative
luminance with coefficients 0.2126, 0.7152, 0.0722, the sRGB threshold 0.03928, and the ratio
`(hi + 0.05) / (lo + 0.05)`.

## When it fails, the fix is a token edit

A failing pair has two levers, both token edits: lighten the foreground or darken the
background, in the failing theme's map only. Change the value in the theme that failed, not
the shared token name, or you break light mode while fixing dark. If your system has a single
`--text-body` that both themes reference, you do not have a contrast problem you can fix
cleanly; you have a theming structure that needs per-theme values first, and it is better to
learn that from a failing test than from a user.

## Target size, the same discipline

The gate also checks tap targets if your input carries a `targets` array. A target passes when
its size is at least 24px, or when the spacing exception holds: a 24px circle centred on each
target must not overlap its neighbour's, which is true when `size + gap >= 24`. So an isolated
20px icon with room around it clears the bar; the same icon crammed into a tight toolbar does
not.

```json
"targets": [ { "name": "icon-btn", "size": 20, "gap": 8 } ]
```

## A floor, not a certificate

`floor-not-certificate.md` ships beside the gate, and it is part of the deliverable, not
commentary on it. The gate proves your resolved pairs clear 4.5:1 and nothing else. WCAG is by
design not fully machine-checkable. You may tell a client "our automated checks pass." You may
not tell them "we are WCAG conformant." The distance between those two sentences is small in
words and enormous in what a court would make of it. Ship the gate. Ship the honesty next to
it.
