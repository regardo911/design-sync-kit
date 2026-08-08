# Chapter 5: Your design system, written for machines

There is no `DESIGN.md` that Claude Design reads. That is a community convention with no
tool file behind it. The real committed artifact is `.design-sync/conventions.md`, wired
through `readmeHeader` in your config, and its reader is a design agent that will not run
your build and cannot check anything. It gets the README and the bound artifacts, nothing
else, hundreds of times, for people who never see the file.

## In this folder

- `conventions.example.md`: the four-concern skeleton to fill in with your real names.
- `config.example.json`: `readmeHeader` and `guidelinesGlob` wired.
- `validate-conventions.sh`: the checker below (runs offline, bash).
- `fixtures/`: a `conventions.md` naming three variables and a `dist/styles.css` missing
  one, so the validator has something to catch.

## The one command

```bash
bash validate-conventions.sh
```

Expected output on the shipped fixture:

```
NOT IN STYLESHEET: --gap-medium
```

Exit code 1. The fixture's `conventions.md` names `--gap-medium`; its `styles.css` never
declares it. That is the exact failure that poisons a design agent. A conventions file can
name a variable that does not resolve. The agent then writes vocabulary that resolves to
nothing, and ships silently unstyled output. A file that lies is worse than none.

## Success looks like

A green run (exit 0) means every `var(--*)` your conventions file names exists in your
compiled stylesheet. This is not authoring; it is verification, and it is a standing job.
Your components get refactored and your conventions file does not notice, so re-run this
against every fresh build. Content belongs to its authors; your standing job is keeping it
true.

## On your own project

Point it at your real files:

```bash
bash validate-conventions.sh .design-sync/conventions.md dist/styles.css
```

Write the file to one test, applied to every sentence: could the design agent act on this
without guessing? "Follow the design system's conventions" fails it. Delete the wish and
write the convention. Teach this system's idiom, never an imported one; if you are
prop-based, do not describe it in Tailwind's dialect because Tailwind is familiar.

## Tokens as files, the optional rung

If you want portable tokens, the format is DTCG, stable version `2025.10` (a W3C Community
Group Final Report, not a Standard). Style Dictionary turns those files into CSS or TS, but
pin it (`style-dictionary@5.5.0`), it needs Node 22+, and the current stable line does not
fully support the current stable format yet. This is an upgrade, not a prerequisite. A
conventions file naming real CSS variables beats a token pipeline you do not trust, so this
kit ships the validator and the templates and leaves the token pipeline to Appendix A2.
