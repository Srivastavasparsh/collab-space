import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const doc = await prisma.document.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        workspaceId: true,
        suggestions: {
          where: { status: "PENDING" },
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
    })

    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 })
    }

    return NextResponse.json(doc)
  } catch (error) {
    console.error("Document meta GET error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
