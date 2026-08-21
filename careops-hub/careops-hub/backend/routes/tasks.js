const express = require("express");
const db = require("../db");

const router = express.Router();

// GET /api/tasks?status=&priority=&category=
router.get("/", (req, res) => {
  const { status = "", priority = "", category = "" } = req.query;
  let query = `
    SELECT ct.*, m.first_name, m.last_name, m.mrn
    FROM care_tasks ct
    JOIN members m ON m.id = ct.member_id
    WHERE 1=1
  `;
  const params = [];

  if (status) {
    query += " AND ct.status = ?";
    params.push(status);
  }
  if (priority) {
    query += " AND ct.priority = ?";
    params.push(priority);
  }
  if (category) {
    query += " AND ct.category = ?";
    params.push(category);
  }
  query += " ORDER BY ct.due_date ASC";

  res.json(db.prepare(query).all(...params));
});

// POST /api/tasks
router.post("/", (req, res) => {
  const { member_id, title, category, priority, status, due_date, assigned_to, description } = req.body;

  if (!member_id || !title) {
    return res.status(400).json({ error: "member_id and title are required" });
  }
  const member = db.prepare("SELECT id FROM members WHERE id = ?").get(member_id);
  if (!member) return res.status(404).json({ error: "Member not found" });

  const result = db
    .prepare(
      `INSERT INTO care_tasks (member_id, title, category, priority, status, due_date, assigned_to, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      member_id,
      title,
      category || "follow_up",
      priority || "routine",
      status || "open",
      due_date || null,
      assigned_to || "",
      description || ""
    );

  res.status(201).json(db.prepare("SELECT * FROM care_tasks WHERE id = ?").get(result.lastInsertRowid));
});

// PUT /api/tasks/:id
router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM care_tasks WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Task not found" });

  const updated = { ...existing, ...req.body };
  db.prepare(
    `UPDATE care_tasks SET title=?, category=?, priority=?, status=?, due_date=?, assigned_to=?, description=?, updated_at=datetime('now')
     WHERE id=?`
  ).run(
    updated.title,
    updated.category,
    updated.priority,
    updated.status,
    updated.due_date,
    updated.assigned_to,
    updated.description,
    req.params.id
  );

  res.json(db.prepare("SELECT * FROM care_tasks WHERE id = ?").get(req.params.id));
});

// DELETE /api/tasks/:id
router.delete("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM care_tasks WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Task not found" });

  db.prepare("DELETE FROM care_tasks WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

module.exports = router;
