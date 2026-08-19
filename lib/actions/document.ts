'use server'

import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'

export async function createDocument(workspaceId: string) {
  // 1. Create a blank document in PostgreSQL
  const document = await prisma.document.create({
    data: {
      workspaceId: workspaceId,
      title: 'Untitled Document',
      content: '', 
    }
  })

  // 2. Redirect the user straight into the newly created document's canvas
  // Assuming your dynamic route for the editor is /workspace/[workspaceId]/[documentId]
  redirect(`/workspace/${workspaceId}/${document.id}`)
}