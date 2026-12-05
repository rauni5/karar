# 🛡️ करार (Karar) - Safe Contracts for Migrant Workers

> **Grounded, accessible employment contract auditing and red-flag analysis for Nepali migrant workers and their families.**

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115.6-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Google Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-Google_GenAI_SDK-4285F4?logo=google&logoColor=white)](https://ai.google.dev)
[![Google Cloud Run](https://img.shields.io/badge/Google_Cloud_Run-Deployed-4285F4?logo=googlecloud&logoColor=white)](https://cloud.google.com/run)
[![Pytest](https://img.shields.io/badge/Tests-11_Passed-brightgreen?logo=pytest&logoColor=white)](https://pytest.org)

---

## 🎯 Problem & Impact

Over **400,000 Nepali migrant workers** depart each year for employment in the Gulf Cooperation Council (GCC) countries and Malaysia. Many are handed complex employment contracts in foreign languages (English, Arabic, Malay) containing hidden clauses:
* **Withheld passports** restricting movement.
* **Unauthorized wage deductions** or unpaid airfare/visa charges violating the *Free Visa, Free Ticket* rule.
* **Excessive work hours** without overtime or rest.

**Karar** empowers workers and their families to photograph or upload a contract, extract verified terms, check against official Nepal Government & ILO safety rules, listen to audio summaries in plain Nepali, and ask questions with exact quoted citations.

---

## 🧭 Judging Rubric Alignment

| Rubric Criterion | Weight | How Karar Delivers & Proves It |
| :--- | :---: | :--- |
| **Problem & Impact** | **30%** | Solves a critical everyday crisis for migrant families. Built specifically for mobile phone photos with zero data retention for complete privacy. |
| **Solution & Accessibility** | **40%** | Working prototype on Cloud Run. Features client-side image downsampling, ARIA live progress tracking, high-contrast mode, dynamic text resizing, and browser speech synthesis. |
| **Uniqueness & Google Tech** | **30%** | Replaces generic hallucinating chat-with-PDF with a 4-step pipeline using **Gemini 2.5 Flash** structured outputs and **Python substring quote verification** that guarantees hallucinated claims are purged. |

---

## 🏗️ Architecture & Pipeline

```mermaid
graph LR
    A["📱 Mobile Browser (Camera/PDF)"] -->|Multipart Upload| B["⚡ FastAPI (/transcribe)"]
    B -->|Gemini 2.5 Flash OCR| C["📄 Page Transcripts"]
    C -->|POST /extract| D["📑 12 Structured Terms"]
    D -->|POST /check| E["🛡️ 7 Sourced Safety Rules"]
    E -->|Python Substring Validator| F["✅ Verified Quotes & Flags"]
    F -->|POST /explain| G["🔊 Plain Nepali Audio & Q&A"]
```

---

## 🛡️ Sourced Safety Rules & Sources

Karar evaluates documents against 7 official benchmarks from the **Nepal Foreign Employment Act (2064)** and **ILO Fair Recruitment Guidelines (2019)**:
1. **Passport Retention:** ILO Fair Recruitment Principle 18 & Nepal FEA Section 19.
2. **Recruitment Fees:** MoLESS Free Visa Free Ticket Directive (2015) & ILO Principle 7.
3. **Working Hours & Rest:** ILO Convention C001 & Nepal Standard Employment Template.
4. **Accommodation & Medical:** Nepal Bilateral Labour Agreements (GCC/Malaysia).
5. **Termination Penalties:** ILO Forced Labour Convention C029.
6. **Wage & Currency Clarity:** ILO Protection of Wages Convention C095 & Nepal FEA Section 15.
7. **Dispute Resolution:** Nepal Foreign Employment Tribunal & DoFE Guidelines.

---

## 🚀 Quickstart & Local Run

### Prerequisites
* Python 3.10+
* Google Gemini API Key ([Get one at Google AI Studio](https://ai.google.dev))

### 1. Setup Virtual Environment
**Windows PowerShell:**
```powershell
git clone <repo-url>
cd karar
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

**Linux / macOS (Bash):
```bash
git clone <repo-url>
cd karar
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Configure Environment
```bash
cp .env.example .env
# Set your GEMINI_API_KEY in .env
```

### 3. Run Tests
```bash
python -m pytest
```

### 4. Launch Local App
```bash
uvicorn app.main:app --reload --port 8080
```
Open [http://localhost:8080](http://localhost:8080) on your desktop or mobile browser.

---

## ☁️ Cloud Run Deployment

Deploy directly from source with cost protection:

```powershell
gcloud run deploy karar-api `
    --project gdp-event-6i26nx `
    --source . `
    --region us-central1 `
    --allow-unauthenticated `
    --timeout 300s `
    --max-instances 2 `
    --memory 1Gi `
    --set-env-vars "DEMO_ACCESS_CODE=karar2026,GEMINI_API_KEY=$env:GEMINI_API_KEY"
```

---

## 📑 API Endpoints Summary

| Endpoint | Method | Input | Output |
| :--- | :---: | :--- | :--- |
| `/health` | `GET` | None | Service status & version |
| `/transcribe` | `POST` | `multipart/form-data` (1-10 photos/PDF) | Raw OCR text + Contract classification |
| `/extract` | `POST` | JSON transcript pages | 12 extracted terms with quote verification |
| `/check` | `POST` | JSON transcript + terms | 7 rule flags (ok/concern/missing/unclear) |
| `/explain` | `POST` | JSON terms + flags + language (`ne`/`en`) | Grade-6 summary, recruiter questions, contacts |
| `/ask` | `POST` | JSON transcript + question | Grounded answer with quotes / legal refusal |

---

## 🔒 Safety & Disclaimer
> **Notice:** Karar is an informational tool and document checker. It is not a law firm and does not provide legal advice. All document processing is stateless in H1 with zero data retention.

---

## 👨‍💻 Author
**Raunit** — Solo Developer  
BSc (Hons) Computing, Islington College, Kathmandu, Nepal.
