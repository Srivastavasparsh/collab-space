import Link from 'next/link'
import { FolderGit2, Briefcase, FileText, Sparkles, TerminalSquare } from 'lucide-react'

export default function Sidebar() {
    return (
        <aside className="w-64 h-screen bg-zinc-950 border-r border-zinc-800 flex flex-col text-zinc-300">
            <div className="p-6 border-b border-zinc-800 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span className="font-semibold text-zinc-100 tracking-wide">Sparsh Copilot</span>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-6 text-sm">
                {/* Workspace Section */}
                <div>
                    <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3 px-2">
                        Workspace
                    </h3>
                    <div className="space-y-1">
                        <Link href="/workspace" className="flex items-center gap-3 px-2 py-2 rounded-md hover:bg-zinc-800/50 hover:text-zinc-100 transition-colors">
                            <FileText className="w-4 h-4" />
                            AI Editor
                        </Link>
                    </div>
                </div>

                {/* Portfolio Section */}
                <div>
                    <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3 px-2">
                        Engineering Portfolio
                    </h3>

                    <div className="space-y-1 mb-4">
                        <div className="flex items-center gap-3 px-2 py-2 text-zinc-400">
                            <FolderGit2 className="w-4 h-4" />
                            <span className="font-medium text-zinc-300">Projects</span>
                        </div>
                        {/* Project Links */}
                        <div className="pl-9 space-y-1">
                            <Link href="/projects/local-rag" className="block px-2 py-1.5 rounded-md text-zinc-400 hover:text-amber-400 hover:bg-zinc-800/30 transition-colors">
                                Local RAG Assistant
                            </Link>
                            <Link href="/projects/smartbank" className="block px-2 py-1.5 rounded-md text-zinc-400 hover:text-amber-400 hover:bg-zinc-800/30 transition-colors">
                                SmartBank Microservices
                            </Link>
                            <Link href="/projects/smartcart" className="block px-2 py-1.5 rounded-md text-zinc-400 hover:text-amber-400 hover:bg-zinc-800/30 transition-colors">
                                Smartcart-AI
                            </Link>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <div className="flex items-center gap-3 px-2 py-2 text-zinc-400">
                            <Briefcase className="w-4 h-4" />
                            <span className="font-medium text-zinc-300">Experience</span>
                        </div>
                        {/* Experience Links */}
                        <div className="pl-9 space-y-1">
                            <Link href="/experience/awaaz" className="block px-2 py-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/30 transition-colors">
                                AI Engineer @ Awaaz
                            </Link>
                            <Link href="/experience/vastech" className="block px-2 py-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/30 transition-colors">
                                Frontend @ VASTECH
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* User Profile Footer */}
            <div className="p-4 border-t border-zinc-800">
                <div className="flex items-center gap-3 px-2 py-2">
                    <TerminalSquare className="w-5 h-5 text-zinc-500" />
                    <div className="flex flex-col">
                        <span className="text-sm font-medium text-zinc-200">System Admin</span>
                        <span className="text-xs text-zinc-500">Kanpur, IN</span>
                    </div>
                </div>
            </div>
        </aside>
    )
}