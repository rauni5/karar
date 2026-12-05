import os
from fastapi import FastAPI, Header, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

DEMO_ACCESS_CODE = os.getenv("DEMO_ACCESS_CODE", "karar2026")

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


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "karar-api", "version": "0.1.0"}


def verify_demo_code(x_demo_code: str = Header(None)):
    if DEMO_ACCESS_CODE and x_demo_code != DEMO_ACCESS_CODE:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"error": True, "code": "UNAUTHORIZED", "message": "Invalid or missing X-Demo-Code header"},
        )
    return True


# Mount static frontend
static_dir = os.path.join(os.path.dirname(__file__), "static")
if os.path.exists(static_dir):
    app.mount("/static", StaticFiles(directory=static_dir), name="static")


@app.get("/")
def serve_index():
    index_path = os.path.join(static_dir, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"message": "Karar API is running. Static files not found."}
