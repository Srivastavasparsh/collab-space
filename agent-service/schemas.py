from typing import Literal
from pydantic import BaseModel, Field


class InvokeRequest(BaseModel):
    document_id: str
    workspace_id: str
    document_title: str = "Untitled Document"
    full_text: str
    selection_text: str = ""
    agent_role: Literal["ARCHITECT", "REVIEWER", "EDITOR"] = "ARCHITECT"
    user_instruction: str = ""


class ExtractedTask(BaseModel):
    title: str = Field(description="Concise, actionable engineering task title")
    priority: Literal["Low", "Medium", "High"]
    dedupe_key: str = Field(description="Lowercase kebab-case slug uniquely identifying this task")


class AgentInvokeResponse(BaseModel):
    agent_role: str
    proposed_markdown: str = Field(description="Clean markdown block to insert into the editor")
    rationale: str = Field(description="Brief 1-2 sentence explanation of why this edit helps")
    extracted_tasks: list[ExtractedTask] = Field(description="Actionable engineering tasks extracted from this design, or empty list")


class WatchRequest(BaseModel):
    document_id: str
    workspace_id: str
    document_title: str = "Untitled Document"
    full_text: str


class WatcherResponse(BaseModel):
    has_updates: bool
    extracted_tasks: list[ExtractedTask] = Field(description="Actionable engineering tasks extracted from the document, or empty list")
    spec_alert: str = Field(
        description="Concise 1-sentence warning if the document has a contradiction, security gap, or missing requirement; otherwise empty string"
    )
    alert_fix_markdown: str = Field(
        description="Proposed markdown snippet to resolve spec_alert, or empty string if none"
    )
