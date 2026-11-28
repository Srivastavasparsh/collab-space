import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

async function resolveWorkspaceId(requestedId?: string | null) {
  if (requestedId) return requestedId
  const ws = await prisma.workspace.findFirst({
    orderBy: { createdAt: "asc" },
    select: { id: true },
  })
  return ws?.id || null
}

export async function GET(req: NextRequest) {
  try {
    const workspaceId = await resolveWorkspaceId(req.nextUrl.searchParams.get("workspaceId"))
    if (!workspaceId) {
      return NextResponse.json({ tasks: [], workspaceId: null })
    }

    const tasks = await prisma.task.findMany({
      where: { workspaceId },
      orderBy: [{ position: "asc" }, { createdAt: "desc" }],
    })

    return NextResponse.json({ tasks, workspaceId })
  } catch (error) {
    console.error("Tasks GET error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const workspaceId = await resolveWorkspaceId(body.workspaceId)
    if (!workspaceId || !body.title?.trim()) {
      return NextResponse.json({ error: "Workspace or title missing" }, { status: 400 })
    }

    const task = await prisma.task.create({
      data: {
        title: body.title.trim(),
        priority: body.priority || "Medium",
        status: body.status || "TODO",
        sourceAgent: body.sourceAgent || "HUMAN",
        workspaceId,
      },
    })

    return NextResponse.json(task)
  } catch (error) {
    console.error("Tasks POST error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
