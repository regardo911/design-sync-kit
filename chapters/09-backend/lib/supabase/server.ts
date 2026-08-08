// Server Supabase client — Chapter 9. Reads the session out of cookies. Reference
// wiring for your own app. The `import 'server-only'` guard turns a silent leak of the
// secret key into a loud build failure; see chapters/10-deploy/server-only-demo.
import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options))
          } catch {
            // Called from a Server Component; safe to ignore if
            // middleware refreshes the session.
          }
        },
      },
    }
  )
}
