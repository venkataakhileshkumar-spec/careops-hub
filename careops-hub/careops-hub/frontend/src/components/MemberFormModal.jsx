import { useState } from "react";

const empty = {
  mrn: "",
  first_name: "",
  last_name: "",
  dob: "",
  plan: "",
  status: "active",
  risk_tier: "low",
  phone: "",
  email: "",
  notes: "",
};

export default function MemberFormModal({ initial, onClose, onSubmit }) {
  const [form, setForm] = useState(initial ? { ...empty, ...initial } : empty);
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
          <h3>{initial ? "Edit member" : "Add member"}</h3>
          <button className="btn btn-ghost" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="error-banner">{error}</div>}

            <div className="field-row">
              <div className="field">
                <label htmlFor="mrn">Member record number</label>
                <input id="mrn" required disabled={!!initial} value={form.mrn} onChange={set("mrn")} placeholder="MRN-100000" />
              </div>
              <div className="field">
                <label htmlFor="dob">Date of birth</label>
                <input id="dob" type="date" required value={form.dob} onChange={set("dob")} />
              </div>
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="first_name">First name</label>
                <input id="first_name" required value={form.first_name} onChange={set("first_name")} />
              </div>
              <div className="field">
                <label htmlFor="last_name">Last name</label>
                <input id="last_name" required value={form.last_name} onChange={set("last_name")} />
              </div>
            </div>

            <div className="field">
              <label htmlFor="plan">Plan</label>
              <input id="plan" required value={form.plan} onChange={set("plan")} placeholder="e.g. PPO Silver" />
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="status">Status</label>
                <select id="status" value={form.status} onChange={set("status")}>
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="risk_tier">Risk tier</label>
                <select id="risk_tier" value={form.risk_tier} onChange={set("risk_tier")}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="phone">Phone</label>
                <input id="phone" value={form.phone} onChange={set("phone")} />
              </div>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input id="email" type="email" value={form.email} onChange={set("email")} />
              </div>
            </div>

            <div className="field">
              <label htmlFor="notes">Care notes</label>
              <textarea id="notes" value={form.notes} onChange={set("notes")} />
            </div>
          </div>

          <div className="modal-foot">
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving…" : initial ? "Save changes" : "Add member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
