// Karar Client-Side Application
const DEMO_ACCESS_CODE = "karar2026";
let uploadedFiles = []; // Array of { file: File, previewUrl: string }
let currentTranscriptPages = [];
let currentSummaryText = "";
let currentLanguage = "ne";

// DOM Elements
const fileInput = document.getElementById("file-input");
const btnSelectFiles = document.getElementById("btn-select-files");
const dropzone = document.getElementById("dropzone");
const pagesPreview = document.getElementById("pages-preview");
const pagesList = document.getElementById("pages-list");
const pageCount = document.getElementById("page-count");
const btnAddMore = document.getElementById("btn-add-more");
const btnStartAudit = document.getElementById("btn-start-audit");
const selectLanguage = document.getElementById("select-language");

const viewUpload = document.getElementById("view-upload");
const viewProgress = document.getElementById("view-progress");
const viewResults = document.getElementById("view-results");

const progressTitle = document.getElementById("progress-title");
const progressDesc = document.getElementById("progress-desc");
const progressBar = document.getElementById("progress-bar");
const ariaStatus = document.getElementById("aria-status");

const btnBackUpload = document.getElementById("btn-back-upload");

// TTS Controls
const btnTtsPlay = document.getElementById("btn-tts-play");
const btnTtsStop = document.getElementById("btn-tts-stop");
const ttsIcon = document.getElementById("tts-icon");
const ttsLabel = document.getElementById("tts-label");
const ttsVoiceNotice = document.getElementById("tts-voice-notice");

// Ask-Lite Controls
const inputAskQuery = document.getElementById("input-ask-query");
const btnSubmitAsk = document.getElementById("btn-submit-ask");
const askResponseBox = document.getElementById("ask-response-box");
const askAnswerText = document.getElementById("ask-answer-text");
const askQuotesContainer = document.getElementById("ask-quotes-container");

// Accessibility Controls & Contrast Toggle
const btnTextSm = document.getElementById("btn-text-sm");
const btnTextMd = document.getElementById("btn-text-md");
const btnTextLg = document.getElementById("btn-text-lg");
const btnContrast = document.getElementById("btn-contrast");
const contrastLabel = document.getElementById("contrast-label");

function setTextSize(size, activeBtn) {
  document.documentElement.style.fontSize = size;
  [btnTextSm, btnTextMd, btnTextLg].forEach((b) => {
    b.classList.remove("bg-emerald-600", "text-white", "font-bold", "bg-slate-200");
    b.classList.add("text-slate-700");
  });
  activeBtn.classList.remove("text-slate-700");
  activeBtn.classList.add("bg-emerald-600", "text-white", "font-bold");
  try { localStorage.setItem("karar_text_size", size); } catch (e) {}
}

btnTextSm.onclick = () => setTextSize("13px", btnTextSm);
btnTextMd.onclick = () => setTextSize("16px", btnTextMd);
btnTextLg.onclick = () => setTextSize("20px", btnTextLg);

function updateContrastState(isHigh) {
  if (isHigh) {
    document.body.classList.add("high-contrast");
    if (contrastLabel) contrastLabel.textContent = "Contrast: ON";
    btnContrast.setAttribute("aria-pressed", "true");
  } else {
    document.body.classList.remove("high-contrast");
    if (contrastLabel) contrastLabel.textContent = "Contrast";
    btnContrast.setAttribute("aria-pressed", "false");
  }
}

btnContrast.onclick = () => {
  const isHigh = !document.body.classList.contains("high-contrast");
  updateContrastState(isHigh);
  try { localStorage.setItem("karar_high_contrast", isHigh ? "true" : "false"); } catch (e) {}
};

// Restore saved accessibility preferences
try {
  if (localStorage.getItem("karar_high_contrast") === "true") {
    updateContrastState(true);
  }
  const savedSize = localStorage.getItem("karar_text_size");
  if (savedSize === "13px") setTextSize("13px", btnTextSm);
  else if (savedSize === "20px") setTextSize("20px", btnTextLg);
  else setTextSize("16px", btnTextMd);
} catch (e) {}

// File Selection & Client-Side Resizing
btnSelectFiles.onclick = () => fileInput.click();
btnAddMore.onclick = () => fileInput.click();
dropzone.onclick = (e) => { if (e.target !== btnSelectFiles) fileInput.click(); };

