// Stand-in for lib/supabase/server.ts: a server file guarded by `import 'server-only'`.
// The real Supabase server client reads the secret key, which must never reach a
// browser. The guard is the thing that turns a silent leak into a loud build failure.
import 'server-only'

export const bookingSecret = () => 'this runs on the server only'
