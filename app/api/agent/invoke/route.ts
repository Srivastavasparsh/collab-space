export const maxDuration = 60
import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

const AGENT_SERVICE_URL = process.env.AGENT_SERVICE_URL || "http://127.0.0.1:8000"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      documentId,
      fullText,
      selectionText = "",
      agentRole = "ARCHITECT",
      userInstruction = "",
    } = body

    const doc = await prisma.document.findUnique({
      where: { id: documentId },
      select: { id: true, title: true, workspaceId: true },
    })

    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 })
    }

    const agentRes = await fetch(`${AGENT_SERVICE_URL}/api/agent/invoke`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        document_id: doc.id,
        workspace_id: doc.workspaceId,
        document_title: doc.title,
        full_text: fullText || "",
        selection_text: selectionText,
        agent_role: agentRole,
        user_instruction: userInstruction,
      }),
    })

    if (!agentRes.ok) {
      const detail = await agentRes.text()
      return NextResponse.json({ error: `Agent service failed: ${detail}` }, { status: 502 })
    }

    const agentData = await agentRes.json()

    const suggestion = await prisma.agentSuggestion.create({
      data: {
        agentRole: agentData.agent_role || agentRole,
        promptContext: userInstruction || selectionText.slice(0, 300) || "Full document context",
        proposedContent: agentData.proposed_markdown,
        rationale: agentData.rationale,
        status: "PENDING",
        documentId: doc.id,
      },
    })

    let syncedTasksCount = 0
    if (Array.isArray(agentData.extracted_tasks)) {
      for (const task of agentData.extracted_tasks) {
        if (!task?.title || !task?.dedupe_key) continue
        await prisma.task.upsert({
          where: {
            workspaceId_dedupeKey: {
              workspaceId: doc.workspaceId,
              dedupeKey: task.dedupe_key.slice(0, 80),
            },
          },
          update: {
            priority: task.priority || "Medium",
          },
          create: {
            title: task.title,
            priority: task.priority || "Medium",
            status: "TODO",
            sourceAgent: agentData.agent_role || agentRole,
            sourceDocumentId: doc.id,
            dedupeKey: task.dedupe_key.slice(0, 80),
            workspaceId: doc.workspaceId,
          },
        })
        syncedTasksCount++
      }
    }

    return NextResponse.json({ suggestion, syncedTasksCount })
  } catch (error) {
    console.error("Agent invoke bridge error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
