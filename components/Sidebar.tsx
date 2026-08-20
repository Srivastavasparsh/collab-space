'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FolderGit2, Briefcase, FileText, Sparkles, TerminalSquare, Layers, Layout } from 'lucide-react'
export default function Sidebar() {
    const pathname = usePathname()

    const isActive = (path: string) => pathname === path

    return (
        <aside className="w-72 h-screen bg-zinc-950 border-r border-zinc-800/80 flex flex-col text-zinc-300 select-none">
            {/* Brand Header */}
            <div className="p-6 border-b border-zinc-800/80 flex items-center justify-between bg-zinc-950">
                <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                        <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="font-bold text-zinc-100 tracking-tight block text-sm">Sparsh Srivastava</span>
                        <span className="text-[11px] text-zinc-500 font-medium tracking-wide uppercase">AI Engineer Copilot</span>
                    </div>
                </div>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 overflow-y-auto p-4 space-y-6 text-sm custom-scrollbar">
                {/* Workspace Section */}
                <div>
                    <h3 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-2.5 px-3">
                        Workspace
                    </h3>
                    <div className="space-y-1">
                        <Link
                            href="/workspace/71841a05-c118-4de1-8199-1cda11959a70"
                            className={`flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all duration-200 ${isActive('/workspace') || pathname.includes('/workspace')
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-sm'
                                : 'hover:bg-zinc-900 text-zinc-400 hover:text-zinc-100'
                                }`}
                        >
                            <FileText className="w-4 h-4" />
                            AI Document Editor
                        </Link>

                        {/* NEW KANBAN BOARD LINK ADDED HERE */}
                        <Link
                            href="/board"
                            className={`flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all duration-200 ${isActive('/board')
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-sm'
                                : 'hover:bg-zinc-900 text-zinc-400 hover:text-zinc-100'
                                }`}
                        >
                            <Layout className="w-4 h-4" />
                            AI Task Board
                        </Link>
                    </div>
                </div>

                {/* Portfolio Section */}
                <div>
                    <h3 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-2.5 px-3">
                        Portfolio Showcase
                    </h3>

                    <div className="space-y-1 mb-4">
                        <Link
                            href="/projects"
                            className={`flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all duration-200 ${isActive('/projects')
                                ? 'bg-zinc-900 text-zinc-100 border border-zinc-800'
                                : 'hover:bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                                }`}
                        >
                            <FolderGit2 className="w-4 h-4 text-amber-400" />
                            <span>Projects Grid</span>
                        </Link>

                        {/* Project Sub-links */}
                        <div className="pl-7 space-y-1 pt-1 border-l border-zinc-800/60 ml-5 my-1">
                            <Link href="/projects" className="block px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-amber-400 hover:bg-zinc-900/50 transition-colors">
                                Local RAG Assistant
                            </Link>
                            <Link href="/projects" className="block px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-amber-400 hover:bg-zinc-900/50 transition-colors">
                                SmartBank Microservices
                            </Link>
                            <Link href="/projects" className="block px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-amber-400 hover:bg-zinc-900/50 transition-colors">
                                Smartcart-AI (iOS)
                            </Link>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <Link
                            href="/experience"
                            className={`flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-all duration-200 ${isActive('/experience')
                                ? 'bg-zinc-900 text-zinc-100 border border-zinc-800'
                                : 'hover:bg-zinc-900/60 text-zinc-400 hover:text-zinc-100'
                                }`}
                        >
                            <Briefcase className="w-4 h-4 text-emerald-400" />
                            <span>Work Experience</span>
                        </Link>
                    </div>
                </div>
            </nav>

            {/* System Status Footer */}
            <div className="p-4 border-t border-zinc-800/80 bg-zinc-950/80">
                <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
                    <div className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-xs font-semibold text-zinc-200">System Online</span>
                        <span className="text-[10px] text-zinc-500">Kanpur Node • Ready</span>
                    </div>
                </div>
            </div>
        </aside>
    )
}