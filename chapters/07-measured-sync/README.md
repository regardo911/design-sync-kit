# Chapter 7: Stop the token bleed

The number-one reason people quit this tool is not that it failed. It is that it worked and
the meter ran out before they had anything to show. Fifteen minutes to burn a plan's usage,
in a couple of testimonials with six-figure view counts. The optimisation is not a trick you
invent; it ships in the tool, and it appears once, in a parenthetical, at a moment you are
not reading carefully.

## One file, on purpose

`sync-routine.md` holds the measured routine, and nothing else, on purpose. There is no cost
printed anywhere in this kit. The book refuses to hand you its numbers, because a sync's cost
depends on your repo, your slider setting, and your cache state. You measure your own.

## Why there is no fixture here

The routine drives `/design-sync`, `/usage`, and `ccusage` against a real session, so it
needs your own paid Claude Code and Claude Design. `ccusage` reads token counts already on
your disk, but the numbers only exist once you have run a real sync. Anything this kit
printed as a "before and after" would be a synthetic cost table, which is exactly what
Chapter 7 forbids.

## The two facts that make it cheap

The slider decides what one sync costs: floor cards everywhere (fastest), rich previews for a
core set, or author everything (the default people accidentally accept and tweet about six
hours later). All three import every component fully functional; the slider only decides which
get an expensive verified preview card.

The anchor decides what every sync after the first one costs. It records content hashes of
what it verified, and on the next sync unchanged components skip grading entirely. The hours
were a setup cost. Read `sync-routine.md` for the version check that decides whether your
`/usage` number is real, and the cache split that decides whether it is honest.
