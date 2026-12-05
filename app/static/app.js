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
    b.classList.remove(
      "bg-emerald-600",
      "text-white",
      "font-bold",
      "bg-slate-200",
    );
    b.classList.add("text-slate-700");
  });
  activeBtn.classList.remove("text-slate-700");
  activeBtn.classList.add("bg-emerald-600", "text-white", "font-bold");
  try {
    localStorage.setItem("karar_text_size", size);
  } catch (e) {}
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
  try {
    localStorage.setItem("karar_high_contrast", isHigh ? "true" : "false");
  } catch (e) {}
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
dropzone.onclick = (e) => {
  if (e.target !== btnSelectFiles) fileInput.click();
};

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
      uploadedFiles.push({
        file: new File([resizedBlob], file.name, { type: "image/jpeg" }),
        previewUrl,
      });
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
    card.className =
      "relative border rounded-lg p-1 bg-slate-100 text-center text-xs";
    if (item.previewUrl) {
      card.innerHTML = `
        <img src="${item.previewUrl}" class="h-20 w-full object-cover rounded mb-1" />
        <span>Page ${index + 1}</span>
      `;
    } else {
      card.innerHTML = `
        <div class="h-20 flex items-center justify-center font-bold text-slate-500"><i class="fa-solid fa-file-pdf text-2xl"></i></div>
        <span>Page ${index + 1}</span>
      `;
    }
    const delBtn = document.createElement("button");
    delBtn.className =
      "absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs";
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

