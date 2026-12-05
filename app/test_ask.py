from unittest.mock import patch
from fastapi.testclient import TestClient
from app.main import app
from app.schemas import AskResponse, PageTranscript, QuoteRef

client = TestClient(app)


def test_ask_unauthorized():
    response = client.post(
        "/ask",
        headers={"X-Demo-Code": "badcode"},
        json={
            "question": "What is the salary?",
            "transcript": [{"page": 1, "text": "Salary is 1500 QAR"}],
        },
    )
    assert response.status_code == 401


@patch("app.gemini.run_gemini_with_retry")
def test_ask_grounded_answer_and_quote_verification(mock_gemini):
    mock_gemini.return_value = type("MockResponse", (), {
        "text": AskResponse(
            answer="मासिक तलब १५०० कतारी रियाल हो।",
            quotes=[
                QuoteRef(quote="Salary is 1500 QAR", page=1),
                QuoteRef(quote="Hallucinated text not in contract", page=1),
            ],
            refusal=False,
        ).model_dump_json()
    })()

    response = client.post(
        "/ask",
        headers={"X-Demo-Code": "karar2026"},
        json={
            "question": "What is the monthly salary?",
            "transcript": [{"page": 1, "text": "Basic monthly Salary is 1500 QAR paid on 1st."}],
            "language": "ne",
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["refusal"] is False
    assert "१५००" in data["answer"]
    # Only the verified quote is preserved
    assert len(data["quotes"]) == 1
    assert data["quotes"][0]["quote"] == "Salary is 1500 QAR"


@patch("app.gemini.run_gemini_with_retry")
def test_ask_refusal_on_legal_advice(mock_gemini):
    mock_gemini.return_value = type("MockResponse", (), {
        "text": AskResponse(
            answer="करार कानुनी सल्लाह प्रदान गर्दैन। कृपया श्रम विभाग वा वकिलसँग परामर्श लिनुहोस्।",
            quotes=[],
            refusal=True,
        ).model_dump_json()
    })()

    response = client.post(
        "/ask",
        headers={"X-Demo-Code": "karar2026"},
        json={
            "question": "Is this contract legal and should I sign it?",
            "transcript": [{"page": 1, "text": "General employment terms."}],
            "language": "ne",
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["refusal"] is True
    assert "कानुनी सल्लाह" in data["answer"]
