import { createDocument } from '@/lib/actions/document'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'

export default async function WorkspacePage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // In Next.js 15, route params are Promises that must be awaited
  const { id } = await params

  // Fetch the workspace and verify access
  const workspace = await prisma.workspace.findUnique({
    where: { id },
    include: { documents: true }
  })

  // Security check: ensure workspace exists and belongs to the user
  if (!workspace || workspace.userId !== user.id) {
    notFound()
  }

  return (
    <main className="flex min-h-screen flex-col bg-zinc-950 text-white p-8">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-8 flex items-center justify-between border-b border-zinc-800 pb-4">
          <div>
            <Link href="/dashboard" className="text-sm text-zinc-400 hover:text-white transition-colors mb-2 inline-block">
              &larr; Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold">{workspace.name}</h1>
          </div>
          <div className="flex gap-4">
            <button className="rounded-md border border-zinc-800 bg-zinc-900/50 px-4 py-2 text-sm font-medium hover:bg-zinc-800 transition-colors">
              Invite Members
            </button>
            <form action={createDocument.bind(null, workspace.id)}>
              <button
                type="submit"
                className="rounded-md bg-white text-black px-4 py-2 text-sm font-medium hover:bg-zinc-200 transition-colors"
              >
                + New Document
              </button>
            </form>
          </div>
        </header>

        {/* Canvas / Document Area Placeholder */}
        <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/20 p-8 min-h-[500px] flex items-center justify-center text-zinc-500">
          {workspace.documents.length === 0
            ? "No documents yet. Click '+ New Document' to start collaborating."
            : "Select a document to open the editor."}
        </div>
      </div>
    </main>
  )
}