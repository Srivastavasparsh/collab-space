import traceback
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from schemas import InvokeRequest, WatchRequest
from graph import coeditor_graph, run_background_watcher

app = FastAPI(title="Collab-Space Multi-Agent Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://collab-space-eight.vercel.app"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/agent/invoke")
def invoke_agent(req: InvokeRequest):
    try:
        output = coeditor_graph.invoke(
            {
                "document_title": req.document_title,
                "full_text": req.full_text,
                "selection_text": req.selection_text,
                "agent_role": req.agent_role,
                "user_instruction": req.user_instruction,
                "result": {},
            }
        )
        return output["result"]
    except Exception as exc:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(exc))


@app.post("/api/agent/watch")
def watch_document(req: WatchRequest):
    try:
        return run_background_watcher(req.document_title, req.full_text)
    except Exception as exc:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(exc))
