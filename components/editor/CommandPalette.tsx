'use client'

import { useState, useEffect } from 'react'
import { Sparkles, FileText, Code, Eraser, Loader2 } from 'lucide-react'
import { Editor } from '@tiptap/react'

export default function CommandPalette({ editor }: { editor: Editor }) {
    const [isOpen, setIsOpen] = useState(false)
    const [isProcessing, setIsProcessing] = useState(false)

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault()
                setIsOpen((prev) => !prev)
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

    if (!isOpen) return null

    const runAITask = async (promptText: string) => {
        setIsProcessing(true)
        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: promptText }),
            })

            if (!response.ok) throw new Error('AI Generation Failed')

            const reader = response.body?.getReader()
            const decoder = new TextDecoder()

            if (reader) {
                editor.commands.insertContent('\n\n')
                while (true) {
                    const { done, value } = await reader.read()
                    if (done) break
                    const chunk = decoder.decode(value)
                    editor.commands.insertContent(chunk)
                }
            }
        } catch (error) {
            console.error("Command palette error:", error)
            alert("Failed to generate AI response.")
        } finally {
            setIsProcessing(false)
            setIsOpen(false)
        }
    }

    const actions = [
        {
            name: 'Summarize Document Content',
            icon: <FileText className="w-4 h-4 text-amber-400" />,
            action: () => {
                const fullText = editor.getText()
                runAITask(`Provide a concise summary of the following text: ${fullText}`)
            }
        },
        {
            name: 'Improve Writing & Flow',
            icon: <Sparkles className="w-4 h-4 text-purple-400" />,
            action: () => {
                const fullText = editor.getText()
                runAITask(`Improve the clarity, professional tone, and flow of this text: ${fullText}`)
            }
        },
        {
            name: 'Explain Technical Concept',
            icon: <Code className="w-4 h-4 text-emerald-400" />,
            action: () => {
                const selection = editor.state.doc.textBetween(editor.state.selection.from, editor.state.selection.to, ' ') || editor.getText()
                runAITask(`Explain this technical concept clearly with engineering context: ${selection}`)
            }
        },
        {
            name: 'Clear Workspace Content',
            icon: <Eraser className="w-4 h-4 text-rose-400" />,
            action: () => {
                editor.commands.clearContent()
                setIsOpen(false)
            }
        },
    ]

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex items-center px-4 border-b border-zinc-800/80">
                    <input
                        autoFocus
                        disabled={isProcessing}
                        className="w-full bg-transparent py-4 text-zinc-100 placeholder-zinc-500 focus:outline-none text-sm"
                        placeholder={isProcessing ? "AI is processing your request..." : "Type a command or search..."}
                    />
                    {isProcessing && <Loader2 className="w-4 h-4 animate-spin text-amber-400 shrink-0" />}
                </div>
                <div className="p-2 space-y-1">
                    {actions.map((item, i) => (
                        <button
                            key={i}
                            disabled={isProcessing}
                            onClick={item.action}
                            className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-zinc-300 hover:bg-zinc-900 hover:text-amber-400 rounded-lg transition-colors disabled:opacity-50"
                        >
                            <div className="p-1 rounded-md bg-zinc-900 border border-zinc-800">
                                {item.icon}
                            </div>
                            {item.name}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}