import prisma from "@/lib/prisma"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function Home() {
  const workspaceCount = await prisma.workspace.count()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 text-white">
      <div className="flex flex-col items-center gap-6 text-center">
        <h1 className="text-5xl font-bold tracking-tight">
          Collab<span className="text-blue-500">Space</span>
        </h1>
        <p className="text-zinc-400 max-w-md">
          A real-time workspace for developers. Connected to Supabase PostgreSQL.
        </p>

        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg shadow-lg">
          <h2 className="text-xl font-semibold mb-2">Database Status</h2>
          <p className="text-zinc-400 mb-4">
            Total Workspaces in Cloud: <span className="text-green-400 font-mono font-bold">{workspaceCount}</span>
          </p>
          
          <Link href="/dashboard">
            <Button variant="default">Go to Dashboard</Button>
          </Link>
        </div>
      </div>
    </main>
  )
}