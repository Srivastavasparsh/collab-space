import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { revalidatePath } from 'next/cache'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 1. Query all workspaces belonging to the authenticated user
  const workspaces = await prisma.workspace.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: 'desc',
    },
  })

  // 2. Server Action to create a workspace directly from this component
  async function createWorkspace(formData: FormData) {
    'use server'

    const name = formData.get('name') as string
    if (!name || name.trim() === '') return

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      redirect('/login')
    }

    await prisma.workspace.create({
      data: {
        name: name.trim(),
        userId: user.id,
      },
    })

    revalidatePath('/dashboard')
  }

  return (
    <main className="min-h-screen bg-zinc-950 p-8 text-white">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <header className="mb-8 flex items-center justify-between border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Workspaces</h1>
            <p className="mt-1 text-sm text-zinc-400">
              Logged in as <span className="text-zinc-200">{user.email}</span>
            </p>
          </div>
          <form
            action={async () => {
              'use server'
              const supabase = await createClient()
              await supabase.auth.signOut()
              redirect('/login')
            }}
          >
            <button
              type="submit"
              className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
            >
              Sign Out
            </button>
          </form>
        </header>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Create Workspace Form */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 shadow-sm">
            <h2 className="mb-2 text-xl font-semibold">Create New Workspace</h2>
            <p className="mb-4 text-sm text-zinc-400">
              Start a new workspace for documents, notes, and real-time collaboration.
            </p>
            <form action={createWorkspace} className="flex flex-col gap-4">
              <input
                type="text"
                name="name"
                required
                placeholder="Workspace name (e.g. Project Roadmap)"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-600"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-white py-2.5 text-sm font-medium text-black transition-colors hover:bg-zinc-200"
              >
                Create Workspace
              </button>
            </form>
          </div>

          {/* Workspaces List */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Your Projects</h2>
            {workspaces.length === 0 ? (
              <div className="flex min-h-[160px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 p-6 text-center text-zinc-500">
                <p>No workspaces found.</p>
                <p className="mt-1 text-xs text-zinc-600">
                  Create your first workspace using the form to get started.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {workspaces.map((workspace: any) => (
                  <Link
                    href={`/workspace/${workspace.id}`}
                    key={workspace.id}
                    className="group flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 transition-all hover:border-zinc-700 hover:bg-zinc-900"
                  >
                    <div>
                      <h3 className="font-medium text-zinc-100 group-hover:text-white">
                        {workspace.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        Created {new Date(workspace.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-sm text-zinc-500 group-hover:text-zinc-300">
                      Open &rarr;
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}