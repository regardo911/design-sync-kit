# Vercel env + deploy: Chapter 10

Reference for shipping Harbor live. Needs your own Vercel account. The Hobby (free) plan
is non-commercial personal use only; getting paid to build or host the site puts you on
Pro (about $20/mo per member). Deploy your own work on Hobby, learn the whole pipeline on
it, and move to Pro the moment money changes hands.

## Preview or production, and the flag decides

```bash
vercel            # a PREVIEW deployment, on a throwaway URL
vercel --prod     # production (shorthand for --target=production)
```

`--target` also takes `preview` or a custom name; `vercel --prod --skip-domain` builds to
production without pointing your domain yet, then `vercel promote` later. The clean model
is "`--target` names where this goes, and no flag means preview." For a client project,
wire it to git instead: merge to `main` is production, any other branch is a preview.

## Move the three keys to production

```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY production
vercel env add SUPABASE_SECRET_KEY production
```

The first two carry `NEXT_PUBLIC_`, so they inline into the browser bundle, which is fine:
a URL and a publishable key are safe to publish. The third has no prefix, deliberately,
because the secret key bypasses RLS and must never reach a browser.

## NEXT_PUBLIC_ is a bundling rule, not a security guarantee

A `NEXT_PUBLIC_` value is find-and-replaced into your code at BUILD time as a literal
string. Two consequences bite after you go live:

- **The values freeze.** Rotate a key in your dashboard and the live bundle keeps the old
  key baked in until you rebuild. Set variables first, then deploy. Rotate, then rebuild.
- **Dynamic lookups silently break.** `process.env["NEXT_PUBLIC_" + name]` is not literal
  text Next.js can substitute, so it resolves to `undefined` in the browser even with a
  correct prefix.

Three ways an unprefixed value still reaches the browser: a legacy `env` block in
`next.config.js` (always bundled, prefix inert), a Server Component passing it to a Client
Component as a prop (the whole object rides to the browser), and a variable captured in a
`'use server'` action (encrypted, but the vendor says do not rely on that alone, and
`.bind()` arguments are not encrypted at all). Next.js 16 removed `publicRuntimeConfig`, so
the inlining is the design, not a corner to route around.

## The guard that fails closed

If server-only code is imported into a client component, the unprefixed value is replaced
with an **empty string** (a broken auth header, not a published key). Turn that silent
breakage loud with `import 'server-only'` at the top of `lib/supabase/server.ts`: any
client bundle that imports it fails the build. Watch it work in
`server-only-demo/` (that one runs offline).

## After the first production deploy

Run the same unauthenticated `curl` from Chapter 9 against the LIVE URL, not just your
local one. Both hit the same database, but production goes through the deployed key.
Confirming the live endpoint returns `[]` to a stranger is the test that speaks to what
the public can actually reach. Then add a custom domain: a `vercel.app` subdomain tells a
client "hosted demo" in the same ten seconds they would use to clock AI output.
