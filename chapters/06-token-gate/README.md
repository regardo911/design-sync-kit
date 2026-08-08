# Chapter 6: Make the model obey: the token gate that actually fails

One hundred and thirty-nine people deep, the sharpest thread in the research is a title:
"Claude Code Has Access to My Design System, Yet the UI Output Is Still Terrible." The
reader did everything right. The tokens are there, the components are there, the output is
still wrong. The answer is mechanical, and it is not about prompting. The channel that makes
the model obey is typed, and the gate that proves it obeyed reads the rendered output on
your machine, not the model's word for it.

The gate you will build from the vendor documentation exits zero and lets the bad value
ship. This folder is the gate that does not.

## Two layers, because no single tool covers the ground

ESLint rules read JSX and TSX. Stylelint reads CSS. Those are different substrates, and a
design system leaks tokens in both, so a real gate lives in both. There is no one-shot rule
that gates everything. That's not this kit failing to find the magic tool. It's the truth. A
gate you understand in two honest layers beats a magic one that turns out to be a warning.

## Layer one: the CSS allow-list

Stylelint ships `declaration-property-value-allowed-list` first-party, no plugin. It is the
only one of the common tools that can express "only these values are allowed." The config is
`stylelint.config.json`:

```bash
npx stylelint -c stylelint.config.json --max-warnings=0 fixtures/off-token.css
```

That fails on the deliberate `#7c3aed` and names the line. Run it against `fixtures/on-token.css`
and it passes. Two things the docs underplay: the property key `/color/` is unanchored, so it
governs `color`, `background-color`, and `border-color` alike; and multiple regex keys can
match one property, so a value must satisfy all of them.

Layer one needs Stylelint installed (`npm install` at the repo root). The layer-two checker
below needs nothing.

## Layer two: the TSX rule you build yourself

`token-gate.mjs` is your own equivalent for the inline styles and style props that never
touch a `.css` file. It is pure Node, runs offline, and takes your own files:

```bash
node token-gate.mjs fixtures/off-token.tsx
```

Expected output:

```
fixtures/off-token.tsx:6  raw colour (use a var(--token) instead): <div style={{ color: '#7c3aed', padding: '13px' }}>
fixtures/off-token.tsx:6  raw spacing (use a spacing token): <div style={{ color: '#7c3aed', padding: '13px' }}>
fixtures/off-token.tsx:7  raw colour (use a var(--token) instead): <span style={{ background: 'rgb(124, 58, 237)' }}>Book now</span>

3 off-token value(s). the gate exits non-zero, the same as --max-warnings=0.
```

Point it at your own components with `node token-gate.mjs src/`. It walks a directory.

## The --max-warnings trap, which is the whole point

Three of the four token-lint tools people reach for ship at warning severity by default.
ESLint exits 0 if the warning count is at most `--max-warnings`, and `--max-warnings`
**defaults to `-1`**, which means the count is not checked at all. So you copy the config from
the docs, your CI turns green, and your page is not clean, it is unchecked. The fix is two
words: set severity to `error`, or run `--max-warnings=0`. A warning that cannot fail a build
is a comment. Wire `--max-warnings=0` into both layers in CI.

## The Atlassian rule, shown then declined

Atlassian's `@atlaskit/eslint-plugin-design-system` ships `ensure-design-token-usage` at
error severity, `fixable: code`. It is the one production-grade token gate proving the pattern
is real:

```js
'@atlaskit/design-system/ensure-design-token-usage': [
  'error', { domains: ['color', 'spacing'] }
]
```

Don't use it as your gate. It only recognises Atlassian's own `@atlaskit/tokens` and needs a
CSS-in-JS surface, so it is not a drop-in for your system. If you study its source, pin it:
its rule metadata moved 16.0.0 to 16.0.1 to 16.1.1 within days. It is proof the pattern
ships in production, so that when you build your own you know you are not chasing something
imaginary.

## Loose types are permission

See `contract-example/`. The design agent reads your `<Name>Props` interface, not your prose.
A loose type is permission: `variant?: string` lets it reach for `<Button variant="cta">`,
which matches nothing in your CSS, so the button renders unstyled and nothing errors. The
tight version, `variant?: 'primary' | 'ghost'`, is the instruction. You did not write a
better prompt; you narrowed a type. The tool resolves your `.d.ts` through a real TypeScript
checker, so upstream type bugs propagate as-is: a wrong contract is wrong in every screen the
agent ever builds.

## Two instruments, two jobs

The gate is mechanical and answers "did an off-system value get in." It doesn't prove the
page is any good. For that, the tool's own rubric is Styled, Complete, Plausible: the tokens
are visibly applied, the composition renders whole, and someone who authored the system would
recognise it as sensible. That is judgment, not a gate; do not build a grader for it, and do
not confuse it with the token check. Confusing the two is how people ship a page that passes
every lint and looks like nothing.
