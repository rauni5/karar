from typing import List, Optional
from pydantic import BaseModel, Field


class PageTranscript(BaseModel):
    page: int = Field(description="1-based page number")
    text: str = Field(description="Extracted verbatim text from this page")


class TranscribeResponse(BaseModel):
    is_contract: bool = Field(description="True if document appears to be an employment contract or job offer")
    document_type: str = Field(description="Short detected document type (e.g. Employment Contract, Invoice, Other)")
    detected_language: str = Field(description="Primary language code or name (e.g. en, ar, ne, ms)")
    rejection_reason: Optional[str] = Field(None, description="Explanation if document is not an employment contract")
    pages: List[PageTranscript] = Field(default_factory=list, description="Transcripts per page")