fileInput.onchange = async (e) => {
  const newFiles = Array.from(e.target.files);
  for (const file of newFiles) {
    if (uploadedFiles.length >= 10) {
      alert("Maximum 10 pages allowed.");
      break;
    }
    if (file.type.startsWith("image/")) {
      const resizedBlob = await resizeImageClientSide(file, 2000);
      const previewUrl = URL.createObjectURL(resizedBlob);
      uploadedFiles.push({ file: new File([resizedBlob], file.name, { type: "image/jpeg" }), previewUrl });
    } else {
      uploadedFiles.push({ file, previewUrl: "" });
    }
  }
  renderPagePreviews();
  fileInput.value = "";
};

function resizeImageClientSide(file, maxDim = 2000) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.85);
    };
    img.src = URL.createObjectURL(file);
  });
}

function renderPagePreviews() {
  if (uploadedFiles.length === 0) {
    pagesPreview.classList.add("hidden");
    return;
  }
  pagesPreview.classList.remove("hidden");
  pageCount.textContent = uploadedFiles.length;
  pagesList.innerHTML = "";

  uploadedFiles.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "relative border rounded-lg p-1 bg-slate-100 text-center text-xs";
    if (item.previewUrl) {
      card.innerHTML = `
        <img src="${item.previewUrl}" class="h-20 w-full object-cover rounded mb-1" />
        <span>Page ${index + 1}</span>
      `;
    } else {
      card.innerHTML = `
        <div class="h-20 flex items-center justify-center font-bold text-slate-500">📄 PDF</div>
        <span>Page ${index + 1}</span>
      `;
    }
    const delBtn = document.createElement("button");
    delBtn.className = "absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs";
    delBtn.innerHTML = "×";
    delBtn.onclick = (e) => {
      e.stopPropagation();
      uploadedFiles.splice(index, 1);
      renderPagePreviews();
    };
    card.appendChild(delBtn);
    pagesList.appendChild(card);
  });
}

function updateProgress(title, desc, percent) {
  progressTitle.textContent = title;
  progressDesc.textContent = desc;
  progressBar.style.width = `${percent}%`;
  ariaStatus.textContent = `${title}: ${desc}`;
}

// Pipeline Execution
btnStartAudit.onclick = async () => {
  if (uploadedFiles.length === 0) return;

  viewUpload.classList.add("hidden");
  viewResults.classList.add("hidden");
  viewProgress.classList.remove("hidden");

  try {
    // 1. Transcribe & Classify
    updateProgress("Step 1/4: Reading Document", "Classifying document & transcribing text...", 25);
    const formData = new FormData();
    uploadedFiles.forEach((item) => formData.append("files", item.file));

    const transcribeRes = await fetch("/transcribe", {
      method: "POST",
      headers: { "X-Demo-Code": DEMO_ACCESS_CODE },
      body: formData,
    });
    if (!transcribeRes.ok) throw new Error("Document transcription failed.");
    const transcribeData = await transcribeRes.json();

    if (!transcribeData.is_contract) {
      alert(`Rejection: This document is not an employment contract (${transcribeData.document_type}).\n\nReason: ${transcribeData.rejection_reason}`);
      viewProgress.classList.add("hidden");
      viewUpload.classList.remove("hidden");
      return;
    }

    currentTranscriptPages = transcribeData.pages;

    // 2. Extract Terms
    updateProgress("Step 2/4: Extracting Key Terms", "Extracting 12 structured terms & verifying quotes...", 50);
    const extractRes = await fetch("/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Demo-Code": DEMO_ACCESS_CODE },
      body: JSON.stringify({ transcript: transcribeData.pages }),
    });
    if (!extractRes.ok) throw new Error("Contract terms extraction failed.");
    const extractData = await extractRes.json();

    // 3. Safety Checklist Check
    updateProgress("Step 3/4: Auditing Rules", "Auditing 7 official red-flag safety rules...", 75);
    const checkRes = await fetch("/check", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Demo-Code": DEMO_ACCESS_CODE },
      body: JSON.stringify({ transcript: transcribeData.pages, terms: extractData.terms }),
    });
    if (!checkRes.ok) throw new Error("Safety checklist audit failed.");
    const checkData = await checkRes.json();

    // 4. Generate Accessible Explanation
    updateProgress("Step 4/4: Generating Explanation", "Creating plain-language summary & action steps...", 95);
    currentLanguage = selectLanguage.value;
    const explainRes = await fetch("/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Demo-Code": DEMO_ACCESS_CODE },
      body: JSON.stringify({ language: currentLanguage, terms: extractData.terms, flags: checkData.flags }),
    });
    if (!explainRes.ok) throw new Error("Explanation generation failed.");
    const explainData = await explainRes.json();

    // Render Results
    currentSummaryText = explainData.summary;
    renderAuditResults(transcribeData, extractData.terms, checkData.flags, explainData);

    viewProgress.classList.add("hidden");
    viewResults.classList.remove("hidden");
    ariaStatus.textContent = "Contract audit complete. Results displayed.";

  } catch (err) {
    alert("Error: " + err.message);
    viewProgress.classList.add("hidden");
    viewUpload.classList.remove("hidden");
  }
};

