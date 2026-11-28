 "use client"

import { useState, useEffect, useCallback } from "react"
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd"
import { Sparkles, Plus, Layout, Loader2, Bot, Trash2 } from "lucide-react"

interface DbTask {
  id: string
  title: string
  priority: "Low" | "Medium" | "High"
  status: "TODO" | "IN_PROGRESS" | "DONE"
  position: number
  sourceAgent?: string | null
}

const COLUMNS: { id: DbTask["status"]; title: string }[] = [
  { id: "TODO", title: "Backlog / To Do" },
  { id: "IN_PROGRESS", title: "In Progress" },
  { id: "DONE", title: "Done" },
]

export default function KanbanBoard() {
  const [tasks, setTasks] = useState<DbTask[]>([])
  const [workspaceId, setWorkspaceId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isTriaging, setIsTriaging] = useState(false)
  const [addingColumn, setAddingColumn] = useState<DbTask["status"] | null>(null)
  const [newTaskTitle, setNewTaskTitle] = useState("")

  const fetchTasks = useCallback(async () => {
    try {
      const res = await fetch("/api/tasks")
      if (res.ok) {
        const data = await res.json()
        setTasks(data.tasks || [])
        setWorkspaceId(data.workspaceId || null)
      }
    } catch (err) {
      console.error("Failed to load tasks:", err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result
    if (!destination) return
    if (destination.droppableId === source.droppableId && destination.index === source.index) return

    const newStatus = destination.droppableId as DbTask["status"]

    setTasks((prev) =>
      prev.map((task) =>
        task.id === draggableId
          ? { ...task, status: newStatus, position: destination.index }
          : task
      )
    )

    await fetch(`/api/tasks/${draggableId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus, position: destination.index }),
    })
  }

  const handleCreateTask = async (status: DbTask["status"]) => {
    if (!newTaskTitle.trim()) {
      setAddingColumn(null)
      return
    }

    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTaskTitle.trim(),
        status,
        priority: "Medium",
        workspaceId,
      }),
    })

    if (res.ok) {
      const created = await res.json()
      setTasks((prev) => [created, ...prev])
    }

    setNewTaskTitle("")
    setAddingColumn(null)
  }

  const handleDeleteTask = async (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
    await fetch(`/api/tasks/${taskId}`, { method: "DELETE" })
  }

  const handleSmartTriage = async () => {
    setIsTriaging(true)
    const priorityRank = { High: 0, Medium: 1, Low: 2 }

    const updated = tasks.map((task) => {
      const lower = task.title.toLowerCase()
      let priority = task.priority
      if (lower.includes("fix") || lower.includes("bug") || lower.includes("security") || lower.includes("race")) {
        priority = "High"
      } else if (lower.includes("api") || lower.includes("schema") || lower.includes("auth")) {
        priority = "Medium"
      }
      return { ...task, priority }
    })

    updated.sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority])
    setTasks(updated)

    await Promise.all(
      updated.map((t, index) =>
        fetch(`/api/tasks/${t.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ priority: t.priority, position: index }),
        })
      )
    )

    setIsTriaging(false)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-zinc-900 text-zinc-400">
        <Loader2 className="w-5 h-5 animate-spin text-amber-400 mr-2" />
        Loading workspace board...
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-zinc-900 text-zinc-100 overflow-hidden">
      <div className="px-8 py-6 border-b border-zinc-800 bg-zinc-950/40 flex items-center justify-between shrink-0">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-sm font-medium mb-1">
            <Layout className="w-4 h-4" />
            Autonomous Doc-to-Board Sync
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">AI Task Board</h1>
        </div>

        <button
          onClick={handleSmartTriage}
          disabled={isTriaging || tasks.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-lg text-sm font-medium transition-all border border-amber-500/20 disabled:opacity-50"
        >
          {isTriaging ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {isTriaging ? "Prioritizing..." : "Smart Triage"}
        </button>
      </div>

      <div className="flex-1 overflow-x-auto overflow-y-hidden p-8">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-6 h-full items-start">
            {COLUMNS.map((col) => {
              const colTasks = tasks.filter((t) => t.status === col.id)

              return (
                <div
                  key={col.id}
                  className="flex flex-col w-80 shrink-0 bg-zinc-950/60 rounded-xl border border-zinc-800 h-full max-h-full"
                >
                  <div className="p-4 flex items-center justify-between border-b border-zinc-800/80">
                    <h3 className="font-semibold text-sm text-zinc-300">{col.title}</h3>
                    <span className="text-xs font-medium text-zinc-500 bg-zinc-900 px-2 py-0.5 rounded-full border border-zinc-800">
                      {colTasks.length}
                    </span>
                  </div>

                  <Droppable droppableId={col.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 overflow-y-auto p-3 space-y-3 transition-colors ${
                          snapshot.isDraggingOver ? "bg-zinc-900/30" : ""
                        }`}
                      >
                        {colTasks.map((task, index) => (
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`group p-4 rounded-lg border text-sm transition-all shadow-sm ${
                                  snapshot.isDragging
                                    ? "bg-zinc-800 border-amber-500/50 rotate-2"
                                    : "bg-zinc-900 border-zinc-700 hover:border-zinc-600"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-zinc-200 leading-snug">{task.title}</p>
                                  <button
                                    onClick={() => handleDeleteTask(task.id)}
                                    className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-rose-400 transition-opacity"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <div className="mt-3 flex items-center justify-between gap-2">
                                  <span
                                    className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                                      task.priority === "High"
                                        ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                        : task.priority === "Medium"
                                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                        : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                                    }`}
                                  >
                                    {task.priority}
                                  </span>

                                  {task.sourceAgent && task.sourceAgent !== "HUMAN" && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-300 border border-purple-500/20">
                                      <Bot className="w-3 h-3" />
                                      {task.sourceAgent}
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>

                  <div className="p-3 border-t border-zinc-800/80">
                    {addingColumn === col.id ? (
                      <div className="space-y-2">
                        <input
                          autoFocus
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleCreateTask(col.id)
                            if (e.key === "Escape") setAddingColumn(null)
                          }}
                          placeholder="Task title..."
                          className="w-full px-3 py-1.5 text-xs bg-zinc-900 border border-zinc-700 rounded-md text-zinc-100 focus:outline-none focus:border-amber-500"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleCreateTask(col.id)}
                            className="flex-1 py-1 text-xs font-medium bg-amber-500/20 text-amber-300 rounded-md"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setAddingColumn(null)}
                            className="px-2.5 py-1 text-xs text-zinc-400 hover:text-zinc-200"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setAddingColumn(col.id)}
                        className="w-full flex items-center justify-center gap-2 py-2 text-xs font-medium text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 rounded-md transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                        Add Task
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </DragDropContext>
      </div>
    </div>
  )
}
