# gotchas

things that actually bit, with the cost. lowercase because these were typed mid-task.

## the conventions validator dies under zsh

the grep pipeline in `validate-conventions.sh` is fenced `bash` in the book, and it is
correct bash. paste it into macOS-default zsh and it dies:

```
zsh:1: bad pattern: var(--
```

reproduced it building this kit. the `${v#var(--}` removal string is read as a glob under
zsh and it chokes on the unbalanced `(`. exit 1, no output. that is why the file carries a
`#!/usr/bin/env bash` shebang: run it with `bash validate-conventions.sh` and it never sees
zsh. the book's prose says bash and the code is bash, so nothing in the book is wrong here.
it is a paste-into-the-wrong-shell trap, and it is real: the default shell on this machine is
zsh, so `bash file.sh` is load-bearing, not decoration.

## a fixture stylesheet that "passed" when it should have failed

first cut of `fixtures/dist/styles.css` had a comment that literally spelled out the missing
token name. the validator greps the stylesheet for `--<name>`, and grep does not care that
the match is inside a comment. so the missing token looked present, the validator exited 0,
and the whole demonstration was broken with no error. cost: one confused debugging pass.
the fix was to keep the missing token out of the file entirely, comment included. lesson the
book already teaches, learned again from the other side: grep matches text, not meaning.

## the demo's failure printed to stderr and the test missed it

`server-only-demo/run.sh` prints `BUILD FAILS: ...` to stderr, on purpose, because that is
where a build error belongs. the first test helper only captured stderr on a non-zero exit,
and the demo exits 0 (it succeeded at demonstrating the failure). so the test read empty
stdout and reported a false fail. switched the helper to `spawnSync`, which returns both
streams whatever the exit code. a checker that only reads one stream is half a checker.

## an empty dist/ looks built

writing the ch04 syncable check, the first cut asked `[ -d dist ]` and stopped there. that
passes a folder whose build wrote nothing, which is the exact case the book warns about: a
build script that forks a watcher exits 0 having produced no files. reproduced it by deleting
the one file out of a working `dist/` and watching the check still say yes. now it tests that
the directory is non-empty and reports `dist/ exists but is empty (run your build)` as its own
line, separate from `dist/` missing entirely. two different problems, two different fixes.

## the login command is not /login

the book's single most-reported setup failure. people type `/login`; the command is
`/design-login`. `/login` is a different command for a different job and will never authorize
a design connection. two causes travel with it, both doc-sourced: `/design-login` needs an
interactive terminal, and the whole feature is closed on Bedrock, Vertex, and other
third-party providers. someone lost a day to a hyphen and a prefix.

## the token gate from the docs exits zero

the book's whole chapter-6 point. three of the four token-lint tools ship at warning
severity, ESLint exits 0 if warnings are at most `--max-warnings`, and `--max-warnings`
defaults to `-1`, so warnings are not checked at all. copy the config, watch CI go green,
ship the bad value. recommend by name: run `--max-warnings=0`, or set severity to error. a
warning that cannot fail a build is a comment.

## NEXT_PUBLIC_ freezes at build time

a `NEXT_PUBLIC_` value is find-and-replaced into the bundle as a literal string at build
time, so it freezes. rotate the key in your dashboard and the live site keeps the old one
until you rebuild. set variables first, then deploy; rotate, then rebuild. and unprefixed is
not a synonym for safe: a legacy `env` block, a server-to-client prop, and a `.bind()` arg on
a server action all reach the browser regardless of prefix.

## RLS is off by default on anything an agent scaffolds

RLS is on by default only for tables you create by clicking around the dashboard's table
editor. anything created in SQL or a migration lands with RLS off, which is plain Postgres's
default, and an AI agent writing your schema is exactly that path. an unprotected public
table exposes full CRUD to the internet, not just reads. assume off, run the thirty-second
`rls-curl-check.sh`, and let the empty array change your mind.
