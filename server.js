// server.js
// Backend for the Job Application Tracker.
// Express serves a REST API + the static frontend. Data is stored in a local
// JSON file (db.json) - no native compilation, no external database needed,
// works the same on every machine.

const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, "db.json");

// ---- Simple JSON file "database" ----

function loadData() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = { nextId: 1, applications: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  return JSON.parse(raw);
}

function saveData(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ---- API routes ----

// Get all applications (most recent first)
app.get("/api/applications", (req, res) => {
  const data = loadData();
  const sorted = [...data.applications].sort((a, b) => {
    if (a.date_applied === b.date_applied) return b.id - a.id;
    return a.date_applied < b.date_applied ? 1 : -1;
  });
  res.json(sorted);
});

// Add a new application
app.post("/api/applications", (req, res) => {
  const { company, role, status, date_applied, notes } = req.body;

  if (!company || !role || !date_applied) {
    return res
      .status(400)
      .json({ error: "company, role, and date_applied are required" });
  }

  const data = loadData();
  const newApp = {
    id: data.nextId,
    company,
    role,
    status: status || "Applied",
    date_applied,
    notes: notes || "",
    created_at: new Date().toISOString(),
  };

  data.applications.push(newApp);
  data.nextId += 1;
  saveData(data);

  res.status(201).json(newApp);
});

// Update an application (e.g. change status)
app.put("/api/applications/:id", (req, res) => {
  const id = Number(req.params.id);
  const data = loadData();
  const idx = data.applications.findIndex((a) => a.id === id);

  if (idx === -1) {
    return res.status(404).json({ error: "Application not found" });
  }

  const existing = data.applications[idx];
  const updated = {
    ...existing,
    company: req.body.company ?? existing.company,
    role: req.body.role ?? existing.role,
    status: req.body.status ?? existing.status,
    date_applied: req.body.date_applied ?? existing.date_applied,
    notes: req.body.notes ?? existing.notes,
  };

  data.applications[idx] = updated;
  saveData(data);

  res.json(updated);
});

// Delete an application
app.delete("/api/applications/:id", (req, res) => {
  const id = Number(req.params.id);
  const data = loadData();
  const idx = data.applications.findIndex((a) => a.id === id);

  if (idx === -1) {
    return res.status(404).json({ error: "Application not found" });
  }

  data.applications.splice(idx, 1);
  saveData(data);

  res.status(204).send();
});

// Dashboard stats: counts by status
app.get("/api/stats", (req, res) => {
  const data = loadData();
  const stats = { Applied: 0, OA: 0, Interview: 0, Offer: 0, Rejected: 0 };

  data.applications.forEach((a) => {
    stats[a.status] = (stats[a.status] || 0) + 1;
  });

  res.json({ ...stats, total: data.applications.length });
});

app.listen(PORT, () => {
  console.log(`Job Application Tracker running at http://localhost:${PORT}`);
});
