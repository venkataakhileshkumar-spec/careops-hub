import { useState } from "react";

const empty = {
  title: "",
  category: "follow_up",
  priority: "routine",
  status: "open",
  due_date: "",
  assigned_to: "",
  description: "",
};

export default function TaskFormModal({ initial, memberOptions, fixedMemberId, onClose, onSubmit }) {
  const [form, setForm] = useState(initial ? { ...empty, ...initial } : { ...empty, member_id: fixedMemberId || "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{initial ? "Edit care task" : "New care task"}</h3>
          <button className="btn btn-ghost" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="error-banner">{error}</div>}

            {!fixedMemberId && (
              <div className="field">
                <label htmlFor="member_id">Member</label>
                <select id="member_id" required value={form.member_id} onChange={set("member_id")}>
                  <option value="" disabled>Select a member</option>
                  {memberOptions.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.first_name} {m.last_name} — {m.mrn}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="field">
              <label htmlFor="title">Task title</label>
              <input id="title" required value={form.title} onChange={set("title")} placeholder="e.g. Schedule follow-up labs" />
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="category">Category</label>
                <select id="category" value={form.category} onChange={set("category")}>
                  <option value="follow_up">Follow-up</option>
                  <option value="screening">Screening</option>
                  <option value="medication">Medication</option>
                  <option value="authorization">Authorization</option>
                  <option value="outreach">Outreach</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="priority">Priority</label>
                <select id="priority" value={form.priority} onChange={set("priority")}>
                  <option value="routine">Routine</option>
                  <option value="urgent">Urgent</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="status">Status</label>
                <select id="status" value={form.status} onChange={set("status")}>
                  <option value="open">Open</option>
                  <option value="in_progress">In progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="due_date">Due date</label>
                <input id="due_date" type="date" value={form.due_date || ""} onChange={set("due_date")} />
              </div>
            </div>

            <div className="field">
              <label htmlFor="assigned_to">Assigned to</label>
              <input id="assigned_to" value={form.assigned_to} onChange={set("assigned_to")} placeholder="e.g. N. Fischer, RN" />
            </div>

            <div className="field">
              <label htmlFor="description">Details</label>
              <textarea id="description" value={form.description} onChange={set("description")} />
            </div>
          </div>

          <div className="modal-foot">
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving…" : initial ? "Save changes" : "Create task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
