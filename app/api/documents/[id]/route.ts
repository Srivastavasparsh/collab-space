import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// 1. GET: Fetch existing binary document state
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const document = await prisma.document.findUnique({
      where: { id },
      select: { state: true }, // Fetching from 'state' (Bytes), not 'content'
    })

    // If no document or no saved state exists yet, return empty binary array safely
    if (!document || !document.state) {
      return new NextResponse(new Uint8Array(), {
        status: 200,
        headers: { 'Content-Type': 'application/octet-stream' }
      })
    }

    return new NextResponse(document.state, {
      status: 200,
      headers: { 'Content-Type': 'application/octet-stream' },
    })
  } catch (error) {
    console.error('Database GET Error:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}

// 2. POST: Save the binary Yjs update
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Parse the binary update from the frontend
    const arrayBuffer = await req.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Update the existing document
    await prisma.document.update({
      where: { id },
      data: {
        state: buffer, // Saving to 'state' (Bytes), not 'content'
        updatedAt: new Date(),
      },
    })

    return new NextResponse('Saved', { status: 200 })
  } catch (error) {
    console.error('Database POST Error:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}