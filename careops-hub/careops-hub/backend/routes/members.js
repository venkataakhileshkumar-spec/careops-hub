const express = require("express");
const db = require("../db");

const router = express.Router();

// GET /api/members?search=&status=&risk_tier=
router.get("/", (req, res) => {
  const { search = "", status = "", risk_tier = "" } = req.query;
  let query = "SELECT * FROM members WHERE 1=1";
  const params = [];

  if (search) {
    query += " AND (first_name LIKE ? OR last_name LIKE ? OR mrn LIKE ?)";
    const term = `%${search}%`;
    params.push(term, term, term);
  }
  if (status) {
    query += " AND status = ?";
    params.push(status);
  }
  if (risk_tier) {
    query += " AND risk_tier = ?";
    params.push(risk_tier);
  }
  query += " ORDER BY created_at DESC";

  const members = db.prepare(query).all(...params);
  res.json(members);
});

// GET /api/members/:id  (includes their care tasks)
router.get("/:id", (req, res) => {
  const member = db.prepare("SELECT * FROM members WHERE id = ?").get(req.params.id);
  if (!member) return res.status(404).json({ error: "Member not found" });

  const tasks = db
    .prepare("SELECT * FROM care_tasks WHERE member_id = ? ORDER BY due_date ASC")
    .all(req.params.id);

  res.json({ ...member, tasks });
});

// POST /api/members
router.post("/", (req, res) => {
  const { mrn, first_name, last_name, dob, plan, status, risk_tier, phone, email, notes } = req.body;

  if (!mrn || !first_name || !last_name || !dob || !plan) {
    return res.status(400).json({ error: "mrn, first_name, last_name, dob, and plan are required" });
  }

  try {
    const result = db
      .prepare(
        `INSERT INTO members (mrn, first_name, last_name, dob, plan, status, risk_tier, phone, email, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        mrn,
        first_name,
        last_name,
        dob,
        plan,
        status || "active",
        risk_tier || "low",
        phone || "",
        email || "",
        notes || ""
      );
    const member = db.prepare("SELECT * FROM members WHERE id = ?").get(result.lastInsertRowid);
    res.status(201).json(member);
  } catch (err) {
    if (String(err).includes("UNIQUE")) {
      return res.status(409).json({ error: "A member with that MRN already exists" });
    }
    res.status(500).json({ error: "Could not create member" });
  }
});

// PUT /api/members/:id
router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM members WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Member not found" });

  const updated = { ...existing, ...req.body };
  db.prepare(
    `UPDATE members SET first_name=?, last_name=?, dob=?, plan=?, status=?, risk_tier=?, phone=?, email=?, notes=?
     WHERE id=?`
  ).run(
    updated.first_name,
    updated.last_name,
    updated.dob,
    updated.plan,
    updated.status,
    updated.risk_tier,
    updated.phone,
    updated.email,
    updated.notes,
    req.params.id
  );

  res.json(db.prepare("SELECT * FROM members WHERE id = ?").get(req.params.id));
});

// DELETE /api/members/:id
router.delete("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM members WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Member not found" });

  db.prepare("DELETE FROM members WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

module.exports = router;
