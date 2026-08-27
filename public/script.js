// script.js
// Handles all frontend logic: fetching data from the API, rendering the log,
// submitting new entries, updating status, and deleting entries.

const API = "/api/applications";
const STATS_API = "/api/stats";

const entryForm = document.getElementById("entryForm");
const logList = document.getElementById("logList");
const emptyState = document.getElementById("emptyState");
const filterTabs = document.getElementById("filterTabs");

let applications = [];
let activeFilter = "all";

// ---- Data fetching ----

async function loadApplications() {
  const res = await fetch(API);
  applications = await res.json();
  renderLog();
}

async function loadStats() {
  const res = await fetch(STATS_API);
  const stats = await res.json();
  document.getElementById("statTotal").textContent = stats.total;
  document.getElementById("statApplied").textContent = stats.Applied;
  document.getElementById("statOA").textContent = stats.OA;
  document.getElementById("statInterview").textContent = stats.Interview;
  document.getElementById("statOffer").textContent = stats.Offer;
  document.getElementById("statRejected").textContent = stats.Rejected;
}

async function refreshAll() {
  await Promise.all([loadApplications(), loadStats()]);
}

// ---- Rendering ----

function formatDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function renderLog() {
  const filtered =
    activeFilter === "all"
      ? applications
      : applications.filter((a) => a.status === activeFilter);

  logList.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.hidden = false;
    return;
  }
  emptyState.hidden = true;

  filtered.forEach((app) => {
    const entry = document.createElement("div");
    entry.className = "entry";
    entry.dataset.status = app.status;

    entry.innerHTML = `
      <div class="entry-bar"></div>
      <div class="entry-main">
        <div class="entry-top">
          <span class="entry-company">${escapeHtml(app.company)}</span>
          <span class="entry-role">${escapeHtml(app.role)}</span>
        </div>
        <div class="entry-meta">
          <span>${formatDate(app.date_applied)}</span>
          <span class="status-pill" data-status="${app.status}">${app.status}</span>
        </div>
        ${app.notes ? `<div class="entry-notes">${escapeHtml(app.notes)}</div>` : ""}
      </div>
      <div class="entry-actions">
        <select class="status-select" data-id="${app.id}">
          ${["Applied", "OA", "Interview", "Offer", "Rejected"]
            .map(
              (s) =>
                `<option value="${s}" ${s === app.status ? "selected" : ""}>${s}</option>`
            )
            .join("")}
        </select>
        <button class="icon-btn" data-id="${app.id}" title="Delete entry">✕</button>
      </div>
    `;

    logList.appendChild(entry);
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ---- Event handlers ----

entryForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData(entryForm);
  const payload = {
    company: formData.get("company").trim(),
    role: formData.get("role").trim(),
    status: formData.get("status"),
    date_applied: formData.get("date_applied"),
    notes: formData.get("notes").trim(),
  };

  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (res.ok) {
    entryForm.reset();
    document.getElementById("date_applied").valueAsDate = new Date();
    await refreshAll();
  } else {
    const err = await res.json();
    alert(err.error || "Something went wrong while saving.");
  }
});

logList.addEventListener("change", async (e) => {
  if (e.target.classList.contains("status-select")) {
    const id = e.target.dataset.id;
    const status = e.target.value;
    await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await refreshAll();
  }
});

logList.addEventListener("click", async (e) => {
  if (e.target.classList.contains("icon-btn")) {
    const id = e.target.dataset.id;
    if (confirm("Delete this log entry?")) {
      await fetch(`${API}/${id}`, { method: "DELETE" });
      await refreshAll();
    }
  }
});

filterTabs.addEventListener("click", (e) => {
  if (e.target.classList.contains("filter-tab")) {
    document
      .querySelectorAll(".filter-tab")
      .forEach((tab) => tab.classList.remove("is-active"));
    e.target.classList.add("is-active");
    activeFilter = e.target.dataset.filter;
    renderLog();
  }
});

// ---- Init ----
document.getElementById("date_applied").valueAsDate = new Date();
refreshAll();