function renderAuditResults(transcript, terms, flags, explain) {
  // Summary
  document.getElementById("res-summary").textContent = explain.summary;

  // Sourced Flags
  const flagsContainer = document.getElementById("res-flags");
  flagsContainer.innerHTML = "";
  flags.forEach((f) => {
    const card = document.createElement("div");
    let statusClass = "border-slate-200 bg-slate-50 text-slate-800";
    let badgeClass = "bg-slate-200 text-slate-800";
    let icon = "⚪";

    if (f.status === "concern") {
      statusClass = "border-amber-300 bg-amber-50/50 text-amber-900";
      badgeClass = "bg-amber-100 text-amber-800 border border-amber-300";
      icon = "⚠️ Concern";
    } else if (f.status === "ok") {
      statusClass = "border-emerald-300 bg-emerald-50/50 text-emerald-900";
      badgeClass = "bg-emerald-100 text-emerald-800 border border-emerald-300";
      icon = "✅ Compliant";
    } else {
      icon = "ℹ️ " + f.status.toUpperCase();
    }

    card.className = `p-3 rounded-xl border ${statusClass} text-xs space-y-1.5`;
    card.innerHTML = `
      <div class="flex items-center justify-between font-bold">
        <span>${f.rule_name}</span>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold ${badgeClass}">${icon}</span>
      </div>
      <p class="text-slate-600">${f.explanation}</p>
      ${f.quote ? `<blockquote class="p-1.5 bg-white/80 rounded border-l-2 border-slate-400 italic font-mono text-[11px]">"${f.quote}" (Page ${f.page || 1})</blockquote>` : ""}
      <div class="text-[10px] text-slate-400">Source: ${f.source}</div>
    `;
    flagsContainer.appendChild(card);
  });

  // Terms Grid
  const termsContainer = document.getElementById("res-terms");
  termsContainer.innerHTML = "";
  const termLabels = {
    employer: "Employer",
    job_title: "Job Title",
    country: "Country",
    monthly_salary: "Salary",
    duration: "Contract Duration",
    hours_and_rest_days: "Hours & Rest",
    accommodation_food_transport: "Living & Food",
    fees_charged_to_worker: "Fees / Deductions",
    passport_or_documents_held: "Passport Retention",
    termination_penalties: "Termination Terms",
    dispute_resolution: "Dispute Forum",
  };

  for (const [key, label] of Object.entries(termLabels)) {
    const term = terms[key];
    const item = document.createElement("div");
    item.className = "p-2 rounded-lg bg-slate-50 border border-slate-200";
    if (term) {
      item.innerHTML = `
        <div class="font-bold text-slate-700">${label}</div>
        <div class="text-slate-900 font-semibold">${term.value}</div>
        <div class="text-[10px] text-slate-400 italic truncate">"${term.quote}" (P.${term.page})</div>
      `;
    } else {
      item.innerHTML = `
        <div class="font-bold text-slate-500">${label}</div>
        <div class="text-slate-400 italic">Not mentioned in document</div>
      `;
    }
    termsContainer.appendChild(item);
  }

  // Recruiter Questions
  const questionsList = document.getElementById("res-questions");
  questionsList.innerHTML = explain.questions_to_ask.map((q) => `<li>${q}</li>`).join("");

  // Next Steps
  const stepsList = document.getElementById("res-steps");
  stepsList.innerHTML = explain.next_steps.map((s) => `<li>${s}</li>`).join("");

  // Help Contacts
  const contactsContainer = document.getElementById("res-contacts");
  contactsContainer.innerHTML = explain.help_contacts.map((c) => `
    <div>
      <span class="font-bold">${c.name}:</span> <span class="font-mono text-emerald-800 font-semibold">${c.phone}</span> (${c.role})
    </div>
  `).join("");
}

