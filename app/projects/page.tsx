'use client'

import { FolderGit2, ExternalLink, Cpu, Bot, ShieldAlert, Terminal, BarChart3, ShieldCheck } from 'lucide-react'

export default function ProjectsPage() {
    const projects = [
        {
            title: "Sparsh-CoPilot",
            tagline: "Real-time AI Document & Workspace Engine",
            description: "The primary engine powering this portfolio—combining Yjs WebSockets for multiplayer collaborative editing with streaming Gemini intelligence and Supabase persistence.",
            tech: ["Next.js", "TypeScript", "Tailwind v4", "Gemini API", "Yjs WebSockets"],
            icon: <Terminal className="w-6 h-6 text-amber-400" />,
            gridSpan: "col-span-1 md:col-span-2",
            status: "Live System"
        },
        {
            title: "SmartBank Microservices & AI Worker",
            tagline: "Distributed Banking Architecture",
            description: "A microservices-based financial transaction system featuring an independent Python-based background worker handling fraud detection and async service communication.",
            tech: ["Java", "Spring Boot", "Python", "Docker", "Microservices"],
            icon: <ShieldCheck className="w-6 h-6 text-emerald-400" />,
            gridSpan: "col-span-1",
            status: "Backend Architecture"
        },
        {
            title: "AI Bug Detector",
            tagline: "Automated Static Analysis & Patch Generator",
            description: "An intelligent diagnostic tool that scans source code repositories, detects performance bottlenecks and vulnerabilities, and automatically suggests production-ready patches.",
            tech: ["Python", "AST Parsing", "LLMs", "FastAPI"],
            icon: <ShieldAlert className="w-6 h-6 text-rose-400" />,
            gridSpan: "col-span-1",
            status: "Advanced AI"
        },
        {
            title: "AI Mock Interviewer",
            tagline: "Interactive Technical & Behavioral Coach",
            description: "A dynamic simulation platform that conducts real-time voice and text mock interviews, analyzes candidate responses, and provides structured evaluation matrices.",
            tech: ["React", "Node.js", "OpenAI / Gemini", "WebSpeech API"],
            icon: <Bot className="w-6 h-6 text-purple-400" />,
            gridSpan: "col-span-1 md:col-span-2",
            status: "Interactive Platform"
        },
        {
            title: "Autonomous Financial Analyst",
            tagline: "Market Research & Data Agent",
            description: "An autonomous agentic system built to aggregate financial feeds, parse quarterly earnings reports, and synthesize investment risk insights using RAG pipelines.",
            tech: ["Python", "LangChain", "Vector DB", "Financial APIs"],
            icon: <BarChart3 className="w-6 h-6 text-blue-400" />,
            gridSpan: "col-span-1 md:col-span-3",
            status: "Agentic Architecture"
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
                        A curated showcase of distributed microservices architectures, autonomous financial agents, real-time developer tooling, and localized RAG pipelines.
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
                                        <span key={tIdx} className="text-xs px-2.5 py-1 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-800">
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