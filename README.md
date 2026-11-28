# Collab-Space — Multi-Agent Collaborative Workspace

**Live Demo:** [collab-space-eight.vercel.app](https://collab-space-eight.vercel.app)

A real-time collaborative document editor and autonomous task board where specialized AI agents co-edit technical specs alongside humans over CRDTs and sync extracted engineering milestones to a Kanban board.

## Demo


https://github.com/user-attachments/assets/009e14c4-7c1d-4578-9949-fd3bb50014f1






<!-- Drag and drop collab-space-demo.mp4 here in the GitHub web editor -->

## Architecture

- **Collaborative Editor (`Next.js 16` + `Tiptap` + `Yjs`):** Conflict-free CRDT state synchronization over WebSockets with live presence indicators (`@architect (AI)` / human cursors) and debounced binary persistence to PostgreSQL.
- **Multi-Agent Orchestration (`FastAPI` + `LangGraph` + `Gemini 2.5 Flash`):** Conditional state graph routing requests across three specialist nodes:
  - `@architect` — Converts rough notes into system architecture, API contracts, and failure-mode mitigations.
  - `@reviewer` — Audits live specs for race conditions, security gaps, and edge cases.
  - `@editor` — Tightens technical prose and document structure.
- **Human-in-the-Loop Guardrails:** Agent outputs are persisted to an `AgentSuggestion` audit table (`PENDING` / `ACCEPTED` / `REJECTED`) and rendered as inline review cards before committing into the shared CRDT document.
- **Autonomous Doc-to-Board Watcher:** A debounced background watcher monitors document updates, flags specification ambiguities, and upserts high-level engineering tasks into PostgreSQL (`Task` table with composite `(workspaceId, dedupeKey)` idempotency) for the `/board` Kanban view.

## Tech Stack

| Layer | Stack |
| :--- | :--- |
| Frontend & API Bridge | Next.js 16 (App Router), React, TypeScript, Tailwind CSS, Tiptap, `@hello-pangea/dnd` |
| Real-Time Sync | Yjs CRDT, `y-websocket` |
| Database & ORM | PostgreSQL (Supabase), Prisma 7 (`@prisma/adapter-pg`) |
| Agent Service | Python, FastAPI, LangGraph, Pydantic, Google GenAI (`gemini-2.5-flash`) |

## Local Setup

### 1. Database & Next.js App
```bash
npm install
npx prisma db push && npx prisma generate
npm run dev
```

### 2. Python LangGraph Agent Service
```bash
cd agent-service
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Configure `DATABASE_URL`, `DIRECT_URL`, and `GEMINI_API_KEY` in `.env` at the project root.
