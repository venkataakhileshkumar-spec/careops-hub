import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "../api";
import { RiskTag, MemberStatusTag, PriorityTag, TaskStatusTag, CategoryTag } from "../components/Tag";
import MemberFormModal from "../components/MemberFormModal";
import TaskFormModal from "../components/TaskFormModal";

const RISK_TONE = { low: "teal", medium: "amber", high: "rust" };

export default function MemberDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [error, setError] = useState("");
  const [showEdit, setShowEdit] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);

  const load = useCallback(() => {
    api.members.get(id).then(setMember).catch((e) => setError(e.message));
  }, [id]);

  useEffect(load, [load]);

  const handleUpdate = async (data) => {
    await api.members.update(id, data);
    setShowEdit(false);
    load();
  };

  const handleDeleteMember = async () => {
    if (!confirm(`Remove ${member.first_name} ${member.last_name} and all associated tasks?`)) return;
    await api.members.remove(id);
    navigate("/members");
  };

  const handleCreateTask = async (data) => {
    await api.tasks.create({ ...data, member_id: Number(id) });
    setShowTaskForm(false);
    load();
  };

  const toggleTaskDone = async (task) => {
    await api.tasks.update(task.id, { status: task.status === "done" ? "open" : "done" });
    load();
  };

  const deleteTask = async (task) => {
    if (!confirm(`Delete task "${task.title}"?`)) return;
    await api.tasks.remove(task.id);
    load();
  };

  if (error) return <div className="main"><div className="error-banner">{error}</div></div>;
  if (!member) return <div className="loading">Loading member…</div>;

  return (
    <div className="main">
      <p className="page-eyebrow"><Link to="/members">← All members</Link></p>

      <div className="chart-tab" style={{ "--tone": `var(--${RISK_TONE[member.risk_tier]})` }}>
        <div>
          <p className="chart-tab-id">{member.mrn}</p>
          <h1 className="chart-tab-name">{member.first_name} {member.last_name}</h1>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <MemberStatusTag value={member.status} />
            <RiskTag value={member.risk_tier} />
          </div>
        </div>

        <div className="detail-grid">
          <div className="detail-field"><label>Date of birth</label><span>{member.dob}</span></div>
          <div className="detail-field"><label>Plan</label><span>{member.plan}</span></div>
          <div className="detail-field"><label>Phone</label><span>{member.phone || "—"}</span></div>
          <div className="detail-field"><label>Email</label><span>{member.email || "—"}</span></div>
        </div>
      </div>

      {member.notes && (
        <div className="panel" style={{ marginBottom: 24, padding: "16px 20px" }}>
          <p className="stat-label" style={{ marginBottom: 6 }}>Care notes</p>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>{member.notes}</p>
        </div>
      )}

      <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
        <button className="btn" onClick={() => setShowEdit(true)}>Edit member</button>
        <button className="btn btn-danger" onClick={handleDeleteMember}>Remove member</button>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h3>Care tasks</h3>
          <button className="btn btn-primary" onClick={() => setShowTaskForm(true)}>+ New task</button>
        </div>

        {member.tasks.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">No care tasks yet</p>
            <p>Create one to start tracking follow-ups for this member.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Due</th>
                <th>Assigned</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {member.tasks.map((t) => (
                <tr key={t.id}>
                  <td>{t.title}</td>
                  <td><CategoryTag value={t.category} /></td>
                  <td><PriorityTag value={t.priority} /></td>
                  <td><TaskStatusTag value={t.status} /></td>
                  <td className="mono">{t.due_date || "—"}</td>
                  <td>{t.assigned_to || "—"}</td>
                  <td style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                    <button className="btn btn-ghost" onClick={() => toggleTaskDone(t)}>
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

      {showEdit && (
        <MemberFormModal initial={member} onClose={() => setShowEdit(false)} onSubmit={handleUpdate} />
      )}
      {showTaskForm && (
        <TaskFormModal fixedMemberId={id} memberOptions={[]} onClose={() => setShowTaskForm(false)} onSubmit={handleCreateTask} />
      )}
    </div>
  );
}
