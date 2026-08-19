'use client'

import { useState } from 'react'
import { type Editor } from '@tiptap/react'
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Quote,
  Undo,
  Redo,
  Sparkles,
  Loader2,
} from 'lucide-react'

interface ToolbarProps {
  editor: Editor | null
}

export default function Toolbar({ editor }: ToolbarProps) {
  const [isGenerating, setIsGenerating] = useState(false)

  if (!editor) {
    return null
  }

  // A reusable button component to keep our toolbar code clean
  const ToolbarButton = ({
    onClick,
    isActive,
    icon: Icon
  }: {
    onClick: () => void,
    isActive: boolean,
    icon: React.ElementType
  }) => (
    <button
      onClick={(e) => {
        e.preventDefault() // Prevents the button from stealing focus from the editor
        onClick()
      }}
      className={`p-2 rounded-md transition-colors ${isActive
        ? 'bg-zinc-800 text-white'
        : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-100'
        }`}
    >
      <Icon className="w-4 h-4" />
    </button>
  )

  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-zinc-800 bg-zinc-950 p-2">
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        isActive={editor.isActive('bold')}
        icon={Bold}
      />
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        isActive={editor.isActive('italic')}
        icon={Italic}
      />
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleStrike().run()}
        isActive={editor.isActive('strike')}
        icon={Strikethrough}
      />
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleCode().run()}
        isActive={editor.isActive('code')}
        icon={Code}
      />

      <div className="w-px h-6 bg-zinc-800 mx-1" /> {/* Divider */}

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        isActive={editor.isActive('heading', { level: 1 })}
        icon={Heading1}
      />
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        isActive={editor.isActive('heading', { level: 2 })}
        icon={Heading2}
      />
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        isActive={editor.isActive('bulletList')}
        icon={List}
      />
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        isActive={editor.isActive('orderedList')}
        icon={ListOrdered}
      />
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        isActive={editor.isActive('blockquote')}
        icon={Quote}
      />

      <div className="w-px h-6 bg-zinc-800 mx-1" /> {/* Divider */}

      <ToolbarButton
        onClick={() => editor.chain().focus().undo().run()}
        isActive={false}
        icon={Undo}
      />
      <ToolbarButton
        onClick={() => editor.chain().focus().redo().run()}
        isActive={false}
        icon={Redo}
      />
      <div className="w-px h-6 bg-zinc-800 mx-1" /> {/* Divider */}

      <button
        disabled={isGenerating}
        onClick={async (e) => {
          e.preventDefault()

          // 1. Grab the exact start and end positions of the user's highlight
          const { from, to } = editor.state.selection
          const selectedText = editor.state.doc.textBetween(from, to, ' ')

          // 2. Stop the function early if they didn't highlight anything
          if (!selectedText || selectedText.trim() === '') {
            alert("Please highlight some text for the AI to work on!")
            return
          }

          setIsGenerating(true)

          try {
            // 3. Make ONE single fetch request, making sure to use 'prompt'
            const response = await fetch('/api/generate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ prompt: selectedText }),
            })

            if (!response.ok) throw new Error('API Error')

            // 4. Delete the user's highlighted text
            editor.chain().focus().deleteSelection().run()

            // 5. Read the incoming text stream
            const reader = response.body?.getReader()
            const decoder = new TextDecoder()

            if (reader) {
              while (true) {
                const { done, value } = await reader.read()
                if (done) break

                // 6. Type each new chunk into the editor instantly
                const chunk = decoder.decode(value)
                editor.commands.insertContent(chunk)
              }
            }
          } catch (error) {
            console.error("Streaming error:", error)
            alert("The AI is a bit overwhelmed right now! Please try again in a few seconds.")
          } finally {
            setIsGenerating(false)
          }
        }}
        className={`p-2 flex items-center gap-2 rounded-md transition-colors font-medium text-sm ml-auto ${isGenerating
          ? 'text-zinc-600 cursor-not-allowed'
          : 'text-amber-400 hover:bg-amber-400/10 hover:text-amber-300'
          }`}
      >
        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
        <span>{isGenerating ? 'Thinking...' : 'Ask AI'}</span>
      </button>
    </div>
  )
}