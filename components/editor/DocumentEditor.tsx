'use client'

import { useEffect, useState } from 'react'
import CommandPalette from './CommandPalette'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Collaboration from '@tiptap/extension-collaboration'
import CollaborationCursor from '@tiptap/extension-collaboration-cursor'
import * as Y from 'yjs'
import { WebsocketProvider } from 'y-websocket'
import Toolbar from './Toolbar'

const cursorColors = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899']
const randomColor = cursorColors[Math.floor(Math.random() * cursorColors.length)]

// --- 1. CHILD COMPONENT: The Editor Core ---
function EditorCore({ ydoc, provider }: { ydoc: Y.Doc, provider: WebsocketProvider }) {
  const editor = useEditor({
    immediatelyRender: true,
    extensions: [
      StarterKit.configure({
        history: false,
      }),
      Placeholder.configure({
        placeholder: 'Start typing your document here...',
      }),
      Collaboration.configure({
        document: ydoc,
      }),
      CollaborationCursor.configure({
        provider: provider,
        user: { name: 'Sparsh', color: randomColor },
      }),
    ],
    editorProps: {
      attributes: {
        class: 'focus:outline-none min-h-[500px]',
      },
    },
  })

  if (!editor) return null

  return (
    <div className="flex flex-col h-full bg-zinc-900 text-zinc-100">
      <CommandPalette editor={editor} /> {/* <--- ADD THIS LINE */}
      {/* 1. Top Header Area */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950/50">
        <div className="flex items-center gap-4 text-sm text-zinc-400">
          <span className="hover:text-zinc-100 cursor-pointer transition-colors">&larr; Back to Workspace</span>
          <span className="w-px h-4 bg-zinc-800" />
          <span className="text-zinc-100 font-medium">System Design Notes</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs text-zinc-500 font-medium">Saved to Supabase</span>
        </div>
      </div>

      {/* 2. Sticky Toolbar */}
      <div className="sticky top-0 z-10 w-full shadow-sm">
        <Toolbar editor={editor} />
      </div>

      {/* 3. Centered Editor Canvas */}
      <div className="flex-1 overflow-y-auto w-full custom-scrollbar">
        <div className="max-w-3xl mx-auto py-12 px-8">
          <EditorContent
            editor={editor}
            className="prose prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-zinc-950 prose-pre:border prose-pre:border-zinc-800 focus:outline-none"
          />
        </div>
      </div>
    </div>
  )
}

// --- 2. PARENT COMPONENT: The Connection Manager ---
export default function DocumentEditor({ documentId }: { documentId: string }) {
  const [ydoc, setYdoc] = useState<Y.Doc | null>(null)
  const [provider, setProvider] = useState<WebsocketProvider | null>(null)

  useEffect(() => {
    const doc = new Y.Doc()

    // 1. Connect to WebSocket for real-time multiplayer syncing
    const wsProvider = new WebsocketProvider(
      'ws://localhost:3000',
      documentId,
      doc
    )

    // 2. Fetch the existing document state
    const loadInitialState = async () => {
      try {
        const response = await fetch(`/api/documents/${documentId}`)
        if (response.ok) {
          const buffer = await response.arrayBuffer()

          // Only apply if the database actually sent us data
          if (buffer.byteLength > 0) {
            try {
              Y.applyUpdate(doc, new Uint8Array(buffer))
            } catch (e) {
              console.error("Previous save was corrupted, starting fresh.")
            }
          }
        }
      } catch (error) {
        console.error("Failed to load document state:", error)
      }
    }
    loadInitialState()

    // 3. Save the FULL state whenever the document changes
    doc.on('update', async () => {
      try {
        const fullDocumentState = Y.encodeStateAsUpdate(doc)

        await fetch(`/api/documents/${documentId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/octet-stream',
          },
          body: fullDocumentState as any,
        })
      } catch (error) {
        console.error("Failed to save document:", error)
      }
    })

    setYdoc(doc)
    setProvider(wsProvider)

    return () => {
      wsProvider.destroy()
      doc.destroy()
    }
  }, [documentId])

  if (!ydoc || !provider) {
    return (
      <div className="w-full flex items-center justify-center min-h-[500px] text-zinc-500 bg-zinc-900">
        <span className="animate-pulse flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          Connecting to server...
        </span>
      </div>
    )
  }

  return <EditorCore ydoc={ydoc} provider={provider} />
}