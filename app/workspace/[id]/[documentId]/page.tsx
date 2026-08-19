import prisma from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import DocumentEditor from '@/components/editor/DocumentEditor' 

export default async function DocumentPage({ 
  params 
}: { 
  params: Promise<{ id: string, documentId: string }> 
}) {
  // CRITICAL FIX FOR NEXT.JS 15: We must await the params promise
  const resolvedParams = await params
  
  // 1. Fetch the document from the database to ensure it exists
  const document = await prisma.document.findUnique({
    where: {
      id: resolvedParams.documentId,
      workspaceId: resolvedParams.id, // Security check
    }
  })

  // 2. If someone types a random fake URL, show the 404 page naturally
  if (!document) {
    notFound()
  }

  // 3. Render the editor canvas
  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 text-white">
      {/* Top Navigation Bar */}
      <header className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/50 px-6 py-4">
        <div className="flex items-center gap-4">
          <Link 
            href={`/workspace/${resolvedParams.id}`} 
            className="text-sm text-zinc-400 hover:text-white transition-colors"
          >
            &larr; Back to Workspace
          </Link>
          <div className="h-4 w-px bg-zinc-700" />
          <h1 className="text-sm font-medium text-zinc-300">{document.title}</h1>
        </div>
      </header>
      
      {/* The Real-Time Editor Component */}
      <main className="flex-1 overflow-y-auto">
        <DocumentEditor 
          documentId={document.id} 
          initialContent={document.content || ''} 
        />
      </main>
    </div>
  )
}