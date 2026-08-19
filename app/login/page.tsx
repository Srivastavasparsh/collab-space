import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'

export default async function LoginPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // If the user is already logged in, redirect them out of the login screen
  if (user) {
    redirect('/dashboard')
  }

  // Next.js 15 Server Action to handle the OAuth redirect
  const signInWithGithub = async () => {
    'use server'
    const supabase = await createClient()
    
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        // This MUST point to the callback route we just created above
        redirectTo: `http://localhost:3000/auth/callback`,
      },
    })

    if (data.url) {
      redirect(data.url)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 text-zinc-100">
      <div className="w-full max-w-sm rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 shadow-lg">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-white">Welcome to CollabSpace</h2>
          <p className="mt-2 text-sm text-zinc-400">Sign in to your account to continue</p>
        </div>
        
        <form action={signInWithGithub}>
          <Button 
            type="submit" 
            variant="outline" 
            className="w-full bg-zinc-950 text-zinc-100 hover:bg-zinc-800 hover:text-white border-zinc-800 transition-colors"
          >
            Continue with GitHub
          </Button>
        </form>
      </div>
    </div>
  )
}