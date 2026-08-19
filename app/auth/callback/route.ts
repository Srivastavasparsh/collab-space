import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  
  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      // Securely redirects to your new dashboard after successful login
      return NextResponse.redirect(`${origin}/dashboard`)
    }
  }

  // Redirects back to login with an error if the GitHub token fails
  return NextResponse.redirect(`${origin}/login?error=CouldNotAuthenticate`)
}