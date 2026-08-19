'use client'

import { FolderGit2, ExternalLink, Cpu, ShoppingCart, Terminal, ShieldCheck } from 'lucide-react'

export default function ProjectsPage() {
    const projects = [
        {
            title: "Local RAG Assistant",
            tagline: "Retrieval-Augmented Generation Tool",
            description: "A private, local-first RAG pipeline built to query internal documents securely using advanced vector search and LLM synthesis without leaking data externally.",
            tech: ["Python", "LangChain", "Vector DB", "FastAPI"],
            icon: <Cpu className="w-6 h-6 text-amber-400" />,
            gridSpan: "col-span-1 md:col-span-2",
            status: "Production Ready"
        },
        {
            title: "SmartBank Microservices",
            tagline: "Distributed AI-Enabled Banking Architecture",
            description: "A microservices-based backend system designed for high-throughput financial transactions, service discovery, and secure asynchronous messaging.",
            tech: ["Java", "Spring Boot", "Docker", "Microservices"],
            icon: <ShieldCheck className="w-6 h-6 text-emerald-400" />,
            gridSpan: "col-span-1",
            status: "Architectural Focus"
        },
        {
            title: "Smartcart-AI",
            tagline: "Intelligent iOS Grocery Shopping Ecosystem",
            description: "A native-feel iOS application featuring real-time collaborative cart management, smart recommendations, and secure Firebase authentication.",
            tech: ["Swift", "iOS", "Firebase", "Node.js"],
            icon: <ShoppingCart className="w-6 h-6 text-blue-400" />,
            gridSpan: "col-span-1 md:col-span-1",
            status: "Mobile / Fullstack"
        },
        {
            title: "AI Document Editor & Workspace",
            tagline: "Real-time Collaborative Copilot",
            description: "The very application you are looking at—combining Yjs WebSockets for multiplayer editing with streaming Google Gemini intelligence.",
            tech: ["Next.js 15", "TypeScript", "Tailwind v4", "Gemini API", "Yjs"],
            icon: <Terminal className="w-6 h-6 text-purple-400" />,
            gridSpan: "col-span-1 md:col-span-2",
            status: "Live System"
        }
    ]

    return (
        <div className="flex flex-col h-full bg-zinc-900 text-zinc-100 overflow-y-auto">
            {/* Header */}
            <div className="px-8 py-10 border-b border-zinc-800 bg-zinc-950/40">
                <div className="max-w-5xl mx-auto">
                    <div className="flex items-center gap-2 text-amber-400 text-sm font-medium mb-2">
                        <FolderGit2 className="w-4 h-4" />
                        Engineering Portfolio
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-zinc-100">Featured Systems & Projects</h1>
                    <p className="text-zinc-400 mt-2 max-w-2xl">
                        A curated showcase of production-grade architectures, localized RAG pipelines, distributed microservices, and modern client applications.
                    </p>
                </div>
            </div>

            {/* Bento Grid Container */}
            <div className="max-w-5xl mx-auto w-full px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {projects.map((project, index) => (
                        <div
                            key={index}
                            className={`${project.gridSpan} bg-zinc-950/60 border border-zinc-800 rounded-2xl p-6 flex flex-col justify-between hover:border-zinc-700 transition-all duration-300 group relative overflow-hidden`}
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800">
                                        {project.icon}
                                    </div>
                                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-zinc-900 text-zinc-400 border border-zinc-800">
                                        {project.status}
                                    </span>
                                </div>

                                <h3 className="text-xl font-semibold text-zinc-100 group-hover:text-amber-400 transition-colors">
                                    {project.title}
                                </h3>
                                <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mt-1">
                                    {project.tagline}
                                </p>
                                <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
                                    {project.description}
                                </p>
                            </div>

                            <div className="mt-8 pt-4 border-t border-zinc-800/80 flex items-center justify-between">
                                <div className="flex flex-wrap gap-1.5">
                                    {project.tech.map((t, tIdx) => (
                                        <span key={tIdx} className="text-xs px-2 py-0.5 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-800/60">
                                            {t}
                                        </span>
                                    ))}
                                </div>
                                <div className="text-zinc-500 group-hover:text-amber-400 transition-colors">
                                    <ExternalLink className="w-4 h-4" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}