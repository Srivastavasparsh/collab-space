'use client'

import { useState, useEffect } from 'react'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'
import { Sparkles, Plus, Layout, Loader2 } from 'lucide-react'

const initialData = {
    tasks: {
        'task-1': { id: 'task-1', content: 'Design Supabase Database Schema', priority: 'Medium' },
        'task-2': { id: 'task-2', content: 'Implement GitHub OAuth login flow', priority: 'Done' },
        'task-3': { id: 'task-3', content: 'Wire up Gemini API route', priority: 'Low' },
        'task-4': { id: 'task-4', content: 'Fix strict mode hydration bugs', priority: 'Medium' },
        'task-5': { id: 'task-5', content: 'Draft README documentation', priority: 'Low' },
    },
    columns: {
        'column-1': {
            id: 'column-1',
            title: 'Backlog / To Do',
            taskIds: ['task-1', 'task-3', 'task-4', 'task-5'],
        },
        'column-2': {
            id: 'column-2',
            title: 'In Progress',
            taskIds: [],
        },
        'column-3': {
            id: 'column-3',
            title: 'Done',
            taskIds: ['task-2'],
        },
    },
    columnOrder: ['column-1', 'column-2', 'column-3'],
}

export default function KanbanBoard() {
    const [data, setData] = useState(initialData)
    const [isMounted, setIsMounted] = useState(false)
    const [isTriaging, setIsTriaging] = useState(false)

    // Load data from local storage on mount
    useEffect(() => {
        const savedData = localStorage.getItem('ai-kanban-data')
        if (savedData) {
            setData(JSON.parse(savedData))
        }
        setIsMounted(true)
    }, [])

    // Save data to local storage whenever it changes
    useEffect(() => {
        if (isMounted) {
            localStorage.setItem('ai-kanban-data', JSON.stringify(data))
        }
    }, [data, isMounted])
    // The Drag & Drop Physics
    const onDragEnd = (result: DropResult) => {
        const { destination, source, draggableId } = result
        if (!destination) return
        if (destination.droppableId === source.droppableId && destination.index === source.index) return

        const startCol = data.columns[source.droppableId as keyof typeof data.columns]
        const finishCol = data.columns[destination.droppableId as keyof typeof data.columns]

        if (startCol === finishCol) {
            const newTaskIds = Array.from(startCol.taskIds)
            newTaskIds.splice(source.index, 1)
            newTaskIds.splice(destination.index, 0, draggableId)
            const newColumn = { ...startCol, taskIds: newTaskIds }
            setData({ ...data, columns: { ...data.columns, [newColumn.id]: newColumn } })
            return
        }

        const startTaskIds = Array.from(startCol.taskIds)
        startTaskIds.splice(source.index, 1)
        const newStart = { ...startCol, taskIds: startTaskIds }

        const finishTaskIds = Array.from(finishCol.taskIds)
        finishTaskIds.splice(destination.index, 0, draggableId)
        const newFinish = { ...finishCol, taskIds: finishTaskIds }

        setData({
            ...data,
            columns: { ...data.columns, [newStart.id]: newStart, [newFinish.id]: newFinish },
        })
    }

    // AI Smart Triage Engine
    const handleSmartTriage = async () => {
        setIsTriaging(true)

        // Simulate AI processing time for the UI effect
        await new Promise(resolve => setTimeout(resolve, 1500))

        setData(prevData => {
            const updatedTasks = { ...prevData.tasks }

            // AI Logic Rule 1: Flag bugs and errors as HIGH priority
            Object.keys(updatedTasks).forEach(key => {
                const content = updatedTasks[key as keyof typeof updatedTasks].content.toLowerCase()
                if (content.includes('fix') || content.includes('bug')) {
                    updatedTasks[key as keyof typeof updatedTasks].priority = 'High'
                } else if (content.includes('api') || content.includes('schema')) {
                    updatedTasks[key as keyof typeof updatedTasks].priority = 'Medium'
                }
            })

            // AI Logic Rule 2: Move high priority items to the top of the To Do list
            const todoCol = prevData.columns['column-1']
            const sortedTaskIds = [...todoCol.taskIds].sort((a, b) => {
                const priorityA = updatedTasks[a as keyof typeof updatedTasks].priority
                const priorityB = updatedTasks[b as keyof typeof updatedTasks].priority
                if (priorityA === 'High') return -1
                if (priorityB === 'High') return 1
                return 0
            })

            return {
                ...prevData,
                tasks: updatedTasks,
                columns: {
                    ...prevData.columns,
                    'column-1': { ...todoCol, taskIds: sortedTaskIds }
                }
            }
        })

        setIsTriaging(false)
    }

    if (!isMounted) return null

    return (
        <div className="flex flex-col h-full bg-zinc-900 text-zinc-100 overflow-hidden">
            {/* Header */}
            <div className="px-8 py-6 border-b border-zinc-800 bg-zinc-950/40 flex items-center justify-between shrink-0">
                <div>
                    <div className="flex items-center gap-2 text-amber-400 text-sm font-medium mb-1">
                        <Layout className="w-4 h-4" />
                        Workspace
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-zinc-100">AI Task Board</h1>
                </div>

                {/* Smart Triage Button */}
                <button
                    onClick={handleSmartTriage}
                    disabled={isTriaging}
                    className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-lg text-sm font-medium transition-all border border-amber-500/20 disabled:opacity-50"
                >
                    {isTriaging ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <Sparkles className="w-4 h-4" />
                    )}
                    {isTriaging ? 'AI is organizing...' : 'Smart Triage'}
                </button>
            </div>

            {/* Board Canvas */}
            <div className="flex-1 overflow-x-auto overflow-y-hidden p-8">
                <DragDropContext onDragEnd={onDragEnd}>
                    <div className="flex gap-6 h-full items-start">
                        {data.columnOrder.map((columnId) => {
                            const column = data.columns[columnId as keyof typeof data.columns]
                            const tasks = column.taskIds.map((taskId) => data.tasks[taskId as keyof typeof data.tasks])

                            return (
                                <div key={column.id} className="flex flex-col w-80 shrink-0 bg-zinc-950/60 rounded-xl border border-zinc-800 h-full max-h-full">
                                    <div className="p-4 flex items-center justify-between border-b border-zinc-800/80">
                                        <h3 className="font-semibold text-sm text-zinc-300">{column.title}</h3>
                                        <span className="text-xs font-medium text-zinc-500 bg-zinc-900 px-2 py-0.5 rounded-full border border-zinc-800">
                                            {tasks.length}
                                        </span>
                                    </div>

                                    <Droppable droppableId={column.id}>
                                        {(provided, snapshot) => (
                                            <div
                                                ref={provided.innerRef}
                                                {...provided.droppableProps}
                                                className={`flex-1 overflow-y-auto p-3 space-y-3 transition-colors ${snapshot.isDraggingOver ? 'bg-zinc-900/30' : ''
                                                    }`}
                                            >
                                                {tasks.map((task, index) => (
                                                    <Draggable key={task.id} draggableId={task.id} index={index}>
                                                        {(provided, snapshot) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                {...provided.dragHandleProps}
                                                                className={`p-4 rounded-lg border text-sm transition-all shadow-sm ${snapshot.isDragging
                                                                    ? 'bg-zinc-800 border-amber-500/50 rotate-2'
                                                                    : 'bg-zinc-900 border-zinc-700 hover:border-zinc-600'
                                                                    }`}
                                                            >
                                                                <p className="text-zinc-200">{task.content}</p>
                                                                <div className="mt-3 flex items-center justify-between">
                                                                    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md ${task.priority === 'High' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                                                                        task.priority === 'Medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                                                            task.priority === 'Done' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                                                                'bg-zinc-800 text-zinc-400 border border-zinc-700'
                                                                        }`}>
                                                                        {task.priority}
                                                                    </span>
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
                                        <button className="w-full flex items-center justify-center gap-2 py-2 text-xs font-medium text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 rounded-md transition-colors">
                                            <Plus className="w-3 h-3" />
                                            Add Task
                                        </button>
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