# The resync verdict: Chapter 8 (also Appendix A5)

The reconciliation runs an idempotent driver. It is a tool you drive against a live
synced project, so it needs your own paid Claude Design and Claude Code; there is no
offline run of it. This file is the field reference for the one verdict JSON it prints
(and writes to `ds-bundle/.resync-verdict.json`).

```bash
node .ds-sync/resync.mjs --config .design-sync/config.json --node-modules <nm> \
  --out ./ds-bundle --remote .design-sync/.cache/remote-sync.json
```

The driver is idempotent. If a stage fails, fix it and run the exact same command
again. A mid-run abort leaves the project un-anchored. That's the documented safe
state: the next sync re-verifies everything and re-uploads, so nothing silently rots. The
anchor is written last, and it only ever vouches for a fully-applied state.

## Two partitions, two questions

The diff sorts your components two ways at once.

- **verification** asks *what needs looking at again* (unchanged / changed / added).
  Unchanged components skip grading entirely.
- **upload** asks *what files the project is missing*. It works off source hashes, not
  renders.

The rule the tool states as a flat prohibition: **never scope uploads by the
verification partition.** A `.d.ts`-only change is visually unchanged but its hash
moved, so it must still ship. Upload only what needs re-verifying and you skip it, the
uploaded project keeps the old contract, and the agent codes against the stale type
forever. The contract is the thing that moved.

Reconciliation is a computed diff against the anchor `_ds_sync.json`, not a merge. The
converter never writes or deletes anything in your owned `previews/`.

## The fields that demand action

```
ok: false                    a stage failed; stages.<name> says which. fix and re-run.
learningsUnmerged            fails ok on its own: run findings did not merge where they belong.
verification.pendingGrade    components still waiting on a grade.
verification.canary          pipeline churn; grades kept. widespread divergence -> --force.
verification.removed         components the diff dropped.
upload.styling: true         styling changed; upload it.
upload.any: true             there is something to upload.
upload.deletePaths           pass this delete list verbatim when you upload.
```

## The orphan you can only clean up once

A component uploaded by an earlier batch and then dropped, renamed, or regrouped later
in the same run is invisible to every future diff, because anchor-based diffs only see
what the anchor records. The run that drops it is the only moment it can be cleaned up.
Skip it and the orphan is permanent.
