from unittest.mock import patch
from fastapi.testclient import TestClient
from app.main import app
from app.schemas import TranscribeResponse, PageTranscript

client = TestClient(app)


def test_transcribe_unauthorized():
    response = client.post(
        "/transcribe",
        headers={"X-Demo-Code": "wrongcode"},
        files=[("files", ("test.jpg", b"fake-jpg-content", "image/jpeg"))],
    )
    assert response.status_code == 401


@patch("app.main.transcribe_and_classify_pages")
def test_transcribe_success(mock_gemini):
    mock_gemini.return_value = TranscribeResponse(
        is_contract=True,
        document_type="Employment Contract",
        detected_language="en",
        pages=[PageTranscript(page=1, text="Employment Agreement between Company and Worker...")],
    )

    response = client.post(
        "/transcribe",
        headers={"X-Demo-Code": "karar2026"},
        files=[("files", ("test.jpg", b"fake-image-data", "image/jpeg"))],
    )

    assert response.status_code == 200
    data = response.json()
    assert data["is_contract"] is True
    assert len(data["pages"]) == 1
    assert "Employment Agreement" in data["pages"][0]["text"]


@patch("app.main.transcribe_and_classify_pages")
def test_transcribe_non_contract_rejection(mock_gemini):
    mock_gemini.return_value = TranscribeResponse(
        is_contract=False,
        document_type="Grocery Receipt",
        detected_language="en",
        rejection_reason="This document appears to be a store receipt, not an employment agreement.",
        pages=[],
    )

    response = client.post(
        "/transcribe",
        headers={"X-Demo-Code": "karar2026"},
        files=[("files", ("receipt.jpg", b"fake-receipt", "image/jpeg"))],
    )

    assert response.status_code == 200
    data = response.json()
    assert data["is_contract"] is False
    assert data["document_type"] == "Grocery Receipt"
