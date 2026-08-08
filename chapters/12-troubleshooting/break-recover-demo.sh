#!/usr/bin/env bash
# break/recover demo — Chapter 12. The env-var half runs bare; SEEING the sync refuse
# needs your own Claude Design, so this sets the switch and tells you the exact string the
# tool prints, rather than faking it.
#
# The point: one env var reproducibly disables the sync, so you can trigger the failure on
# purpose and know the move before you see it for real.

echo "setting CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1 (the sync's off switch)"
export CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1
echo "now the variable is: CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=$CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC"
echo
echo "with it set, attempting /design-sync in your own Claude Code prints, verbatim:"
echo '    Claude Design is disabled because nonessential network traffic is restricted.'
echo
echo "recover by clearing it:"
unset CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC
echo "now unset: [${CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC:-<empty>}]  -> the capability returns"
