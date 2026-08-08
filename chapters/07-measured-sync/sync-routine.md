# The measured sync routine: Chapter 7

This kit does not print a sync's cost, and that is on purpose. The book refuses to hand
you its numbers ("numbers you produced rather than numbers I claimed"), because a sync's
token cost depends on your repo, your slider setting, and your cache state. You measure
your own. What follows is the routine, not a result.

This whole routine needs your own paid Claude Code and Claude Design. Nothing here runs
offline, and there is no fixture, because the thing being measured is a real session.

## The one fact that decides if the number is real

`/usage` totals only reset on `/clear` from Claude Code **2.1.211**. On older builds the
totals keep accumulating across `/clear`, so your "after" is contaminated with history and
you cannot see it. Check the version first, or do not trust a single number.

```
1. claude --version                          # confirm >= 2.1.211
2. /clear                                     # reset session totals to zero
3. /design-sync Harbor                        # at the scope question, choose floor cards (fastest)
4. /usage                                     # Total cost + the skill/subagent attribution
5. npx ccusage@latest session --breakdown     # split cache-create vs cache-read
6. change one component, /clear, re-sync       # the anchor skips the unchanged rest
```

## Read it honestly

- The `/usage` dollar figure is "computed locally from token counts and may diverge from
  the actual bill." Label any mention of it an estimate; the authoritative number is the
  Claude Console.
- `/usage` is spend. `/context` is context-window occupancy. Different commands.
- The attribution breakdown is machine-scoped: it excludes your other devices and anything
  you did on claude.ai.
- Split the cache every time. A before-and-after that does not separate cache-read from
  cache-create is partly measuring how warm the cache happened to be, not your routine.

## Why the second sync is nearly free

The first sync is high-fidelity by design: it visually verifies every component preview,
which is where your hours and tokens go. It writes an anchor (`_ds_sync.json`) recording
what it verified. On the next sync, unchanged components skip grading entirely, not "grade
faster," skip. The hours were a setup cost. Change one component and re-sync, and only that
one is re-verified.

The cheapest sync is the one you did not need: do your ideation somewhere cheap. Every
vague prompt at the canvas is a full round trip through the design agent, spending from the
same pool your syncs draw on. Arrive knowing what you want.
