from unittest.mock import patch
from fastapi.testclient import TestClient
from app.main import app
from app.schemas import (
    CheckResponse,
    ContractTerms,
    ExplainResponse,
    ExtractedTerm,
    PageTranscript,
    RuleFlag,
)

client = TestClient(app)


@patch("app.gemini.run_gemini_with_retry")
def test_check_rules_endpoint(mock_gemini):
    mock_gemini.return_value = type("MockResponse", (), {
        "text": CheckResponse(
            flags=[
                RuleFlag(
                    rule_id="RULE_PASSPORT_RETENTION",
                    rule_name="Passport & Identity Document Retention",
                    status="concern",
                    quote="Worker shall deposit passport with sponsor",
                    page=1,
                    explanation="Passport confiscation clause found.",
                    source="ILO Fair Recruitment Principle 18 (2019)",
                )
            ]
        ).model_dump_json()
    })()

    response = client.post(
        "/check",
        headers={"X-Demo-Code": "karar2026"},
        json={
            "transcript": [{"page": 1, "text": "Worker shall deposit passport with sponsor upon arrival."}],
            "terms": {"employer": {"value": "ABC Corp", "quote": "ABC Corp", "page": 1}},
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert len(data["flags"]) == 1
    assert data["flags"][0]["status"] == "concern"
    assert data["flags"][0]["quote"] == "Worker shall deposit passport with sponsor"


@patch("app.gemini.run_gemini_with_retry")
def test_explain_endpoint(mock_gemini):
    mock_gemini.return_value = type("MockResponse", (), {
        "text": ExplainResponse(
            language="ne",
            summary="यो करार कतारको लागि हो। मासिक तलब १५०० रियाल तोकिएको छ।",
            questions_to_ask=["के राहदानी कम्पनीले राख्छ?"],
            next_steps=["श्रम स्वीकृति रुजु गर्नुहोस्"],
            help_contacts=[],
        ).model_dump_json()
    })()

    response = client.post(
        "/explain",
        headers={"X-Demo-Code": "karar2026"},
        json={
            "language": "ne",
            "terms": {},
            "flags": [],
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["language"] == "ne"
    assert "तलब" in data["summary"]
    assert len(data["help_contacts"]) > 0  # Attached from official list
