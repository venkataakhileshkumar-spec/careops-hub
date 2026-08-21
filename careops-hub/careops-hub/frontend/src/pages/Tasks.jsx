import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { PriorityTag, TaskStatusTag, CategoryTag } from "../components/Tag";
import TaskFormModal from "../components/TaskFormModal";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [category, setCategory] = useState("");
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    const params = {};
    if (status) params.status = status;
    if (priority) params.priority = priority;
    if (category) params.category = category;
    Promise.all([api.tasks.list(params), api.members.list()])
      .then(([t, m]) => {
        setTasks(t);
        setMembers(m);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [status, priority, category]);

  useEffect(load, [load]);

  const handleCreate = async (data) => {
    await api.tasks.create(data);
    setShowForm(false);
    load();
  };

  const toggleDone = async (task) => {
    await api.tasks.update(task.id, { status: task.status === "done" ? "open" : "done" });
    load();
  };

  const deleteTask = async (task) => {
    if (!confirm(`Delete task "${task.title}"?`)) return;
    await api.tasks.remove(task.id);
    load();
  };

  return (
    <div className="main">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Care operations</p>
          <h1 className="page-title">Care Tasks</h1>
          <p className="page-sub">{tasks.length} task{tasks.length === 1 ? "" : "s"} matching current filters.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New task</button>
      </div>

      <div className="filter-bar">
        <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="done">Done</option>
        </select>
        <select className="select" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All priorities</option>
          <option value="routine">Routine</option>
          <option value="urgent">Urgent</option>
          <option value="critical">Critical</option>
        </select>
        <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          <option value="follow_up">Follow-up</option>
          <option value="screening">Screening</option>
          <option value="medication">Medication</option>
          <option value="authorization">Authorization</option>
          <option value="outreach">Outreach</option>
        </select>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="panel">
        {loading ? (
          <div className="loading">Loading tasks…</div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">No tasks match these filters</p>
            <p>Try clearing a filter, or create a new care task.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Member</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Due</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td>{t.title}</td>
                  <td>
                    <Link to={`/members/${t.member_id}`} className="mono">
                      {t.first_name} {t.last_name}
                    </Link>
                  </td>
                  <td><CategoryTag value={t.category} /></td>
                  <td><PriorityTag value={t.priority} /></td>
                  <td><TaskStatusTag value={t.status} /></td>
                  <td className="mono">{t.due_date || "—"}</td>
                  <td style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                    <button className="btn btn-ghost" onClick={() => toggleDone(t)}>
                      {t.status === "done" ? "Reopen" : "Mark done"}
                    </button>
                    <button className="btn btn-ghost" onClick={() => deleteTask(t)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showForm && (
        <TaskFormModal memberOptions={members} onClose={() => setShowForm(false)} onSubmit={handleCreate} />
      )}
    </div>
  );
}
