export const maxDuration = 60
import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

const AGENT_SERVICE_URL = process.env.AGENT_SERVICE_URL || "http://127.0.0.1:8000"

export async function POST(req: NextRequest) {
  try {
    const { documentId, fullText } = await req.json()
    if (!documentId || !fullText || fullText.trim().length < 40) {
      return NextResponse.json({ syncedTasksCount: 0, suggestion: null })
    }

    const doc = await prisma.document.findUnique({
      where: { id: documentId },
      select: { id: true, title: true, workspaceId: true },
    })

    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 })
    }

    const watchRes = await fetch(`${AGENT_SERVICE_URL}/api/agent/watch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        document_id: doc.id,
        workspace_id: doc.workspaceId,
        document_title: doc.title,
        full_text: fullText,
      }),
    })

    if (!watchRes.ok) {
      return NextResponse.json({ syncedTasksCount: 0, suggestion: null })
    }

    const watchData = await watchRes.json()
    let syncedTasksCount = 0

    if (Array.isArray(watchData.extracted_tasks)) {
      for (const task of watchData.extracted_tasks) {
        if (!task?.title || !task?.dedupe_key) continue
        await prisma.task.upsert({
          where: {
            workspaceId_dedupeKey: {
              workspaceId: doc.workspaceId,
              dedupeKey: task.dedupe_key.slice(0, 80),
            },
          },
          update: {},
          create: {
            title: task.title,
            priority: task.priority || "Medium",
            status: "TODO",
            sourceAgent: "WATCHER",
            sourceDocumentId: doc.id,
            dedupeKey: task.dedupe_key.slice(0, 80),
            workspaceId: doc.workspaceId,
          },
        })
        syncedTasksCount++
      }
    }

    let suggestion = null
    if (watchData.spec_alert && watchData.alert_fix_markdown) {
      const existing = await prisma.agentSuggestion.findFirst({
        where: {
          documentId: doc.id,
          agentRole: "WATCHER",
          status: "PENDING",
          rationale: watchData.spec_alert,
        },
      })

      if (!existing) {
        suggestion = await prisma.agentSuggestion.create({
          data: {
            agentRole: "WATCHER",
            promptContext: "Autonomous background spec audit",
            proposedContent: watchData.alert_fix_markdown,
            rationale: watchData.spec_alert,
            status: "PENDING",
            documentId: doc.id,
          },
        })
      }
    }

    return NextResponse.json({ syncedTasksCount, suggestion })
  } catch (error) {
    console.error("Background watcher error:", error)
    return NextResponse.json({ syncedTasksCount: 0, suggestion: null })
  }
}
