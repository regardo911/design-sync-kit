# Chapter 13: It shouldn't look vibe-coded: your next 30 days

Ten seconds is how long it takes, and the person doing the judging is the one signing the
check: "if you can tell claude code designed your website in 10 seconds, so can your client."
You already solved this, in Chapter 5, and you did not realise it at the time. Output looks
machine-made because the machine was handed machine parts. The moment it was handed your
parts and your vocabulary, it stopped. The anti-slop chapter and the design-system chapter
were always the same chapter.

## The two pieces

- `scaffold/`: a fresh-repo starter with the config wired and a `new-project.sh` that copies
  the reusable machinery forward.
- `30-day-plan.md`: dates and deliverables, not "get good at this."

## Scaffold a new repo, wired from commit 1

The one thing nobody does on their first project and everybody does on their second is set it
up right from the start. So wire the round-trip before there is anything to sync:

```bash
bash scaffold/new-project.sh ../my-next-app
```

That drops the conventions validator, both token-gate layers, and the contrast gate into a
`gates/` folder, plus a `.design-sync/config.json` with `readmeHeader` and `guidelinesGlob`
already wired, an empty `conventions.md` to fill as components arrive, and the six-line
gitignore block. The rules change per project; the machinery does not. Repoint the checkers at
your own token files and keep `--max-warnings=0`.

## The 30 days

Ten minutes of copying replaces the days you spent learning what to copy. `30-day-plan.md` is
the schedule: first component synced by day 7, both gates failing on real violations by day
14, a real backend by day 21, a live URL on a custom domain by day 30. You have done every one
once already. The plan is doing them again, on purpose, in order, on something that is yours.
