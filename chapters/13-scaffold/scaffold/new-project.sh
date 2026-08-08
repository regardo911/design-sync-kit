#!/usr/bin/env bash
# scaffold a design-led repo — Chapter 13. Copies the reusable machinery forward into a
# fresh repo, wired from commit 1. The rules change per project; the machinery does not.
# Repoint the checkers at your own token files afterward and keep --max-warnings=0.
#
# usage:
#   bash new-project.sh ../my-next-app
# creates the target if missing and drops in: the conventions validator, both token-gate
# layers, the contrast gate, the wired config + conventions skeleton, and the gitignore.

set -e
target="${1:?usage: bash new-project.sh <target-dir>}"
here="$(cd "$(dirname "$0")" && pwd)"
kit="$here/../.."   # chapters/

mkdir -p "$target/.design-sync" "$target/gates"

# the checkers, repoint them at your own token files
cp "$kit/04-first-round-trip/is-it-syncable.sh"            "$target/gates/"
cp "$kit/05-design-system-as-code/validate-conventions.sh" "$target/gates/"
cp "$kit/06-token-gate/token-gate.mjs"                      "$target/gates/"
cp "$kit/06-token-gate/stylelint.config.json"              "$target/gates/"
cp "$kit/11-accessibility-gate/contrast-gate.mjs"          "$target/gates/"

# the config wired before there is anything to sync
cp "$here/.design-sync/config.json"      "$target/.design-sync/"
cp "$here/.design-sync/conventions.md"   "$target/.design-sync/"
cp "$here/.gitignore"                    "$target/.gitignore"

echo "scaffolded $target:"
echo "  gates/          the syncable check, the validator, both token-gate layers, the contrast gate"
echo "  .design-sync/   config.json (readmeHeader + guidelinesGlob) and an empty conventions.md"
echo "  .gitignore      the six regenerated-state lines"
echo
echo "next: add the MCP server and /design-login, then write your first component."
