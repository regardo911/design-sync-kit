#!/usr/bin/env bash
# server-only guard demo — Chapter 10. Runs OFFLINE. Needs the `server-only` npm
# package (two files, no deps of its own): `npm install` at the repo root gets it.
#
# `import 'server-only'` resolves two ways by build condition. In a client bundle it
# resolves to a module that throws, so the build fails. In a server context it
# resolves to an empty module and the import is a no-op. This shows both, with the
# real package, on your machine, no keys.

cd "$(dirname "$0")" || exit 2

if [ ! -d ../../../node_modules/server-only ]; then
  echo "server-only is not installed. run 'npm install' at the repo root first."
  exit 2
fi

echo "1. a 'use client' bundle imports the guarded server file:"
# default (browser/client) resolution: server-only's guard throws.
node --input-type=module -e "
  import('./guarded-server.mjs')
    .then(() => { console.error('   (unexpected: the guard did not fire)'); process.exit(3) })
    .catch(e => { console.error('   BUILD FAILS: ' + e.message.split('\n')[0]); process.exit(0) })
"
step1=$?

echo "2. the same file in a server context (the react-server condition):"
# server resolution: server-only resolves to an empty module, import is a no-op.
node --conditions=react-server --input-type=module -e "
  import('./guarded-server.mjs')
    .then(m => console.log('   server context OK: ' + m.bookingSecret()))
    .catch(e => { console.error('   (unexpected server-context failure) ' + e.message); process.exit(4) })
"
step2=$?

[ "$step1" -eq 0 ] && [ "$step2" -eq 0 ] && exit 0 || exit 1
