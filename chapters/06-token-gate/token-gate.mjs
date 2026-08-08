// token gate, layer two (the TSX token-usage rule) — Chapter 6.
// Stylelint (layer one, stylelint.config.json) reads CSS. This reads the JSX/TSX
// that never touches a .css file: inline styles and style props. It flags a raw
// colour or spacing value where a token should be, names the file:line, and exits
// non-zero so the bad value cannot ride through as a warning.
//
// This is your OWN equivalent of the pattern. Atlassian's ensure-design-token-usage
// proves the pattern ships in production, but it only knows @atlaskit/tokens and needs
// a CSS-in-JS surface, so it is not a drop-in. See the README.
//
// usage:
//   node token-gate.mjs                       # runs the shipped fixtures
//   node token-gate.mjs src/                   # walk a directory of your own .tsx/.jsx
//   node token-gate.mjs Button.tsx OtherFile.tsx
// exit 0 clean, exit 1 with a file:line for every raw value found.

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, extname } from 'node:path'

// a raw hex, an rgb()/hsl() literal, or an off-scale px in a style context. named
// colours (red, white) and 0 are not flagged: they are a different, noisier rule.
const RAW_COLOR = /(#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla)\s*\()/
const RAW_SPACE = /\b(?:margin|padding|gap|marginTop|marginBottom|marginLeft|marginRight|paddingTop|paddingBottom|paddingLeft|paddingRight)\b\s*:\s*['"]?\s*(-?\d*\.?\d+)(px|rem|em)\b/

function collect(paths) {
  const files = []
  const walk = p => {
    const s = statSync(p)
    if (s.isDirectory()) {
      if (/node_modules|\.git$/.test(p)) return
      for (const e of readdirSync(p)) walk(join(p, e))
    } else if (['.tsx', '.jsx', '.ts', '.js'].includes(extname(p))) {
      files.push(p)
    }
  }
  for (const p of paths) walk(p)
  return files
}

let paths = process.argv.slice(2)
if (paths.length === 0) {
  const here = dirname(fileURLToPath(import.meta.url))
  paths = [join(here, 'fixtures')]
  console.error(`(no paths given; scanning the shipped fixtures in ${paths[0]})`)
  console.error(`(point it at your own components: node token-gate.mjs src/)\n`)
}

let problems = 0
for (const file of collect(paths)) {
  const lines = readFileSync(file, 'utf8').split('\n')
  lines.forEach((line, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return   // skip comment lines
    if (RAW_COLOR.test(line)) {
      console.error(`${file}:${i + 1}  raw colour (use a var(--token) instead): ${line.trim()}`)
      problems++
    }
    const sp = RAW_SPACE.exec(line)
    if (sp && sp[1] !== '0') {
      console.error(`${file}:${i + 1}  raw spacing (use a spacing token): ${line.trim()}`)
      problems++
    }
  })
}

if (problems) {
  console.error(`\n${problems} off-token value(s). the gate exits non-zero, the same as --max-warnings=0.`)
  process.exit(1)
}
console.log('clean: no raw colour or spacing values.')
