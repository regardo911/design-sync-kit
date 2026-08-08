# Example: one change, end to end

Harbor needs a dark mode. That's the whole task, and it's a fair one: a designer changes some
token values, the round-trip carries it into the repo, and it ships.

Here's that change moving through a real week, and where each file in this kit plugs in. Two
of these steps happen in your own Claude workspace and two happen here, on your machine. The
split matters, so it's marked at every step.

## Monday: before you sync, make sure your conventions file is still true

Your `conventions.md` is what the design agent reads. If it names a token your stylesheet
dropped three refactors ago, the agent writes vocabulary that resolves to nothing, and you get
silently unstyled output that no error explains.

**Runs here:**

```bash
bash chapters/05-design-system-as-code/validate-conventions.sh
```

```
NOT IN STYLESHEET: --gap-medium
```

Exit 1. The conventions file promises `--gap-medium`; the compiled stylesheet has no such
variable. Fix one side or the other before you sync, because everything downstream trusts this
file. Point it at your own pair when you're past the fixture:

```bash
bash chapters/05-design-system-as-code/validate-conventions.sh .design-sync/conventions.md dist/styles.css
```

## Tuesday: the round-trip itself

**Runs in your workspace.** `/design-sync` pushes your real components up, and the design agent
builds the dark variant out of your actual parts instead of generic ones. This kit ships the
files that trip consumes (`conventions.md`, the config, your component contracts) and it does
not simulate the sync. There's no output to paste here, because the only honest output is the
one you watch in your own session.

What you should see: a dark mode built from your tokens, not invented ones. If it comes back
generic, the problem is upstream in your contracts, and Chapter 6 is where that gets fixed.

## Wednesday: check what came back

The agent is confident. Confidence is not a gate. Run the token gate on what landed:

**Runs here:**

```bash
node chapters/06-token-gate/token-gate.mjs chapters/06-token-gate/fixtures/off-token.tsx
```

```
chapters/06-token-gate/fixtures/off-token.tsx:6  raw colour (use a var(--token) instead): <div style={{ color: '#7c3aed', padding: '13px' }}>
chapters/06-token-gate/fixtures/off-token.tsx:6  raw spacing (use a spacing token): <div style={{ color: '#7c3aed', padding: '13px' }}>
chapters/06-token-gate/fixtures/off-token.tsx:7  raw colour (use a var(--token) instead): <span style={{ background: 'rgb(124, 58, 237)' }}>Book now</span>

3 off-token value(s). the gate exits non-zero, the same as --max-warnings=0.
```

Three raw values that should have been tokens. Layer one (Stylelint) does the same job for
`.css` files. Fix them, re-run, and the gate goes quiet.

## Thursday: the check nothing else you own can do

Now the token gate passes. Every value is an approved token. Your conventions file is true.
Ship it?

No. Run the contrast gate, because it's the only instrument here that reasons about *resolved
values per theme* instead of token names:

**Runs here:**

```bash
node chapters/11-accessibility-gate/contrast-gate.mjs
```

```
ok   light: --text-body on --surface-1 = 17.40
FAIL dark: --text-body on --surface-1 = 3.29 (need 4.5)
```

Same two token names. Same component. Same line of code. Passing in light at 17.40 and failing
in dark at 3.29, and nothing else in your stack can see it, because your conventions file names
tokens and your token gate checks that you used approved ones. Both did their job. Contrast
lives in the pair, and the pair only exists at render time, in a theme.

This is the entire reason the dark-mode task was more dangerous than it looked.

### The fix, and the nudge that isn't enough

Lighten the foreground in the failing theme's map only. Your first instinct will probably be
too timid. Mine was:

```json
"dark": { "--text-body": "#a0a0a0", "--surface-1": "#3a3a3a" }
```

```
FAIL dark: --text-body on --surface-1 = 4.35 (need 4.5)
```

Still failing. 4.35 looks close enough to argue with, and that's exactly why the number beats
an opinion. Go further:

```json
"dark": { "--text-body": "#b0b0b0", "--surface-1": "#3a3a3a" }
```

```
ok   dark: --text-body on --surface-1 = 5.24
```

Change the value in the failing theme only. If both themes reference one shared `--text-body`,
you don't have a contrast problem you can fix cleanly, you have a theming structure that needs
per-theme values first.

### Same run, tap targets

Add a `targets` array and the gate checks the 24 by 24 rule with its spacing exception:

```json
"targets": [ { "name": "icon-btn", "size": 20, "gap": 8 },
             { "name": "toolbar-icon", "size": 20, "gap": 2 } ]
```

```
ok   target icon-btn: 20px, gap 8px
FAIL target toolbar-icon: 20px with 2px gap (24px circles overlap)
```

Both icons are 20px. The isolated one passes because 24px circles centred on it clear its
neighbour. The one crammed into a toolbar doesn't. Size it up or space it out.

## Three weeks later: someone renames a prop

**Runs in your workspace.** A teammate's merge lands and your canvas now describes an app that
no longer exists. Nobody did anything wrong. Reconciliation is a computed diff against the
anchor, not a merge button, so read `chapters/08-drift-recovery/resync-verdict.reference.md`
for the verdict fields before you drive the driver, and keep the one rule that saves a re-sync:
never scope uploads by the verification partition. A `.d.ts`-only change looks visually
unchanged and must still ship, because the contract moved.

## Next project: don't rebuild any of this

**Runs here:**

```bash
bash chapters/13-scaffold/scaffold/new-project.sh ../my-next-app
```

The gates, the wired config, and the gitignore block land in a fresh repo before there's
anything to sync. Ten minutes of copying replaces the days you spent learning what to copy.

## Where each piece plugs in

| When | What you run | Where | What it catches |
|---|---|---|---|
| Before a sync | `validate-conventions.sh` | here | a conventions file naming tokens that don't resolve |
| The sync | `/design-sync` | your workspace | nothing; this is the work, not a check |
| After a sync | `token-gate.mjs` + Stylelint | here | raw hex, `rgb()`, off-scale spacing |
| Before you ship | `contrast-gate.mjs` | here | a pair that passes in light and fails in dark |
| When it drifts | `resync.mjs` | your workspace | what moved, and what must still upload |
| Next project | `new-project.sh` | here | starting from zero again |

Two of those six run in your workspace, and this kit will never pretend otherwise. The other
four run on your machine in under a second, and they're the reason you can hand a dark mode to
a client without guessing.
