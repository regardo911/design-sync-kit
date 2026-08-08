# Chapter 8: When the repo drifts

Priya's PR merged on Thursday. She renamed a prop, split a component, updated the call sites.
The build is green, the team is happier, and your canvas now describes an app that no longer
exists. Nobody did anything wrong. That is the whole problem, and it is why the answer is a
diff, not a meeting.

## In this folder

- `gitignore-block.txt`: the exact six lines of regenerated state to ignore.
- `resync-verdict.reference.md`: the driver command and the verdict fields it prints.
- `reconcile-runbook.md`: the break-it-on-purpose drill and the daily habits.
- `vrt.example.spec.ts`: visual regression reference, for catching drift before it ships.

The reconciliation driver runs against a live synced project, so it needs your own paid
tools. There is no offline run of it; these files are the field references you read while you
drive it.

## The mental model that is most of the fix

There are not two copies of one thing. There are two stores with two jobs. The repo carries
the inputs (config, owned previews, `NOTES.md`). The uploaded project carries the anchor
(`_ds_sync.json`), a record of what was last agreed. The disagreement between them is not two
rival truths; it is a diff, and a diff is a thing you can compute. That is why this is
solvable and a Figma-versus-codebase standoff is not.

## The rule that saves a re-sync

The diff sorts your components into two partitions. Verification asks what needs looking at
again; upload asks what files the project is missing. Never scope uploads by the verification
partition. A `.d.ts`-only change is visually unchanged, so verification files it under
unchanged, but its hash moved, so it must still ship. Skip it and the agent codes against the
stale contract forever. See `resync-verdict.reference.md` for the full field list.

## Catch drift before it catches you

The token gate answers "is this value off-system." It is blind to "does this page look
different than yesterday," because a layout can collapse using perfectly legal tokens. The
instrument for changed is visual regression testing. `vrt.example.spec.ts` ships the
three-line `toHaveScreenshot()` test and the env-pinning lesson, and it ships no baseline on
purpose: baselines are per platform, the first CI failure is a missing baseline rather than a
pixel diff, and a committed baseline would read as ground truth and hide the lesson.

## Wire it into your repo

Paste `gitignore-block.txt` into your `.gitignore`. Run the drill in `reconcile-runbook.md`
once against Harbor so the first time you see a real divergence you already know the move: it
is Ctrl-C safe, the driver is idempotent, and you reconcile on the rhythm of your merges, not
the rhythm of your panic.
