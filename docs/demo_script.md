# 🎙️ Karar: 3-Minute Video Demo Script

**Speaker:** Raunit (Solo Developer, Islington College, Nepal)  
**Total Runtime:** ~2 minutes 50 seconds  
**Target Audience:** Hackathon Judges (MLH & GDG Buildathon)

---

### Minute 0:00 - 0:40 | The Hook & Problem
* **On Screen:** Title card of Karar with stats or photo of foreign employment contracts.
* **Spoken Script (English):**
  > "Namaste everyone! Every single year, over 400,000 Nepali workers travel abroad for employment. But before they leave, they are handed contracts in English or Arabic that they struggle to understand. Unlawful clauses like passport confiscation, salary cuts, and illegal recruitment fees remain hidden until they land in a foreign country.
  > 
  > This is **Karar** (करार)—a mobile-first, grounded contract auditor built for workers and their families."

---

### Minute 0:40 - 1:30 | Live Demo: Upload & Pipeline
* **On Screen:** Mobile browser view at `https://karar-api-...run.app`.
* **Action:** 
  1. Show accessibility features (clicking `A+` text size and `Contrast` toggle).
  2. Select 2 sample photos of a contract (with hidden passport retention clause).
  3. Click **Start Contract Audit**.
* **Spoken Script (English/Nepali):**
  > "Watch this: I upload two photos taken directly on my Android phone. In the browser, our client-side engine automatically scales the photos to 2000 pixels without uploading massive files. 
  >
  > As we click audit, Karar uses Gemini 2.5 Flash in a 4-step pipeline: classifying the document, extracting 12 key terms, auditing against official Nepal government and ILO safety rules, and compiling an accessible summary."

---

### Minute 1:30 - 2:15 | Audit Results, Sourced Flags & Read-Aloud
* **On Screen:** The audit results view.
* **Action:**
  1. Click **🔊 Read Aloud** (demonstrating browser TTS audio in Nepali/English).
  2. Highlight the ⚠️ **Concern** badge on *Passport Retention* and *Recruitment Fees*.
  3. Point out the exact verbatim quote and page citation.
* **Spoken Script:**
  > "Here are the results. Notice that Karar doesn't just guess—our Python backend verifies every single quote as an exact substring in the contract.
  > 
  > It detected that Section 4 requires the worker to deposit their passport with the sponsor. Karar flags this as a direct concern, cites ILO Principle 18, and provides 3 specific questions the worker must ask the agent before signing.
  > 
  > And for workers who prefer listening, one tap on 'Read Aloud' narrates the entire summary."

---

### Minute 2:15 - 2:50 | Ask-Lite, Safety Stance & Closing
* **On Screen:** Ask-Lite interactive card.
* **Action:**
  1. Type: *"What is my monthly salary?"* -> Shows answer with quoted source.
  2. Type: *"Should I sign this?"* -> Shows refusal explaining Karar is an information tool, not a legal advisor.
  3. Click **Print / Save PDF**.
* **Spoken Script:**
  > "With our Ask-Lite tool, workers can ask specific questions in plain Nepali or English. Every answer is grounded in exact quotes, and Karar strictly refuses to give unauthorized legal advice. 
  > 
  > The result is 100% printable for families to review together. Karar runs live on Google Cloud Run with zero data stored, protecting worker privacy from day one.
  > 
  > Thank you!"
