 "use client"

import { useState, useEffect } from "react"
import { Sparkles, Cpu, ShieldAlert, Eraser, Loader2 } from "lucide-react"
import { Editor } from "@tiptap/react"

export type AgentRoleType = "ARCHITECT" | "REVIEWER" | "EDITOR"

interface CommandPaletteProps {
  editor: Editor
  onInvokeAgent?: (role: AgentRoleType, customInstruction?: string) => Promise<void>
  isProcessing?: boolean
}

export default function CommandPalette({
  editor,
  onInvokeAgent,
  isProcessing = false,
}: CommandPaletteProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [instruction, setInstruction] = useState("")

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setIsOpen((prev) => !prev)
      }
      if (e.key === "Escape") {
        setIsOpen(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  if (!isOpen) return null

  const triggerRole = async (role: AgentRoleType) => {
    if (onInvokeAgent) {
      await onInvokeAgent(role, instruction.trim())
    }
    setInstruction("")
    setIsOpen(false)
  }

  const actions = [
    {
      name: "@architect - Design System Architecture & Contracts",
      icon: <Cpu className="w-4 h-4 text-amber-400" />,
      action: () => triggerRole("ARCHITECT"),
    },
    {
      name: "@reviewer - Audit Edge Cases, Concurrency & Security",
      icon: <ShieldAlert className="w-4 h-4 text-emerald-400" />,
      action: () => triggerRole("REVIEWER"),
    },
    {
      name: "@editor - Tighten Structure & Executive Clarity",
      icon: <Sparkles className="w-4 h-4 text-purple-400" />,
      action: () => triggerRole("EDITOR"),
    },
    {
      name: "Clear Workspace Content",
      icon: <Eraser className="w-4 h-4 text-rose-400" />,
      action: () => {
        editor.commands.clearContent()
        setIsOpen(false)
      },
    },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center px-4 border-b border-zinc-800/80">
          <input
            autoFocus
            disabled={isProcessing}
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && instruction.trim()) {
                e.preventDefault()
                const lower = instruction.toLowerCase()
                if (lower.startsWith("@reviewer")) triggerRole("REVIEWER")
                else if (lower.startsWith("@editor")) triggerRole("EDITOR")
                else triggerRole("ARCHITECT")
              }
            }}
            className="w-full bg-transparent py-4 text-zinc-100 placeholder-zinc-500 focus:outline-none text-sm"
            placeholder={
              isProcessing
                ? "LangGraph agent is analyzing workspace..."
                : "Optional instruction (e.g. Design rate limiter) then pick an agent..."
            }
          />
          {isProcessing && <Loader2 className="w-4 h-4 animate-spin text-amber-400 shrink-0" />}
        </div>
        <div className="p-2 space-y-1">
          {actions.map((item, i) => (
            <button
              key={i}
              disabled={isProcessing}
              onClick={item.action}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-zinc-300 hover:bg-zinc-900 hover:text-amber-400 rounded-lg transition-colors disabled:opacity-50 text-left"
            >
              <div className="p-1.5 rounded-md bg-zinc-900 border border-zinc-800">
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
