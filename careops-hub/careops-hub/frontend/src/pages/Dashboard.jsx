import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import StatCard from "../components/StatCard";
import { PriorityTag, TaskStatusTag } from "../components/Tag";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [urgentTasks, setUrgentTasks] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.stats(), api.tasks.list({ status: "open" })])
      .then(([s, tasks]) => {
        setStats(s);
        setUrgentTasks(
          tasks
            .filter((t) => t.priority !== "routine")
            .slice(0, 6)
        );
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="main"><div className="error-banner">{error}</div></div>;
  if (!stats) return <div className="loading">Loading dashboard…</div>;

  return (
    <div className="main">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Overview · {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">A read on member panel health and open care work.</p>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard label="Total members" value={stats.totalMembers} foot={`${stats.activeMembers} active`} tone="teal" />
        <StatCard label="High-risk members" value={stats.highRisk} foot="Flagged for close monitoring" tone="rust" />
        <StatCard label="Open care tasks" value={stats.openTasks} foot={`${stats.criticalTasks} critical`} tone="amber" />
        <StatCard label="Overdue tasks" value={stats.overdueTasks} foot="Past due date, not yet done" tone="rust" />
      </div>

      <div className="panel" style={{ marginBottom: 24 }}>
        <div className="panel-head">
          <h3>Needs attention</h3>
          <Link to="/tasks" className="btn btn-ghost">View all tasks →</Link>
        </div>
        {urgentTasks.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">Nothing urgent on the board</p>
            <p>Critical and urgent tasks will surface here.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Member</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Due</th>
              </tr>
            </thead>
            <tbody>
              {urgentTasks.map((t) => (
                <tr key={t.id}>
                  <td>{t.title}</td>
                  <td className="mono">{t.first_name} {t.last_name}</td>
                  <td><PriorityTag value={t.priority} /></td>
                  <td><TaskStatusTag value={t.status} /></td>
                  <td className="mono">{t.due_date || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="panel">
        <div className="panel-head">
          <h3>Open tasks by category</h3>
        </div>
        {stats.tasksByCategory.length === 0 ? (
          <div className="empty-state">No open tasks.</div>
        ) : (
          <table>
            <thead><tr><th>Category</th><th>Open tasks</th></tr></thead>
            <tbody>
              {stats.tasksByCategory.map((c) => (
                <tr key={c.category}>
                  <td style={{ textTransform: "capitalize" }}>{c.category.replace("_", " ")}</td>
                  <td className="mono">{c.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
