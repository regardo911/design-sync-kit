# Chapter 10: Ship it live and keep it in sync

You promote your build, rotate the Supabase key because rotating keys is good hygiene,
redeploy, and the live site keeps using the old key. Not because you made a mistake, but
because of a rule about the word `NEXT_PUBLIC_` that almost nobody understands until it burns
them: it is a bundling rule, not a security guarantee.

## What ships here

- `vercel-env.reference.md`: preview vs production, the three-name env setup, the freeze
  sequence, and the Hobby-is-non-commercial fact.
- `server-only-demo/`: the one thing here that runs offline.

## The demo that runs offline

`import 'server-only'` at the top of a server file makes the build fail if a client bundle
imports it. This is the guard that turns a silent secret-key leak into a loud build failure.
Watch it fire, on the real package, no keys, after `npm install` at the repo root:

```bash
bash server-only-demo/run.sh
```

Expected output:

```
1. a 'use client' bundle imports the guarded server file:
   BUILD FAILS: This module cannot be imported from a Client Component module. It should only be used from a Server Component.
2. the same file in a server context (the react-server condition):
   server context OK: this runs on the server only
```

Same file, two build conditions, two outcomes. In a client bundle the guard throws; in a
server context it resolves to an empty module. That is the whole mechanism, and it is why the
guard is worth wiring into `lib/supabase/server.ts`.

## The freeze, in one paragraph

A `NEXT_PUBLIC_` value is find-and-replaced into your code at build time as a literal string,
so it freezes: rotate the key and the live bundle keeps the old one until you rebuild. Set
variables first, then deploy. Rotate, then rebuild. And "unprefixed" is not a synonym for
"safe": a legacy `env` block in `next.config.js`, a prop from a Server Component to a Client
Component, and a `.bind()` argument on a server action all reach the browser regardless of
prefix. `vercel-env.reference.md` walks each one.

## On your own deploy

`vercel` with no flags is a preview; `vercel --prod` is production. Set the three env vars
first (the two `NEXT_PUBLIC_` ones and the unprefixed secret), then deploy. After the first
production deploy, run the Chapter 9 curl against the live URL, not just localhost, because
production goes through the deployed key. Then put it on a custom domain: a `vercel.app`
subdomain announces "demo" in the same ten seconds a client uses to clock AI output.
