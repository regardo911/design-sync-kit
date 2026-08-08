# Chapter 9: From pretty to working: real data, auth, and RLS

Your client clicks the booking button on the beautiful form. Nothing happens. The button is a
button the way a photograph of a door is a door. There is no database, no auth, no back-end
logic, none of the infrastructure. This chapter is that gap. The fastest way to turn a
portfolio piece into a liability is to wire it to a database wrong, because the wrong way
looks identical to the right way, until a stranger deletes your client's data.

## Reference you verify against your own project

Everything in this folder is reference code you wire into your own Supabase project and verify
there. None of it runs offline in this kit, and none of it is a rebuilt app: the design still
led, the data followed. The one danger to hold onto is that RLS is off by default on anything
an agent scaffolds in SQL, and an unprotected public table exposes full CRUD to the internet,
not just reads.

- `rls-policies.sql`: the `bookings` table, `enable row level security`, and the select and
  insert policies.
- `lib/supabase/{client,server,proxy}.ts`: the browser client, the cookie-reading server
  client, and the session-refresh proxy.
- `rls-curl-check.sh`: the attacker's-eye lock check (needs your live project).

## Build the lock before the door

`rls-policies.sql` enables RLS and then adds a policy, in that order, because enabling RLS
with no policy denies everyone including the owner. Three things are easy to get wrong: the
column is `user_id`, not `id`; the `(select auth.uid())` wrapper is deliberate and avoids a
per-row re-evaluation trap, so keep it; and the package is `@supabase/ssr`, not the deprecated
`@supabase/auth-helpers-nextjs`.

## getClaims, never getSession

In server code, use `getClaims()`. It validates the JWT signature against the project's
published public keys every time, so a forged cookie fails. `getSession()` is not guaranteed
to revalidate the token on the server, so a page protected with it is a lock that opens for a
convincing fake key. The session file is `proxy.ts` in current Next.js, the same slot the
framework used to call `middleware.ts`.

## Check the lock yourself

The only check worth fully trusting is behaving like an attacker for thirty seconds:

```bash
bash rls-curl-check.sh https://YOUR_PROJECT.supabase.co YOUR_PUBLISHABLE_KEY bookings
```

Every row it returns is a row the whole internet can read, because that is exactly the request
the whole internet can make. If RLS is doing its job, an unauthenticated read returns `[]`.
The publishable key is safe to publish because it is a name tag, not a permission: it announces
which Postgres role is knocking, and your policies decide what that role may touch. The secret
key is different; it bypasses RLS entirely and must never reach a browser. Assume RLS is off,
run the curl, and let the empty array be what changes your mind. That thirty-second check is
the difference between you and the 303 exposed endpoints in CVE-2025-48757.
