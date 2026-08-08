// theme-aware contrast + target-size gate — Chapter 11.
// A green scan is a floor, not a WCAG certificate. See floor-not-certificate.md.
//
// Contrast lives in the resolved PAIR, not the token name, so the same two token
// names can pass in light and fail in dark. This reads YOUR resolved token maps
// and the pairs your components actually use, and checks both themes.
//
// usage:
//   node contrast-gate.mjs                       # runs the shipped fixture
//   node contrast-gate.mjs path/to/tokens.json   # runs YOUR tokens
//   cat tokens.json | node contrast-gate.mjs -   # read from stdin
//
// input shape (see fixtures/tokens.light-dark.json):
//   { "light": {"--text-body":"#1a1a1a", ...},
//     "dark":  {"--text-body":"#8a8a8a", ...},
//     "usedPairs": [ ["--text-body","--surface-1"] ],
//     "targets":   [ {"name":"icon-btn","size":20,"gap":8} ]   // optional
//   }
// exit non-zero if any pair drops below its threshold in any theme.

import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

// the contrast ratio is a property of the resolved pair. printed verbatim from ch11.
function contrast(fg, bg) {
  const L = hex => {                       // relative luminance
    const c = [0,2,4].map(i => {
      const v = parseInt(hex.slice(1+i, 3+i), 16) / 255
      return v <= 0.03928 ? v/12.92 : ((v+0.055)/1.055) ** 2.4
    })
    return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2]
  }
  const a = L(fg), b = L(bg)
  const [hi, lo] = a > b ? [a, b] : [b, a]
  return (hi + 0.05) / (lo + 0.05)
}

function loadInput() {
  const arg = process.argv[2]
  if (!arg) {
    const here = dirname(fileURLToPath(import.meta.url))
    const fixture = join(here, 'fixtures', 'tokens.light-dark.json')
    if (!existsSync(fixture)) {
      console.error('pass a tokens file: node contrast-gate.mjs your-tokens.json')
      console.error('shape: { "light": {...}, "dark": {...}, "usedPairs": [["--fg","--bg"]] }')
      process.exit(2)
    }
    console.error(`(no tokens file given; running the shipped fixture ${fixture})`)
    console.error(`(point it at your own file to check your project: node contrast-gate.mjs your-tokens.json)\n`)
    return JSON.parse(readFileSync(fixture, 'utf8'))
  }
  const raw = arg === '-' ? readFileSync(0, 'utf8') : readFileSync(arg, 'utf8')
  return JSON.parse(raw)
}

const { light, dark, usedPairs, targets } = loadInput()
if (!usedPairs || !Array.isArray(usedPairs)) {
  console.error('input needs a "usedPairs" array: the [fg, bg] pairs your components actually put together.')
  console.error('the book prints the resolved maps and never defines this list. it is yours to fill.')
  process.exit(2)
}

// 4.5:1 for normal text; the book's checkpoint pair passes light and fails dark.
for (const [fg, bg] of usedPairs) {
  for (const [theme, map] of [['light', light], ['dark', dark]]) {
    if (!map || map[fg] === undefined || map[bg] === undefined) {
      console.error(`SKIP ${theme}: ${fg} or ${bg} is not in the ${theme} map`)
      continue
    }
    const ratio = contrast(map[fg], map[bg])
    if (ratio < 4.5) {
      console.error(`FAIL ${theme}: ${fg} on ${bg} = ${ratio.toFixed(2)} (need 4.5)`)
      process.exitCode = 1
    } else {
      console.log(`ok   ${theme}: ${fg} on ${bg} = ${ratio.toFixed(2)}`)
    }
  }
}

// target size: 24x24 CSS px, or a 24px circle on each target must not overlap its
// neighbour's. two size-s targets gap px apart clear it when s + gap >= 24.
if (Array.isArray(targets)) {
  for (const t of targets) {
    const clears = t.size >= 24 || (t.size + (t.gap ?? 0)) >= 24
    if (!clears) {
      console.error(`FAIL target ${t.name}: ${t.size}px with ${t.gap ?? 0}px gap (24px circles overlap)`)
      process.exitCode = 1
    } else {
      console.log(`ok   target ${t.name}: ${t.size}px, gap ${t.gap ?? 0}px`)
    }
  }
}

if (process.exitCode) {
  console.error(`\na pair failed. the fix is a token edit: lighten the fg or darken the bg in the FAILING theme's map only.`)
} else {
  console.log(`\nall pairs clear 4.5:1 in both themes. a floor, not a certificate.`)
}
