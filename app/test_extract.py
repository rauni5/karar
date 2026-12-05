from unittest.mock import patch
from fastapi.testclient import TestClient
from app.main import app
from app.schemas import ContractTerms, ExtractResponse, ExtractedTerm, PageTranscript

client = TestClient(app)


def test_extract_unauthorized():
    response = client.post(
        "/extract",
        headers={"X-Demo-Code": "badcode"},
        json={"transcript": [{"page": 1, "text": "Some text"}]},
    )
    assert response.status_code == 401


@patch("app.gemini.run_gemini_with_retry")
def test_extract_success_and_quote_verification(mock_gemini_call):
    mock_response = type("MockResponse", (), {
        "text": ExtractResponse(
            terms=ContractTerms(
                employer=ExtractedTerm(value="Apex Construction", quote="Employer: Apex Construction LLC", page=1),
                monthly_salary=ExtractedTerm(value="1500 QAR", quote="Monthly salary shall be 1500 QAR", page=1),
                fees_charged_to_worker=ExtractedTerm(value="500 USD Fee", quote="Hallucinated fee quote not in text", page=1),
            )
        ).model_dump_json()
    })()
    mock_gemini_call.return_value = mock_response

    transcript_data = [
        PageTranscript(
            page=1,
            text="This agreement is between Employer: Apex Construction LLC and worker. Monthly salary shall be 1500 QAR."
        )
    ]

    response = client.post(
        "/extract",
        headers={"X-Demo-Code": "karar2026"},
        json={"transcript": [t.model_dump() for t in transcript_data]},
    )

    assert response.status_code == 200
    data = response.json()
    terms = data["terms"]

    assert terms["employer"]["value"] == "Apex Construction"
    assert terms["monthly_salary"]["value"] == "1500 QAR"
    # Unverified / hallucinated quote is dropped
    assert terms["fees_charged_to_worker"] is None
