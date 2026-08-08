# Chapter 4: Your first clean round-trip

Closing the loop drives the paid tools you already own, so most of this folder is a
checklist and a set of gotchas. One thing here does run offline, with no account and no
key, and it is the one to run first.

Someone did everything right and got stopped by a command that does not exist. The login
command is not `/login`. It is `/design-login`. That is the single most-reported way to
fail at step one, and the fix is nine characters.

## Before anything else: is this folder even syncable?

`/design-sync` moves a **component library**: the button, the card, the input box you wrote
once and reuse everywhere. It has no use for a finished website. Point it at a folder of
pages and it stops and asks you where to aim instead, which reads like a failure the first
time you see it.

Ask before you spend a run finding out. Runs offline:

```bash
bash is-it-syncable.sh              # this folder
bash is-it-syncable.sh ../my-app    # any folder you name
```

A website answers like this, and exits 1:

```
  no   package.json (this folder is not a package)
  no   dist/ (nothing built yet)
  no   component source (.tsx or .jsx files)

NOT SYNCABLE YET, and no command will change that.
```

A library answers like this, and exits 0:

```
  yes  package.json
  yes  dist/ (3 files)
  yes  component source (found ./src/Button.tsx)

SYNCABLE. run /design-sync <a name for the project> from here.
```

Three noes means this is a website, not a design system, and no command fixes that. One no
against `dist/` means you have the parts and you have not built them: run your build and
try again. The nastiest case is a `dist/` that exists and is empty, because a build script
that forks a watcher can exit 0 having written nothing. The checker calls that one out
separately rather than passing it.

## The two commands, once per machine

```bash
claude mcp add --scope user --transport http claude-design https://api.anthropic.com/v1/design/mcp
```

```
/design-login
```

The server name is `claude-design`, with a hyphen, because that is what the official
article prints and everything downstream assumes it. The name in that command is a local
alias you choose, so an underscore is not referencing a missing server; it is just wrong
the way a misspelled variable is wrong. Then sync, naming the project:

```
/design-sync Harbor
```

That trailing word is a project hint and the only argument the command takes. There are no
flags. If you reach for `--push` or `--react`, you are inventing an interface.

## The checkpoint is a file, not a feeling

A completed sync leaves `.design-sync/config.json` holding both a `projectId` and a `pkg`.
If both are present, this is a re-sync, which is the cheap kind. That single fact is the
difference between the hours the first sync took and the minutes the next one takes.

If you have an old `design-sync.config.json` at the repo root, move it and commit the move:

```bash
mkdir -p .design-sync && mv -n design-sync.config.json .design-sync/config.json
```

## When the login will not take

`/design-login` needs an interactive terminal, a real TTY, not a chat box that runs
commands for you. That requirement matches the desktop-login failures people report. It is
also closed on Bedrock, Vertex, and other third-party providers. And if your environment
restricts nonessential network traffic, the whole feature switches itself off and says so.
Run `/design status` early, before you need it, so you know what healthy looks like.
