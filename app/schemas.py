from typing import Any, Dict, List, Optional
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


class ExtractedTerm(BaseModel):
    value: str = Field(description="Clear, concise extracted value in plain language")
    quote: str = Field(description="Exact verbatim quote from the text supporting this value")
    page: int = Field(description="Page number where the quote appears")


class ContractTerms(BaseModel):
    employer: Optional[ExtractedTerm] = Field(None, description="Employer name and details")
    agency: Optional[ExtractedTerm] = Field(None, description="Recruiting agency / broker name")
    job_title: Optional[ExtractedTerm] = Field(None, description="Position / job title")
    country: Optional[ExtractedTerm] = Field(None, description="Destination country of employment")
    monthly_salary: Optional[ExtractedTerm] = Field(None, description="Monthly basic salary & currency")
    duration: Optional[ExtractedTerm] = Field(None, description="Contract duration / probation period")
    hours_and_rest_days: Optional[ExtractedTerm] = Field(None, description="Working hours per day/week and weekly rest days")
    accommodation_food_transport: Optional[ExtractedTerm] = Field(None, description="Provision of housing, food, and transport")
    fees_charged_to_worker: Optional[ExtractedTerm] = Field(None, description="Any recruitment fees, visa charges, or deductions")
    passport_or_documents_held: Optional[ExtractedTerm] = Field(None, description="Clauses regarding retention or holding of passport/ID")
    termination_penalties: Optional[ExtractedTerm] = Field(None, description="Penalties or notice period for ending contract")
    dispute_resolution: Optional[ExtractedTerm] = Field(None, description="Governing law or dispute resolution forum")


class ExtractRequest(BaseModel):
    transcript: List[PageTranscript] = Field(..., min_length=1, description="List of page transcripts")


class ExtractResponse(BaseModel):
    terms: ContractTerms


class RuleFlag(BaseModel):
    rule_id: str = Field(description="Identifier of the rule checked")
    rule_name: str = Field(description="Human-readable rule name")
    status: str = Field(description="'ok', 'concern', 'missing', or 'unclear'")
    quote: Optional[str] = Field(None, description="Verbatim quote from document supporting this assessment")
    page: Optional[int] = Field(None, description="Page number where quote appears")
    explanation: str = Field(description="Plain-language explanation of how the document complies or violates this rule")
    source: str = Field(description="Official government or ILO citation")


class CheckRequest(BaseModel):
    transcript: List[PageTranscript] = Field(..., min_length=1)
    terms: ContractTerms


class CheckResponse(BaseModel):
    flags: List[RuleFlag]


class ExplainRequest(BaseModel):
    language: str = Field(default="ne", description="'ne' for Nepali, 'en' for English")
    terms: ContractTerms
    flags: List[RuleFlag]


class ExplainResponse(BaseModel):
    language: str
    summary: str = Field(description="Grade-6 level plain language summary of the contract")
    questions_to_ask: List[str] = Field(description="3-5 clear questions the worker should ask the agent before signing")
    next_steps: List[str] = Field(description="Actionable next steps for the worker and family")
    help_contacts: List[Dict[str, Any]] = Field(default_factory=list, description="Official support contacts")


class QuoteRef(BaseModel):
    quote: str = Field(description="Exact verbatim quote from the contract")
    page: int = Field(description="Page number")


class AskRequest(BaseModel):
    question: str = Field(..., min_length=2, description="User question about the contract")
    transcript: List[PageTranscript] = Field(..., min_length=1, description="Contract page transcripts")
    language: str = Field(default="ne", description="Response language: 'ne' or 'en'")


class AskResponse(BaseModel):
    answer: str = Field(description="Grounded factual answer or refusal message")
    quotes: List[QuoteRef] = Field(default_factory=list, description="Supporting verbatim quotes verified in code")
    refusal: bool = Field(default=False, description="True if refusing to give legal advice or answer ungrounded speculation")
