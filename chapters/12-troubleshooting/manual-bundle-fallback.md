# The manual bundle fallback: Chapter 12

For when the sync is broken and the deadline is not. A workaround, not a way of life, but
it ships when nothing else will. Write it down before you need it, because you will reach
for it on a bad day and a bad day is the worst time to improvise a workflow.

1. In Claude Design, export the current project as a bundle, the same download the
   round-trip normally automates for you.
2. Drop it into your repo where the components live, and diff it against what is already
   there so you see exactly what changed instead of blindly overwriting.
3. Bring the real changes across by hand, component by component, keeping your owned
   `previews/` files (the converter never touches them anyway).
4. Commit that as its own step, separately, so the returning sync has a clean point to
   reconcile from.

Remember the safe-state guarantee from Chapter 8: a mid-run abort leaves the project
un-anchored, which the next sync fully re-does, so interrupting a broken sync never
corrupts anything. The manual path is a detour, not a demolition.
