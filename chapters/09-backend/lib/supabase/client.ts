// Browser Supabase client — Chapter 9. Reference wiring for your own app. Uses
// @supabase/ssr (NOT the deprecated @supabase/auth-helpers-nextjs). The publishable
// key is safe in the browser BECAUSE RLS is on: it is a name tag, not a permission.
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  )
}