// Ask-Lite Event Handler
btnSubmitAsk.onclick = async () => {
  const query = inputAskQuery.value.trim();
  if (!query || currentTranscriptPages.length === 0) return;

  btnSubmitAsk.disabled = true;
  btnSubmitAsk.textContent = "Asking...";

  try {
    const res = await fetch("/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Demo-Code": DEMO_ACCESS_CODE },
      body: JSON.stringify({
        question: query,
        transcript: currentTranscriptPages,
        language: currentLanguage,
      }),
    });
    if (!res.ok) throw new Error("Q&A query failed.");
    const data = await res.json();

    askAnswerText.textContent = data.answer;
    askQuotesContainer.innerHTML = "";

    if (data.quotes && data.quotes.length > 0) {
      data.quotes.forEach((q) => {
        const qEl = document.createElement("blockquote");
        qEl.className = "p-1.5 bg-indigo-50/80 rounded border-l-2 border-indigo-400 italic font-mono text-[11px] text-indigo-900";
        qEl.textContent = `"${q.quote}" (Page ${q.page})`;
        askQuotesContainer.appendChild(qEl);
      });
    }

    askResponseBox.classList.remove("hidden");
  } catch (err) {
    alert("Error asking question: " + err.message);
  } finally {
    btnSubmitAsk.disabled = false;
    btnSubmitAsk.textContent = "Ask";
  }
};

// Web Speech API / Read-Aloud Accessibility
let speechUtterance = null;

function setupSpeechSynthesis() {
  if (!("speechSynthesis" in window)) {
    btnTtsPlay.classList.add("hidden");
    return;
  }

  btnTtsPlay.onclick = () => {
    if (window.speechSynthesis.speaking) {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        ttsIcon.textContent = "⏸️";
        ttsLabel.textContent = "Pause";
      } else {
        window.speechSynthesis.pause();
        ttsIcon.textContent = "▶️";
        ttsLabel.textContent = "Resume";
      }
      return;
    }

    if (!currentSummaryText) return;

    window.speechSynthesis.cancel();
    speechUtterance = new SpeechSynthesisUtterance(currentSummaryText);
    speechUtterance.rate = 0.9;

    const voices = window.speechSynthesis.getVoices();
    let selectedVoice = null;

    if (currentLanguage === "ne") {
      selectedVoice = voices.find((v) => v.lang.startsWith("ne")) || voices.find((v) => v.lang.startsWith("hi"));
      if (!selectedVoice) {
        ttsVoiceNotice.textContent = "Note: Nepali voice not found in your browser. Using system default.";
        ttsVoiceNotice.classList.remove("hidden");
      } else {
        ttsVoiceNotice.classList.add("hidden");
      }
    } else {
      selectedVoice = voices.find((v) => v.lang.startsWith("en"));
      ttsVoiceNotice.classList.add("hidden");
    }

    if (selectedVoice) speechUtterance.voice = selectedVoice;

    speechUtterance.onstart = () => {
      ttsIcon.textContent = "⏸️";
      ttsLabel.textContent = "Pause";
      btnTtsStop.classList.remove("hidden");
      ariaStatus.textContent = "Audio playback started.";
    };

    speechUtterance.onend = () => {
      resetTtsButtons();
      ariaStatus.textContent = "Audio playback finished.";
    };

    speechUtterance.onerror = () => {
      resetTtsButtons();
    };

    window.speechSynthesis.speak(speechUtterance);
  };

  btnTtsStop.onclick = () => {
    window.speechSynthesis.cancel();
    resetTtsButtons();
    ariaStatus.textContent = "Audio playback stopped.";
  };
}

function resetTtsButtons() {
  ttsIcon.textContent = "🔊";
  ttsLabel.textContent = "Read Aloud";
  btnTtsStop.classList.add("hidden");
}

window.speechSynthesis.onvoiceschanged = () => {
  window.speechSynthesis.getVoices();
};

setupSpeechSynthesis();

btnBackUpload.onclick = () => {
  window.speechSynthesis.cancel();
  resetTtsButtons();
  askResponseBox.classList.add("hidden");
  inputAskQuery.value = "";
  viewResults.classList.add("hidden");
  viewUpload.classList.remove("hidden");
};