// Pipeline Execution (BYPassing /explain API)
btnStartAudit.onclick = async () => {
  if (uploadedFiles.length === 0) return;

  viewUpload.classList.add("hidden");
  viewResults.classList.add("hidden");
  viewProgress.classList.remove("hidden");

  try {
    // 1. Transcribe & Classify
    updateProgress(
      "Step 1/3: Reading Document",
      "Classifying document & transcribing text...",
      25,
    );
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
      alert(
        `Rejection: This document is not an employment contract (${transcribeData.document_type}).\n\nReason: ${transcribeData.rejection_reason}`,
      );
      viewProgress.classList.add("hidden");
      viewUpload.classList.remove("hidden");
      return;
    }

    currentTranscriptPages = transcribeData.pages;
    const fullTranscriptText = transcribeData.pages
      .map((p) => p.text)
      .join("\n");

    // 2. Local Rule Scan
    updateProgress(
      "Step 2/3: Auditing Rules",
      "Scanning for 7 official red-flag violations...",
      60,
    );

    const scanRes = await fetch("/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transcript: fullTranscriptText }),
    });
    if (!scanRes.ok) throw new Error("Local rule scan failed.");
    const scanData = await scanRes.json();
    const localFlags = scanData.flags;

    // 3. Generate Local Summary (No Gemini API needed!)
    updateProgress(
      "Step 3/3: Generating Summary",
      "Creating plain-language summary...",
      90,
    );
    currentLanguage = selectLanguage.value;

    let localSummary = "";
    if (localFlags.length === 0) {
      localSummary =
        "This contract looks generally safe. No major red flags were found in our official checklist. However, please still read it carefully before signing.";
    } else {
      const criticalCount = localFlags.filter(
        (f) => f.severity === "critical",
      ).length;
      const highCount = localFlags.filter((f) => f.severity === "high").length;

      localSummary = `This contract has ${localFlags.length} major red flag(s) that violate Nepal FEA 2064 or ILO standards. `;
      if (criticalCount > 0)
        localSummary += `There are ${criticalCount} CRITICAL violations (like passport retention or forced penalties) that you must resolve before signing. `;
      if (highCount > 0)
        localSummary += `There are ${highCount} HIGH risk issues regarding fees or working hours. `;
      localSummary +=
        "Please review the detailed 4-box safety checklist below and contact DoFE (1114) immediately.";
    }

    // Fake the explanation object so the renderer works perfectly
    const explainData = {
      summary: localSummary,
      questions_to_ask: [
        "Will I get my original passport back immediately?",
        "Are the visa and flight tickets completely free as per government rules?",
        "What are the exact working hours and weekly rest days?",
      ],
      next_steps: [
        "Do not sign this contract until the critical red flags are fixed.",
        "Call the DoFE Hotline (1114) for free legal advice.",
        "If you are already abroad, contact the Nepali Embassy immediately.",
      ],
      help_contacts: [
        { name: "DoFE Hotline", phone: "1114", role: "Government Complaints" },
        {
          name: "Foreign Employment Board",
          phone: "+977-1-4100600",
          role: "Rescue & Welfare",
        },
      ],
    };

    // Render Results
    currentSummaryText = explainData.summary;
    renderAuditResults(transcribeData, {}, localFlags, explainData);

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

  // Sourced Flags (Your local scanner 4-box format!)
  const flagsContainer = document.getElementById("res-flags");
  flagsContainer.innerHTML = "";

  if (flags.length === 0) {
    flagsContainer.innerHTML = `
        <div class="p-4 text-center text-emerald-700 font-bold bg-emerald-50 rounded-xl border border-emerald-200 shadow-sm flex items-center justify-center gap-2">
          <i class="fa-solid fa-circle-check text-lg"></i>
          <span>No red flags found in this contract.</span>
        </div>`;
  }

  flags.forEach((f) => {
    const card = document.createElement("div");

    // Color based on severity
    let statusClass = "border-slate-200 bg-slate-50 text-slate-800";
    let badgeClass = "bg-slate-200 text-slate-800";
    let icon = '<i class="fa-solid fa-circle-info"></i>';

    if (f.severity === "critical") {
      statusClass = "border-red-300 bg-red-50/50 text-red-900";
      badgeClass = "bg-red-100 text-red-800 border border-red-300";
      icon = '<i class="fa-solid fa-triangle-exclamation"></i>';
    } else if (f.severity === "high") {
      statusClass = "border-amber-300 bg-amber-50/50 text-amber-900";
      badgeClass = "bg-amber-100 text-amber-800 border border-amber-300";
      icon = '<i class="fa-solid fa-circle-exclamation"></i>';
    } else {
      statusClass = "border-blue-300 bg-blue-50/50 text-blue-900";
      badgeClass = "bg-blue-100 text-blue-800 border border-blue-300";
      icon = '<i class="fa-solid fa-circle-info"></i>';
    }

    card.className = `p-4 rounded-xl border ${statusClass} text-sm space-y-2 mb-4 shadow-sm`;

    // 4-Box Explainable Format with FontAwesome
    card.innerHTML = `
      <div class="flex items-center justify-between font-bold border-b pb-2 mb-2 ${statusClass.split(" ")[0]}">
        <span class="flex items-center gap-2">
           ${icon} ${f.violates}
        </span>
        <span class="px-2 py-1 rounded-full text-xs font-semibold ${badgeClass} uppercase tracking-wide">${f.severity}</span>
      </div>
      
      <div class="flex items-start gap-2">
        <i class="fa-solid fa-file-contract mt-1 text-slate-500"></i>
        <div>
          <span class="font-bold text-slate-700">Contract says:</span> 
          <span class="italic text-slate-600">"${f.contract_says}"</span>
        </div>
      </div>
      
      <div class="flex items-start gap-2">
        <i class="fa-solid fa-scale-balanced mt-1 text-slate-500"></i>
        <div>
          <span class="font-bold text-slate-700">Legal basis:</span> 
          <span class="text-slate-600">${f.legal_basis}</span>
        </div>
      </div>
      
      <div class="p-2.5 bg-white/70 rounded-lg border border-slate-200 mt-3 shadow-sm flex items-start gap-2">
        <i class="fa-solid fa-hand-point-right mt-1 text-emerald-600"></i>
        <div>
          <span class="font-bold text-emerald-700">What to do:</span> 
          <span class="text-slate-800 font-semibold">${f.what_to_do}</span>
        </div>
      </div>
    `;
    flagsContainer.appendChild(card);
  });

  // Terms Grid (Empty since we bypassed extraction)
  const termsContainer = document.getElementById("res-terms");
  if (termsContainer) {
    termsContainer.innerHTML =
      "<div class='text-slate-500 italic p-2'>Terms extraction bypassed in fast-scan mode.</div>";
  }

  // Recruiter Questions
  const questionsList = document.getElementById("res-questions");
  if (questionsList && explain.questions_to_ask) {
    questionsList.innerHTML = explain.questions_to_ask
      .map(
        (q) =>
          `<li class="flex items-start gap-2 mb-1"><i class="fa-solid fa-circle-question mt-1 text-indigo-500"></i> <span>${q}</span></li>`,
      )
      .join("");
  }

  // Next Steps
  const stepsList = document.getElementById("res-steps");
  if (stepsList && explain.next_steps) {
    stepsList.innerHTML = explain.next_steps
      .map(
        (s) =>
          `<li class="flex items-start gap-2 mb-1"><i class="fa-solid fa-arrow-right mt-1 text-emerald-500"></i> <span>${s}</span></li>`,
      )
      .join("");
  }

  // Help Contacts
  const contactsContainer = document.getElementById("res-contacts");
  if (contactsContainer && explain.help_contacts) {
    contactsContainer.innerHTML = explain.help_contacts
      .map(
        (c) => `
        <div class="flex items-start gap-2 mb-2">
          <i class="fa-solid fa-phone mt-1 text-emerald-600"></i>
          <div>
            <span class="font-bold">${c.name}:</span> <span class="font-mono text-emerald-800 font-semibold">${c.phone}</span> (${c.role})
          </div>
        </div>
      `,
      )
      .join("");
  }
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
      headers: {
        "Content-Type": "application/json",
        "X-Demo-Code": DEMO_ACCESS_CODE,
      },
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
        qEl.className =
          "p-1.5 bg-indigo-50/80 rounded border-l-2 border-indigo-400 italic font-mono text-[11px] text-indigo-900";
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
      selectedVoice =
        voices.find((v) => v.lang.startsWith("ne")) ||
        voices.find((v) => v.lang.startsWith("hi"));
      if (!selectedVoice) {
        ttsVoiceNotice.textContent =
          "Note: Nepali voice not found in your browser. Using system default.";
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
