'use client'

import { Briefcase, Calendar, MapPin, CheckCircle2 } from 'lucide-react'

export default function ExperiencePage() {
    const experiences = [
        {
            role: "AI Engineer",
            company: "Awaaz International",
            location: "Remote / Hybrid",
            period: "2024 - Present",
            description: "Spearheaded the development of language translation and processing applications, integrating modern AI architectures to streamline data pipelines and model inference.",
            achievements: [
                "Engineered real-time language translation workflows using advanced NLP models.",
                "Optimized backend latency and API response times for high-volume text processing.",
                "Collaborated on system design and scalable deployment strategies."
            ],
            tech: ["Python", "AI / LLMs", "FastAPI", "API Integration"]
        },
        {
            role: "Frontend Development Intern",
            company: "VASTECH",
            location: "Remote",
            period: "July 2024 - September 2024",
            description: "Focused on modern iOS and web application development, building responsive user interfaces and robust state management structures.",
            achievements: [
                "Developed and optimized core features for an iOS application using Swift.",
                "Improved UI rendering efficiency and component modularity.",
                "Integrated secure API endpoints and managed local application state."
            ],
            tech: ["Swift", "iOS", "Frontend Architecture", "REST APIs"]
        }
    ]

    return (
        <div className="flex flex-col h-full bg-zinc-900 text-zinc-100 overflow-y-auto">
            {/* Header */}
            <div className="px-8 py-10 border-b border-zinc-800 bg-zinc-950/40">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center gap-2 text-amber-400 text-sm font-medium mb-2">
                        <Briefcase className="w-4 h-4" />
                        Professional History
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-zinc-100">Work Experience</h1>
                    <p className="text-zinc-400 mt-2 max-w-2xl">
                        A track record of building production software, scaling AI systems, and delivering high-performance user interfaces.
                    </p>
                </div>
            </div>

            {/* Timeline Container */}
            <div className="max-w-4xl mx-auto w-full px-8 py-12">
                <div className="space-y-8 border-l-2 border-zinc-800 ml-4 pl-6">
                    {experiences.map((exp, index) => (
                        <div key={index} className="relative group">
                            {/* Timeline Dot */}
                            <div className="absolute -left-[35px] top-1.5 w-4 h-4 rounded-full bg-zinc-900 border-2 border-amber-400 group-hover:bg-amber-400 transition-colors" />

                            <div className="bg-zinc-950/60 border border-zinc-800 rounded-2xl p-6 hover:border-zinc-700 transition-all">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                                    <div>
                                        <h3 className="text-xl font-semibold text-zinc-100">{exp.role}</h3>
                                        <p className="text-amber-400 font-medium text-sm">{exp.company}</p>
                                    </div>
                                    <div className="flex items-center gap-4 text-xs text-zinc-400">
                                        <span className="flex items-center gap-1 bg-zinc-900 px-2.5 py-1 rounded-md border border-zinc-800">
                                            <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                                            {exp.period}
                                        </span>
                                        <span className="flex items-center gap-1 bg-zinc-900 px-2.5 py-1 rounded-md border border-zinc-800">
                                            <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                                            {exp.location}
                                        </span>
                                    </div>
                                </div>

                                <p className="text-sm text-zinc-300 mb-4 leading-relaxed">
                                    {exp.description}
                                </p>

                                <div className="space-y-2 mb-6">
                                    {exp.achievements.map((item, aIdx) => (
                                        <div key={aIdx} className="flex items-start gap-2 text-xs text-zinc-400">
                                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                            <span>{item}</span>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex flex-wrap gap-1.5 pt-4 border-t border-zinc-800/80">
                                    {exp.tech.map((t, tIdx) => (
                                        <span key={tIdx} className="text-xs px-2.5 py-1 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-800">
                                            {t}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}