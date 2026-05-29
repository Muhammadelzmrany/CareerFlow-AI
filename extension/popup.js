const DEFAULT_SETTINGS = {
  apiBaseUrl: "http://localhost:8000",
  userId: "demo-user",
  fullName: "",
  email: "",
  phone: "",
  location: ""
};

const state = {
  settings: { ...DEFAULT_SETTINGS },
  capturedJob: null,
  savedJob: null
};

const elements = {
  statusBadge: document.getElementById("statusBadge"),
  apiBaseUrl: document.getElementById("apiBaseUrl"),
  userId: document.getElementById("userId"),
  fullName: document.getElementById("fullName"),
  email: document.getElementById("email"),
  phone: document.getElementById("phone"),
  location: document.getElementById("location"),
  saveSettings: document.getElementById("saveSettings"),
  captureJob: document.getElementById("captureJob"),
  sendJob: document.getElementById("sendJob"),
  getMatch: document.getElementById("getMatch"),
  fillForm: document.getElementById("fillForm"),
  jobPreview: document.getElementById("jobPreview"),
  matchPreview: document.getElementById("matchPreview")
};

init();

async function init() {
  state.settings = { ...DEFAULT_SETTINGS, ...(await getStoredSettings()) };
  renderSettings();
  bindEvents();
}

function bindEvents() {
  elements.saveSettings.addEventListener("click", saveSettings);
  elements.captureJob.addEventListener("click", captureJob);
  elements.sendJob.addEventListener("click", sendJob);
  elements.getMatch.addEventListener("click", getMatch);
  elements.fillForm.addEventListener("click", fillForm);
}

function getStoredSettings() {
  return chrome.storage.sync.get(DEFAULT_SETTINGS);
}

async function saveSettings() {
  state.settings = readSettings();
  await chrome.storage.sync.set(state.settings);
  setStatus("Saved", "ok");
}

function readSettings() {
  return {
    apiBaseUrl: trimTrailingSlash(elements.apiBaseUrl.value || DEFAULT_SETTINGS.apiBaseUrl),
    userId: elements.userId.value || DEFAULT_SETTINGS.userId,
    fullName: elements.fullName.value,
    email: elements.email.value,
    phone: elements.phone.value,
    location: elements.location.value
  };
}

function renderSettings() {
  elements.apiBaseUrl.value = state.settings.apiBaseUrl;
  elements.userId.value = state.settings.userId;
  elements.fullName.value = state.settings.fullName;
  elements.email.value = state.settings.email;
  elements.phone.value = state.settings.phone;
  elements.location.value = state.settings.location;
}

async function captureJob() {
  try {
    setStatus("Reading", "warn");
    const tab = await getActiveTab();
    const response = await sendTabMessage(tab.id, { type: "CAREERFLOW_EXTRACT_JOB" });

    if (!response || !response.ok) {
      throw new Error("Could not read this page.");
    }

    state.capturedJob = response.job;
    state.savedJob = null;
    elements.sendJob.disabled = false;
    elements.getMatch.disabled = true;
    renderJobPreview(state.capturedJob);
    setStatus("Captured", "ok");
  } catch (error) {
    showError(error);
  }
}

async function sendJob() {
  if (!state.capturedJob) {
    return;
  }

  try {
    setStatus("Sending", "warn");
    state.settings = readSettings();
    const savedJob = await apiFetch("/jobs/capture", {
      method: "POST",
      body: JSON.stringify(state.capturedJob)
    });

    state.savedJob = savedJob;
    elements.getMatch.disabled = false;
    renderJobPreview(savedJob);
    setStatus("Sent", "ok");
  } catch (error) {
    showError(error);
  }
}

async function getMatch() {
  if (!state.savedJob) {
    return;
  }

  try {
    setStatus("Matching", "warn");
    const match = await apiFetch(`/jobs/${encodeURIComponent(state.savedJob.id)}/match`, {
      method: "POST"
    });

    renderMatchPreview(match);
    setStatus("Matched", "ok");
  } catch (error) {
    showError(error);
  }
}

async function fillForm() {
  try {
    setStatus("Filling", "warn");
    state.settings = readSettings();
    await chrome.storage.sync.set(state.settings);

    let backendProfile = {};
    try {
      backendProfile = await apiFetch("/profile/me");
    } catch (_error) {
      backendProfile = {};
    }

    const tab = await getActiveTab();
    const profile = { ...backendProfile, ...state.settings };
    const response = await sendTabMessage(tab.id, {
      type: "CAREERFLOW_FILL_FORM",
      profile
    });

    if (!response || !response.ok) {
      throw new Error("Could not fill this page.");
    }

    setStatus(`Filled ${response.result.filled}`, "ok");
  } catch (error) {
    showError(error);
  }
}

function apiFetch(path, options = {}) {
  return fetch(`${state.settings.apiBaseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-User-Id": state.settings.userId,
      ...(options.headers || {})
    }
  }).then(async (response) => {
    if (!response.ok) {
      const details = await response.text();
      throw new Error(details || `API request failed: ${response.status}`);
    }
    return response.json();
  });
}

function getActiveTab() {
  return chrome.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
    if (!tabs[0] || !tabs[0].id) {
      throw new Error("No active tab found.");
    }
    return tabs[0];
  });
}

function sendTabMessage(tabId, message) {
  return chrome.tabs.sendMessage(tabId, message).catch(async () => {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content.js"]
    });
    return chrome.tabs.sendMessage(tabId, message);
  });
}

function renderJobPreview(job) {
  elements.jobPreview.classList.remove("muted");
  elements.jobPreview.innerHTML = [
    `<strong>${escapeHtml(job.title)}</strong>`,
    escapeHtml(job.company),
    escapeHtml(job.location),
    job.id ? `ID: ${escapeHtml(job.id)}` : "",
    job.skills && job.skills.length ? `Skills: ${escapeHtml(job.skills.join(", "))}` : ""
  ]
    .filter(Boolean)
    .join("<br />");
}

function renderMatchPreview(match) {
  elements.matchPreview.classList.remove("muted");
  elements.matchPreview.innerHTML = [
    `<strong>${match.match_score}% match</strong>`,
    match.matched_skills.length ? `Matched: ${escapeHtml(match.matched_skills.join(", "))}` : "",
    match.missing_skills.length ? `Missing: ${escapeHtml(match.missing_skills.join(", "))}` : "",
    match.match_reasons.length ? escapeHtml(match.match_reasons.join(" ")) : ""
  ]
    .filter(Boolean)
    .join("<br />");
}

function setStatus(label, kind) {
  elements.statusBadge.textContent = label;
  elements.statusBadge.className = "badge";
  if (kind === "ok") {
    elements.statusBadge.classList.add("is-ok");
  }
  if (kind === "warn") {
    elements.statusBadge.classList.add("is-warn");
  }
  if (kind === "error") {
    elements.statusBadge.classList.add("is-error");
  }
}

function showError(error) {
  setStatus("Error", "error");
  elements.matchPreview.classList.add("muted");
  elements.matchPreview.textContent = error instanceof Error ? error.message : "Unexpected error.";
}

function trimTrailingSlash(value) {
  return value.replace(/\/+$/, "");
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
