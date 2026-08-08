#!/usr/bin/env bash
# is this folder syncable? — Chapter 4. Runs offline, no deps, no account.
#
# /design-sync converts a component library. It has no use for a finished website.
# This asks the question the sync asks, before you spend a run finding out: does
# this folder hold parts, or pages? Point it at any folder you own.
#
# usage:
#   bash is-it-syncable.sh                 # checks the current folder
#   bash is-it-syncable.sh ../my-app       # checks a folder you name
# exit 0 syncable, exit 1 not, with the reason named.

dir="${1:-.}"
[ -d "$dir" ] || { echo "no such folder: $dir"; exit 2; }
cd "$dir" || exit 2

echo "checking $(pwd)"
echo

missing=0
have() { printf '  yes  %s\n' "$1"; }
lack() { printf '  no   %s\n' "$1"; missing=$((missing+1)); }

# 1. a package manifest. without it there is no package to convert.
[ -f package.json ] && have "package.json" || lack "package.json (this folder is not a package)"

# 2. built output. the sync uploads dist/, not your source.
if [ -d dist ] && [ -n "$(ls -A dist 2>/dev/null)" ]; then
  have "dist/ ($(ls dist | wc -l | tr -d ' ') files)"
elif [ -d dist ]; then
  lack "dist/ exists but is empty (run your build)"
else
  lack "dist/ (nothing built yet)"
fi

# 3. component source. a site of .html pages is not a component library.
src=$(find . -path ./node_modules -prune -o \
  \( -name '*.tsx' -o -name '*.jsx' \) -print 2>/dev/null | head -1)
[ -n "$src" ] && have "component source (found $src)" \
               || lack "component source (.tsx or .jsx files)"

# 4. storybook is optional. it buys you verification, so say when it is there.
sb=$(find . -path ./node_modules -prune -o -name 'main.*' -path '*storybook*' -print 2>/dev/null | head -1)
[ -n "$sb" ] && printf '  yes  storybook config (optional, gives you verified previews)\n' \
             || printf '  ~    no storybook (optional, the sync still works without it)\n'

# 5. already synced? then the cheap path applies.
if [ -f .design-sync/config.json ]; then
  grep -q projectId .design-sync/config.json 2>/dev/null \
    && printf '  yes  synced before (re-syncs skip whatever has not changed)\n'
fi

echo
if [ "$missing" -eq 0 ]; then
  echo "SYNCABLE. run /design-sync <a name for the project> from here."
  exit 0
fi

cat <<'EOF'
NOT SYNCABLE YET, and no command will change that.

/design-sync moves a component library: the button, the card, the input box you
wrote once and reuse everywhere. A folder of finished pages has nothing in it for
the design agent to build with, so the sync stops and asks you where to point it.

If the three lines above are all "no", this is a website, not a design system.
That is not a fault. It means the sync is not the tool for this folder yet.
If only dist/ is missing, you have the parts and you have not built them. Build,
then run this again.
EOF
exit 1
