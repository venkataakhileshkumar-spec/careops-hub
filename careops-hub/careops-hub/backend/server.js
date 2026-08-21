const express = require("express");
const cors = require("cors");
const db = require("./db");
const membersRouter = require("./routes/members");
const tasksRouter = require("./routes/tasks");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use("/api/members", membersRouter);
app.use("/api/tasks", tasksRouter);

// Dashboard summary stats
app.get("/api/stats", (req, res) => {
  const totalMembers = db.prepare("SELECT COUNT(*) AS c FROM members").get().c;
  const activeMembers = db.prepare("SELECT COUNT(*) AS c FROM members WHERE status = 'active'").get().c;
  const highRisk = db.prepare("SELECT COUNT(*) AS c FROM members WHERE risk_tier = 'high'").get().c;

  const openTasks = db.prepare("SELECT COUNT(*) AS c FROM care_tasks WHERE status != 'done'").get().c;
  const criticalTasks = db
    .prepare("SELECT COUNT(*) AS c FROM care_tasks WHERE priority = 'critical' AND status != 'done'")
    .get().c;
  const overdueTasks = db
    .prepare("SELECT COUNT(*) AS c FROM care_tasks WHERE status != 'done' AND due_date < date('now')")
    .get().c;

  const tasksByCategory = db
    .prepare("SELECT category, COUNT(*) AS count FROM care_tasks WHERE status != 'done' GROUP BY category")
    .all();

  const tasksByStatus = db
    .prepare("SELECT status, COUNT(*) AS count FROM care_tasks GROUP BY status")
    .all();

  res.json({
    totalMembers,
    activeMembers,
    highRisk,
    openTasks,
    criticalTasks,
    overdueTasks,
    tasksByCategory,
    tasksByStatus,
  });
});

app.get("/api/health", (req, res) => res.json({ ok: true, service: "CareOps Hub API" }));

app.listen(PORT, () => {
  console.log(`CareOps Hub API running on http://localhost:${PORT}`);
});
