import os
from typing import TypedDict
from dotenv import load_dotenv
from google import genai
from google.genai import types
from langgraph.graph import StateGraph, END
from schemas import AgentInvokeResponse, WatcherResponse

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "..", ".env"))
load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_GENERATIVE_AI_API_KEY")
client = genai.Client(api_key=API_KEY, http_options={"api_version": "v1beta"})
MODEL_ID = "gemini-2.5-flash"

ROLE_PROMPTS = {
    "ARCHITECT": (
        "You are @architect, a Principal Systems Architect co-editing a technical spec. "
        "Turn rough ideas or selected context into concrete system architecture, API contracts, "
        "data flow steps, and failure-mode mitigations using crisp Markdown headings and bullet lists. "
        "Also extract any concrete engineering tasks implied by your design."
    ),
    "REVIEWER": (
        "You are @reviewer, a Staff Backend & Security Engineer auditing a live document. "
        "Identify race conditions, edge cases, missing error handling, scalability bottlenecks, or "
        "ambiguous requirements in the selected text and surrounding document. Output a concise, "
        "actionable review block in Markdown plus any remediation tasks."
    ),
    "EDITOR": (
        "You are @editor, a Technical Editor embedded in a collaborative workspace. "
        "Rewrite and tighten the selected text (or full document if nothing is selected) so it is "
        "clear, structured, and executive-ready without losing technical precision."
    ),
}


class CoEditorState(TypedDict):
    document_title: str
    full_text: str
    selection_text: str
    agent_role: str
    user_instruction: str
    result: dict


def route_agent(state: CoEditorState) -> str:
    role = state["agent_role"].upper()
    if role in ("ARCHITECT", "REVIEWER", "EDITOR"):
        return role
    return "ARCHITECT"


def run_specialist_node(state: CoEditorState) -> CoEditorState:
    role = state["agent_role"].upper()
    system_instruction = ROLE_PROMPTS.get(role, ROLE_PROMPTS["ARCHITECT"])

    target_context = state["selection_text"].strip() or state["full_text"].strip()
    doc_title = state["document_title"]
    doc_text = state["full_text"][:6000]
    instruction = state["user_instruction"] or "Assist based on your role."

    user_prompt = (
        f"Document Title: {doc_title}\n"
        f"User Instruction: {instruction}\n\n"
        f"--- TARGET SECTION ---\n{target_context}\n\n"
        f"--- FULL DOCUMENT CONTEXT ---\n{doc_text}"
    )

    response = client.models.generate_content(
        model=MODEL_ID,
        contents=user_prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=AgentInvokeResponse,
            temperature=0.3,
        ),
    )

    parsed: AgentInvokeResponse = response.parsed
    parsed.agent_role = role
    return {**state, "result": parsed.model_dump()}


def build_coeditor_graph():
    workflow = StateGraph(CoEditorState)
    workflow.add_node("ARCHITECT", run_specialist_node)
    workflow.add_node("REVIEWER", run_specialist_node)
    workflow.add_node("EDITOR", run_specialist_node)

    workflow.set_conditional_entry_point(
        route_agent,
        {
            "ARCHITECT": "ARCHITECT",
            "REVIEWER": "REVIEWER",
            "EDITOR": "EDITOR",
        },
    )
    workflow.add_edge("ARCHITECT", END)
    workflow.add_edge("REVIEWER", END)
    workflow.add_edge("EDITOR", END)
    return workflow.compile()


coeditor_graph = build_coeditor_graph()


def run_background_watcher(document_title: str, full_text: str) -> dict:
    clean_text = full_text.strip()
    if len(clean_text) < 40:
        return WatcherResponse(has_updates=False).model_dump()

    system_instruction = (
        "You are an autonomous workspace watcher monitoring a live engineering document. "
        "1) Extract explicit or strongly implied engineering action items or TODOs so they can be synced "
        "to the team Kanban board (assign realistic Low/Medium/High priority and a stable kebab-case dedupe_key). "
        "2) Only if you spot a genuine technical flaw, missing error-handling requirement, or contradiction, "
        "populate spec_alert (1 sentence) and alert_fix_markdown. Otherwise leave spec_alert empty."
    )

    response = client.models.generate_content(
        model=MODEL_ID,
        contents=f"Document Title: {document_title}\n\nDocument Content:\n{clean_text[:8000]}",
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=WatcherResponse,
            temperature=0.2,
        ),
    )
    return response.parsed.model_dump()
