#!/usr/bin/env bash
# conventions validator — Chapter 5 (also Appendix A2).
# A conventions file that names a variable the stylesheet does not declare is worse
# than none: the agent trusts it and ships silently unstyled output. Run this before
# every commit and after every rebuild.
#
# The bash shebang is load-bearing. This exact pipeline is fenced `bash` in the book
# and works under bash; under macOS-default zsh the ${v#var(--} removal string is read
# as a glob and it dies with `zsh: bad pattern: var(--`. See GOTCHAS.md.
#
# usage:
#   bash validate-conventions.sh                                  # runs the fixture
#   bash validate-conventions.sh path/to/conventions.md path/to/dist/styles.css
# exits non-zero if the conventions file names a var(--*) missing from the stylesheet.

conv="${1:-$(dirname "$0")/fixtures/conventions.md}"
css="${2:-$(dirname "$0")/fixtures/dist/styles.css}"

# the book's pipeline, verbatim, with the two paths swapped for the reader's own.
# every class, token and variable your file names must exist in the real build
out=$(grep -o 'var(--[a-z0-9-]*)' "$conv" | sort -u \
  | while read -r v; do
      n=${v#var(--}; n=${n%)}
      grep -q -- "--$n" "$css" || echo "NOT IN STYLESHEET: --$n"
    done)

[ -n "$out" ] && { printf '%s\n' "$out"; exit 1; }
exit 0
