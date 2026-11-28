 "use client"

import { useEffect, useState, useRef, useCallback } from "react"
import Link from "next/link"
import CommandPalette, { AgentRoleType } from "./CommandPalette"
import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Placeholder from "@tiptap/extension-placeholder"
import Collaboration from "@tiptap/extension-collaboration"
import CollaborationCursor from "@tiptap/extension-collaboration-cursor"
import * as Y from "yjs"
import { WebsocketProvider } from "y-websocket"
import Toolbar from "./Toolbar"
import { Bot, Check, X, Cpu, ShieldAlert, Sparkles, Loader2, Kanban } from "lucide-react"

const cursorColors = ["#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899"]
const randomColor = cursorColors[Math.floor(Math.random() * cursorColors.length)]

interface SuggestionItem {
  id: string
  agentRole: string
  proposedContent: string
  rationale: string
  status: string
}

function EditorCore({
  ydoc,
  provider,
  documentId,
}: {
  ydoc: Y.Doc
  provider: WebsocketProvider
  documentId: string
}) {
  const [docTitle, setDocTitle] = useState("System Design Notes")
  const [activeAgent, setActiveAgent] = useState<string | null>(null)
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([])
  const [syncedTasksBanner, setSyncedTasksBanner] = useState<number>(0)
  const [saveState, setSaveState] = useState<"saved" | "saving">("saved")
  const watchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastWatchedHashRef = useRef<string>("")

  const editor = useEditor({
    immediatelyRender: true,
    extensions: [
      StarterKit.configure({
        history: false,
      }),
      Placeholder.configure({
        placeholder: "Start typing your spec, or type @architect, @reviewer, or @editor...",
      }),
      Collaboration.configure({
        document: ydoc,
      }),
      CollaborationCursor.configure({
        provider: provider,
        user: { name: "Sparsh", color: randomColor },
      }),
    ],
    editorProps: {
      attributes: {
        class: "focus:outline-none min-h-[500px]",
      },
    },
  })

  useEffect(() => {
    fetch(`/api/documents/${documentId}/meta`)
      .then((res) => (res.ok ? res.json() : null))
      .then((meta) => {
        if (meta?.title) setDocTitle(meta.title)
        if (Array.isArray(meta?.suggestions)) setSuggestions(meta.suggestions)
      })
      .catch(() => {})
  }, [documentId])

  const invokeAgent = useCallback(
    async (role: AgentRoleType, customInstruction = "") => {
      if (!editor) return
      setActiveAgent(role)

      provider.awareness.setLocalStateField("user", {
        name: `@${role.toLowerCase()} (AI)`,
        color: "#f59e0b",
      })

      try {
        const fullText = editor.getText()
        const { from, to } = editor.state.selection
        const selectionText = editor.state.doc.textBetween(from, to, " ")

        const res = await fetch("/api/agent/invoke", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            documentId,
            fullText,
            selectionText,
            agentRole: role,
            userInstruction: customInstruction,
          }),
        })

        if (res.ok) {
          const data = await res.json()
          if (data?.suggestion) {
            setSuggestions((prev) => [data.suggestion, ...prev])
          }
          if (data?.syncedTasksCount > 0) {
            setSyncedTasksBanner(data.syncedTasksCount)
          }
        }
      } catch (err) {
        console.error("Failed to invoke agent:", err)
      } finally {
        setActiveAgent(null)
        provider.awareness.setLocalStateField("user", {
          name: "Sparsh",
          color: randomColor,
        })
      }
    },
    [editor, documentId, provider]
  )

  useEffect(() => {
    if (!editor) return

    const handleUpdate = () => {
      setSaveState("saving")
      const text = editor.getText()

      const { $from } = editor.state.selection
      const lineBefore = $from.parent.textContent.trim()
      const inlineMatch = lineBefore.match(/^@(architect|reviewer|editor)\b(.*)$/i)
      if (inlineMatch && !activeAgent) {
        const role = inlineMatch[1].toUpperCase() as AgentRoleType
        const instruction = inlineMatch[2].trim()
        const fromPos = $from.before()
        const toPos = $from.after()
        editor.chain().focus().deleteRange({ from: fromPos, to: toPos }).run()
        invokeAgent(role, instruction)
        return
      }

      if (watchTimerRef.current) clearTimeout(watchTimerRef.current)
      watchTimerRef.current = setTimeout(async () => {
        setSaveState("saved")
        if (text.trim().length < 50 || text === lastWatchedHashRef.current) return
        lastWatchedHashRef.current = text

        try {
          const res = await fetch("/api/agent/watch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ documentId, fullText: text }),
          })
          if (res.ok) {
            const data = await res.json()
            if (data?.syncedTasksCount > 0) {
              setSyncedTasksBanner(data.syncedTasksCount)
            }
            if (data?.suggestion) {
              setSuggestions((prev) => [data.suggestion, ...prev])
            }
          }
        } catch {
          // Silent background failure
        }
      }, 4500)
    }

    editor.on("update", handleUpdate)
    return () => {
      editor.off("update", handleUpdate)
      if (watchTimerRef.current) clearTimeout(watchTimerRef.current)
    }
  }, [editor, documentId, activeAgent, invokeAgent])

  const handleSuggestionDecision = async (
    suggestion: SuggestionItem,
    decision: "ACCEPTED" | "REJECTED"
  ) => {
    try {
      await fetch(`/api/suggestions/${suggestion.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: decision }),
      })

      if (decision === "ACCEPTED" && editor) {
        const formattedHtml = suggestion.proposedContent
          .split("\n\n")
          .map((block) => `<p>${block.replace(/\n/g, "<br/>")}</p>`)
          .join("")
        editor.chain().focus().insertContent(formattedHtml).run()
      }

      setSuggestions((prev) => prev.filter((item) => item.id !== suggestion.id))
    } catch (err) {
      console.error("Suggestion decision error:", err)
    }
  }

  if (!editor) return null

  return (
    <div className="flex flex-col h-full bg-zinc-900 text-zinc-100">
      <CommandPalette
        editor={editor}
        onInvokeAgent={invokeAgent}
        isProcessing={Boolean(activeAgent)}
      />

      <div className="flex items-center justify-between px-6 py-3.5 border-b border-zinc-800 bg-zinc-950/60">
        <div className="flex items-center gap-4 text-sm text-zinc-400">
          <Link href="/workspace" className="hover:text-zinc-100 transition-colors">
            &larr; Workspace
          </Link>
          <span className="w-px h-4 bg-zinc-800" />
          <span className="text-zinc-100 font-medium">{docTitle}</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 rounded-lg p-1">
            <button
              disabled={Boolean(activeAgent)}
              onClick={() => invokeAgent("ARCHITECT")}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-amber-400 hover:bg-zinc-800 rounded-md transition-colors disabled:opacity-50"
            >
              <Cpu className="w-3.5 h-3.5" />
              @architect
            </button>
            <button
              disabled={Boolean(activeAgent)}
              onClick={() => invokeAgent("REVIEWER")}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-emerald-400 hover:bg-zinc-800 rounded-md transition-colors disabled:opacity-50"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              @reviewer
            </button>
            <button
              disabled={Boolean(activeAgent)}
              onClick={() => invokeAgent("EDITOR")}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-purple-400 hover:bg-zinc-800 rounded-md transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              @editor
            </button>
          </div>

          <Link
            href="/board"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 rounded-lg transition-colors"
          >
            <Kanban className="w-3.5 h-3.5 text-amber-400" />
            Task Board
            {syncedTasksBanner > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-amber-500/20 text-amber-300 rounded-full text-[10px]">
                +{syncedTasksBanner}
              </span>
            )}
          </Link>

          <div className="flex items-center gap-2 pl-2 border-l border-zinc-800">
            <span
              className={`w-2 h-2 rounded-full ${
                activeAgent ? "bg-amber-400 animate-ping" : "bg-emerald-500"
              }`}
            />
            <span className="text-xs text-zinc-400 font-medium">
              {activeAgent
                ? `@${activeAgent.toLowerCase()} is co-editing...`
                : saveState === "saving"
                ? "Syncing CRDT..."
                : "Synced"}
            </span>
          </div>
        </div>
      </div>

      <div className="sticky top-0 z-10 w-full shadow-sm">
        <Toolbar editor={editor} />
      </div>

      <div className="flex-1 overflow-y-auto w-full custom-scrollbar">
        <div className="max-w-3xl mx-auto py-8 px-8 space-y-6">
          {activeAgent && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>
                <strong>@{activeAgent.toLowerCase()}</strong> is analyzing document context via
                LangGraph...
              </span>
            </div>
          )}

          {suggestions.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-amber-500/30 bg-zinc-950/90 p-5 shadow-lg space-y-3"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                    <Bot className="w-3.5 h-3.5" />@{item.agentRole.toLowerCase()}
                  </span>
                  <span className="text-xs text-zinc-400">{item.rationale}</span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleSuggestionDecision(item, "ACCEPTED")}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Accept &amp; Insert
                  </button>
                  <button
                    onClick={() => handleSuggestionDecision(item, "REJECTED")}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-400 border border-zinc-700 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              </div>

              <pre className="whitespace-pre-wrap font-sans text-sm text-zinc-200 bg-zinc-900/90 border border-zinc-800 rounded-lg p-4 leading-relaxed">
                {item.proposedContent}
              </pre>
            </div>
          ))}

          <EditorContent
            editor={editor}
            className="prose prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-zinc-950 prose-pre:border prose-pre:border-zinc-800 focus:outline-none"
          />
        </div>
      </div>
    </div>
  )
}

export default function DocumentEditor({ documentId }: { documentId: string }) {
  const [ydoc, setYdoc] = useState<Y.Doc | null>(null)
  const [provider, setProvider] = useState<WebsocketProvider | null>(null)

  useEffect(() => {
    const doc = new Y.Doc()

    const wsProvider = new WebsocketProvider("ws://localhost:3000", documentId, doc)

    const loadInitialState = async () => {
      try {
        const response = await fetch(`/api/documents/${documentId}`)
        if (response.ok) {
          const buffer = await response.arrayBuffer()
          if (buffer.byteLength > 0) {
            try {
              Y.applyUpdate(doc, new Uint8Array(buffer))
            } catch {
              console.error("Previous save was corrupted, starting fresh.")
            }
          }
        }
      } catch (error) {
        console.error("Failed to load document state:", error)
      }
    }
    loadInitialState()

    let saveTimeout: ReturnType<typeof setTimeout> | null = null
    doc.on("update", () => {
      if (saveTimeout) clearTimeout(saveTimeout)
      saveTimeout = setTimeout(async () => {
        try {
          const fullDocumentState = Y.encodeStateAsUpdate(doc)
          await fetch(`/api/documents/${documentId}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/octet-stream",
            },
            body: fullDocumentState as unknown as BodyInit,
          })
        } catch (error) {
          console.error("Failed to save document:", error)
        }
      }, 1500)
    })

    setYdoc(doc)
    setProvider(wsProvider)

    return () => {
      if (saveTimeout) clearTimeout(saveTimeout)
      wsProvider.destroy()
      doc.destroy()
    }
  }, [documentId])

  if (!ydoc || !provider) {
    return (
      <div className="w-full flex items-center justify-center min-h-[500px] text-zinc-500 bg-zinc-900">
        <span className="animate-pulse flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          Connecting to collaborative room...
        </span>
      </div>
    )
  }

  return <EditorCore ydoc={ydoc} provider={provider} documentId={documentId} />
}
