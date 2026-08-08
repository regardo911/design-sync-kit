# Chapter 12: When /design-sync breaks (and it will)

Someone who loves this tool wrote the truest sentence in the research: "Love it but design
sync and design login doesn't work on Claude desktop. I hate having to redownload the bundle
every time." Love it, but. This surface is in beta and it shows its age. "It is beta" is an
excuse, not a runbook, so this folder is the runbook.

## In this folder

- `tag-matrix.md`: the symptom-to-fix table, the strings that mean specific things, and the
  `grep ASSUMPTION` discovery trick.
- `manual-bundle-fallback.md`: the four-step escape hatch for when the sync is broken and the
  deadline is not.
- `break-recover-demo.sh`: the env-var off switch you can flip yourself.

## First move when anything is off

`/design status`. It reports which design system is your default and whether you are
authorized, and a large share of "it is broken" is really "I am not authorized and no error
told me plainly." Run it once early so you know what healthy looks like before something is
wrong. Then, if the login will not take, remember the most-reported failure in the whole
corpus: the command is `/design-login`, not `/login`.

## The break/recover demo

One environment variable reproducibly disables the sync, so you can trigger the failure on
purpose and know the move before you meet it for real:

```bash
bash break-recover-demo.sh
```

It sets `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1`, tells you the exact string the tool
prints when you then attempt a sync in your own Claude Code, and clears the variable to
recover. Seeing the sync actually refuse needs your own paid tool, so the script states the
tool's message rather than faking it.

## Into your own runbook

Copy the tag matrix and the manual fallback into your own runbook, where you can find them at
2 a.m. Read `hypothesis:` lines as leads, not instructions: run the verify step, and if it
does not confirm, drop the guess and diagnose from the error text, which is the only thing
that is actually true. Your first theory about why the sync broke is a hypothesis too.
