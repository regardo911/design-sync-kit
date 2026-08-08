// The offline surface IS the test. Each checker run on its fixture with the verdict
// it must produce. No network, no keys, no account. The four pure checkers
// (syncable check, validator, token gate, contrast gate) need nothing installed; the two extra
// assertions (Stylelint layer, server-only demo) run only if their one dep is present.
//
// run:  node test/offline-surface.test.mjs   (or: npm test)

import { spawnSync } from 'node:child_process'
import { existsSync, writeFileSync, rmSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

let checks = 0, failures = 0
function assert(name, ok, detail = '') {
  checks++
  if (ok) { console.log(`  ok    ${name}`) }
  else { failures++; console.log(`  FAIL  ${name}${detail ? '  (' + detail + ')' : ''}`) }
}

// run a command, return {code, out} with stdout+stderr, whatever the exit code.
function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8' })
  return { code: r.status ?? 1, out: (r.stdout || '') + (r.stderr || '') }
}

const R = 'chapters'

console.log('\nsyncable check (ch04)')
{
  // a website: pages, a logo, no package and nothing built.
  const site = join(tmpdir(), 'dsk-site')
  rmSync(site, { recursive: true, force: true }); mkdirSync(site, { recursive: true })
  writeFileSync(join(site, 'index.html'), '<h1>hi</h1>')
  const bad = run('bash', [`${R}/04-first-round-trip/is-it-syncable.sh`, site])
  assert('a website is rejected', bad.code === 1, `exit ${bad.code}`)
  assert('and it says why', /NOT SYNCABLE YET/.test(bad.out))
  assert('naming the missing package.json', /no\s+package\.json/.test(bad.out))

  // a library: a package, component source, and something built.
  const lib = join(tmpdir(), 'dsk-lib')
  rmSync(lib, { recursive: true, force: true })
  mkdirSync(join(lib, 'src'), { recursive: true }); mkdirSync(join(lib, 'dist'), { recursive: true })
  writeFileSync(join(lib, 'package.json'), '{"name":"lib"}')
  writeFileSync(join(lib, 'src', 'Button.tsx'), 'export function Button(){}')
  writeFileSync(join(lib, 'dist', 'Button.js'), 'export function Button(){}')
  const good = run('bash', [`${R}/04-first-round-trip/is-it-syncable.sh`, lib])
  assert('a library is accepted', good.code === 0, `exit ${good.code}`)
  assert('and it says what to run next', /SYNCABLE\. run \/design-sync/.test(good.out))

  // the quiet one: built folder exists but the build wrote nothing.
  rmSync(join(lib, 'dist', 'Button.js'))
  const empty = run('bash', [`${R}/04-first-round-trip/is-it-syncable.sh`, lib])
  assert('an empty dist/ is caught, not passed', empty.code === 1 && /exists but is empty/.test(empty.out), `exit ${empty.code}`)

  rmSync(site, { recursive: true, force: true })
  rmSync(lib, { recursive: true, force: true })
}

console.log('\ncontrast gate (ch11)')
{
  const bad = run('node', [`${R}/11-accessibility-gate/contrast-gate.mjs`])
  assert('dark fixture fails', bad.code === 1, `exit ${bad.code}`)
  assert('prints the 3.29 dark ratio', /FAIL dark:.*= 3\.29 \(need 4\.5\)/.test(bad.out), 'no 3.29 line')
  assert('light pair passes at 17.40', /ok\s+light:.*= 17\.40/.test(bad.out))

  const goodInput = join(tmpdir(), 'dsk-pass.json')
  writeFileSync(goodInput, JSON.stringify({
    light: { '--fg': '#1a1a1a', '--bg': '#ffffff' },
    dark: { '--fg': '#ffffff', '--bg': '#1a1a1a' },
    usedPairs: [['--fg', '--bg']]
  }))
  const good = run('node', [`${R}/11-accessibility-gate/contrast-gate.mjs`, goodInput])
  assert('a passing token set exits zero', good.code === 0, `exit ${good.code}`)
  rmSync(goodInput)
}

console.log('\ntoken gate, layer two (ch06)')
{
  const bad = run('node', [`${R}/06-token-gate/token-gate.mjs`, `${R}/06-token-gate/fixtures/off-token.tsx`])
  assert('off-token TSX fails', bad.code === 1, `exit ${bad.code}`)
  assert('names the raw #7c3aed line', /off-token\.tsx:\d+.*7c3aed/.test(bad.out))
  const good = run('node', [`${R}/06-token-gate/token-gate.mjs`, `${R}/06-token-gate/fixtures/on-token.tsx`])
  assert('tokenized TSX passes', good.code === 0, `exit ${good.code}`)
}

console.log('\nconventions validator (ch05)')
{
  const bad = run('bash', [`${R}/05-design-system-as-code/validate-conventions.sh`])
  assert('fixture flags the missing token', bad.code === 1 && /NOT IN STYLESHEET: --gap-medium/.test(bad.out), `exit ${bad.code}`)

  const cleanCss = join(tmpdir(), 'dsk-clean.css')
  writeFileSync(cleanCss, ':root{--text-body:#1a1a1a;--surface-1:#fff;--gap-medium:16px;}')
  const good = run('bash', [`${R}/05-design-system-as-code/validate-conventions.sh`,
    `${R}/05-design-system-as-code/fixtures/conventions.md`, cleanCss])
  assert('a stylesheet with every name passes', good.code === 0, `exit ${good.code}`)
  rmSync(cleanCss)
}

// layer one of the token gate needs Stylelint installed. only assert if it is.
if (existsSync('node_modules/stylelint')) {
  console.log('\ntoken gate, layer one: Stylelint (ch06)')
  const bad = run('node', ['node_modules/stylelint/bin/stylelint.mjs',
    '-c', `${R}/06-token-gate/stylelint.config.json`, '--max-warnings=0', `${R}/06-token-gate/fixtures/off-token.css`])
  assert('off-token CSS (#7c3aed) fails', bad.code !== 0, `exit ${bad.code}`)
  const good = run('node', ['node_modules/stylelint/bin/stylelint.mjs',
    '-c', `${R}/06-token-gate/stylelint.config.json`, '--max-warnings=0', `${R}/06-token-gate/fixtures/on-token.css`])
  assert('tokenized CSS passes', good.code === 0, `exit ${good.code}`)
} else {
  console.log('\n(Stylelint not installed; run `npm install` to include layer one in the surface)')
}

// the server-only demo needs the server-only package (2 files, zero deps of its own).
if (existsSync('node_modules/server-only')) {
  console.log('\nserver-only guard (ch10)')
  const demo = run('bash', [`${R}/10-deploy/server-only-demo/run.sh`])
  assert('a client import of server-only fails the build', demo.code === 0 && /BUILD FAILS/.test(demo.out), `exit ${demo.code}`)
} else {
  console.log('\n(server-only not installed; run `npm install` to include the ch10 demo)')
}

console.log(`\n${checks} checks, ${failures} failed.`)
process.exit(failures ? 1 : 0)
