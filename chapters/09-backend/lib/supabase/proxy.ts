// Session refresh — Chapter 9. In current Next.js this file is proxy.ts, which is what
// the framework now calls the file that used to be middleware.ts. If your project still
// has a middleware.ts, that is the same slot under the old name. Reference wiring.
//
// The critical line is which auth call it makes. Use getClaims(): it validates the JWT
// signature against the project's published public keys every time, so a forged cookie
// fails. NEVER trust getSession() in server code; it is not guaranteed to revalidate the
// token, so a page protected with it is a lock that opens for a convincing fake key.
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  const response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options))
        },
      },
    }
  )

  const { data } = await supabase.auth.getClaims()
  const user = data?.claims

  return response
}
