# Reconcile runbook: Chapter 8

Priya's PR merged. It was good work: she renamed a prop, split a component, updated the
call sites. The build is green. Your canvas now describes an app that no longer exists.
Nothing was done wrong. That is the whole problem, and it is why the answer is a diff,
not a meeting.

Run this on the rhythm of your merges, not the rhythm of your panic. A reconciliation
after one merge is a tiny diff. A reconciliation after three weeks is a mountain where
the orphan trap is genuinely dangerous. Same total work, wildly different risk.

## The drill

1. **Baseline.** Sync cleanly so the anchor and your repo agree. Thursday-morning state.
2. **Diverge like a real team.** Change `Button.d.ts` and nothing else: `variant?: string`
   becomes `variant?: 'primary' | 'ghost'`. The rendered button is pixel-identical. The
   contract underneath it is not.
3. **Run the driver** (see `resync-verdict.reference.md` for the command and the fields).
   Read the verdict. The `.d.ts` change lands in the **upload** partition even though
   **verification** files it under unchanged, because the hash moved and the render did
   not. Ship it anyway.
4. **Confirm the round-trip closed.** The code-only change is now in the uploaded project;
   the canvas reflects the contract, not just the appearance.

If a reconciliation does something you did not expect, or runs longer than you are
comfortable with, stop it. Ctrl-C is safe: the anchor has not been written, so the
project is un-anchored, and the next run picks up cleanly. Confirm the target with
`/design status`, then run the exact same command again.

## Before every sync

Look at where `.design-sync/config.json` points. A sync is not additive; it makes the
project match your repo, and "match" includes deleting what your repo does not have.
Someone reported a `/design-sync` that pushed to the wrong target, and the destination is
four seconds from your eyes.

## Promote a preview or lose it

A generated preview lives in `.design-sync/.cache/previews/`, which is gitignored and
regenerated every build. Hand-edit it and your work vanishes on a fresh clone, with no
warning, because from git's view you never changed a tracked file. To keep it, copy it
into `.design-sync/previews/` minus its first line (the ownership marker) and commit it.
Owned copies win and re-syncs leave them alone.

## Catch drift before it catches you

The token gate answers "is this value off-system." It cannot answer "does this look
different than yesterday." A layout can collapse using perfectly legal tokens. The
instrument for *changed* is visual regression testing: see `vrt.example.spec.ts`.
