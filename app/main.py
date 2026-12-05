import os
from typing import List
from dotenv import load_dotenv
from pydantic import BaseModel

load_dotenv()

from fastapi import Depends, FastAPI, File, Header, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.gemini import (
    answer_contract_question,
    check_rules_against_contract,
    extract_contract_terms,
    generate_contract_explanation,
    optimize_image_bytes,
    transcribe_and_classify_pages,
)
from app.scanner import find_flags
from app.schemas import (
    AskRequest,
    AskResponse,
    CheckRequest,
    CheckResponse,
    ExplainRequest,
    ExplainResponse,
    ExtractRequest,
    ExtractResponse,
    TranscribeResponse,
)

DEMO_ACCESS_CODE = os.getenv("DEMO_ACCESS_CODE", "karar2026")
MAX_PAGES = 10
MAX_FILE_BYTES = 10 * 1024 * 1024  # 10 MB

app = FastAPI(
    title="Karar API",
    description="Accessible contract analysis and red-flag auditor for migrant workers",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def verify_demo_code(x_demo_code: str = Header(None)):
    if DEMO_ACCESS_CODE and x_demo_code != DEMO_ACCESS_CODE:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"error": True, "code": "UNAUTHORIZED", "message": "Invalid or missing X-Demo-Code header"},
        )
    return True


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "karar-api", "version": "0.1.0"}


@app.post("/transcribe", response_model=TranscribeResponse)
async def transcribe_document(
    files: List[UploadFile] = File(...),
    _: bool = Depends(verify_demo_code),
):
    if not files:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error": True, "code": "NO_FILES", "message": "No files uploaded"},
        )

    if len(files) > MAX_PAGES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error": True, "code": "TOO_MANY_PAGES", "message": f"Maximum {MAX_PAGES} pages allowed"},
        )

    processed_pages = []
    for file in files:
        content = await file.read()
        if len(content) > MAX_FILE_BYTES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={"error": True, "code": "FILE_TOO_LARGE", "message": f"{file.filename} exceeds 10MB limit"},
            )

        mime_type = file.content_type or "image/jpeg"
        if mime_type.startswith("image/"):
            optimized_bytes, mime_type = optimize_image_bytes(content)
            processed_pages.append((optimized_bytes, mime_type))
        elif mime_type == "application/pdf":
            processed_pages.append((content, mime_type))
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={"error": True, "code": "UNSUPPORTED_TYPE", "message": f"Unsupported file type: {mime_type}"},
            )

    try:
        result = transcribe_and_classify_pages(processed_pages)
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={"error": True, "code": "GEMINI_ERROR", "message": str(e)},
        )


@app.post("/extract", response_model=ExtractResponse)
def extract_terms(
    req: ExtractRequest,
    _: bool = Depends(verify_demo_code),
):
    try:
        result = extract_contract_terms(req.transcript)
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={"error": True, "code": "EXTRACT_ERROR", "message": str(e)},
        )


@app.post("/check", response_model=CheckResponse)
def audit_contract_rules(
    req: CheckRequest,
    _: bool = Depends(verify_demo_code),
):
    try:
        result = check_rules_against_contract(req.transcript, req.terms)
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={"error": True, "code": "CHECK_ERROR", "message": str(e)},
        )


class ScanRequest(BaseModel):
    transcript: str

@app.post("/scan")
def scan_contract_locally(req: ScanRequest):
    try:
        flags = find_flags(req.transcript)
        return {"flags": flags}
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={"error": True, "message": str(e)},
        )


@app.post("/explain", response_model=ExplainResponse)
def explain_contract(
    req: ExplainRequest,
    _: bool = Depends(verify_demo_code),
):
    try:
        result = generate_contract_explanation(req.terms, req.flags, language=req.language)
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={"error": True, "code": "EXPLAIN_ERROR", "message": str(e)},
        )


@app.post("/ask", response_model=AskResponse)
def ask_contract_question(
    req: AskRequest,
    _: bool = Depends(verify_demo_code),
):
    try:
        result = answer_contract_question(req.question, req.transcript, language=req.language)
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={"error": True, "code": "ASK_ERROR", "message": str(e)},
        )


static_dir = os.path.join(os.path.dirname(__file__), "static")
if os.path.exists(static_dir):
    app.mount("/static", StaticFiles(directory=static_dir), name="static")


@app.get("/")
def serve_index():
    index_path = os.path.join(static_dir, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"message": "Karar API is running. Static files not found."}