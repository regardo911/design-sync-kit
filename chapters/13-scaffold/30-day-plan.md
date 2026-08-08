# Your next 30 days: Chapter 13

Not "get good at this." Dates and deliverables. You have done every one of these once
already, on Harbor. The plan is doing them again, on purpose, in order, on something that
is yours.

- **Day 7**: first component synced and obeying its contract.
- **Day 14**: the token gate and the contrast gate both failing builds on real violations.
- **Day 21**: a real backend behind a real form.
- **Day 30**: a live URL on a custom domain that stays in sync.

The one thing nobody does on their first project and everybody does on their second is set
it up right from the start. So wire the round-trip from the very first commit, before there
is anything to sync: add the MCP server, run `/design-login`, commit an empty
`.design-sync/conventions.md` wired via `readmeHeader`, and point `guidelinesGlob` at where
your docs will live.

Then copy the reusable pieces forward. `scaffold/new-project.sh` does exactly that: it
drops the token gate, the contrast checker, the conventions validator, the wired config
shape, and the six-line gitignore block into a fresh repo. Ten minutes of copying replaces
the days you spent learning what to copy. The rules change per project; the machinery does
not. Repoint the checkers at your new token files and keep `--max-warnings=0`.
