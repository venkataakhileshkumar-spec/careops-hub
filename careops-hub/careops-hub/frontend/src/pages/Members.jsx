import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { RiskTag, MemberStatusTag } from "../components/Tag";
import MemberFormModal from "../components/MemberFormModal";

export default function Members() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [riskTier, setRiskTier] = useState("");
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

  const load = useCallback(() => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (status) params.status = status;
    if (riskTier) params.risk_tier = riskTier;
    api.members
      .list(params)
      .then(setMembers)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [search, status, riskTier]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const handleCreate = async (data) => {
    await api.members.create(data);
    setShowForm(false);
    load();
  };

  return (
    <div className="main">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Member panel</p>
          <h1 className="page-title">Members</h1>
          <p className="page-sub">{members.length} member{members.length === 1 ? "" : "s"} matching current filters.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Add member</button>
      </div>

      <div className="filter-bar">
        <input
          className="input"
          placeholder="Search name or MRN…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="inactive">Inactive</option>
        </select>
        <select className="select" value={riskTier} onChange={(e) => setRiskTier(e.target.value)}>
          <option value="">All risk tiers</option>
          <option value="low">Low risk</option>
          <option value="medium">Medium risk</option>
          <option value="high">High risk</option>
        </select>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="panel">
        {loading ? (
          <div className="loading">Loading members…</div>
        ) : members.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">No members match these filters</p>
            <p>Try clearing a filter, or add a new member record.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>MRN</th>
                <th>Name</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Risk</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id} className="row-link" onClick={() => navigate(`/members/${m.id}`)}>
                  <td className="mono">{m.mrn}</td>
                  <td>{m.first_name} {m.last_name}</td>
                  <td>{m.plan}</td>
                  <td><MemberStatusTag value={m.status} /></td>
                  <td><RiskTag value={m.risk_tier} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showForm && <MemberFormModal onClose={() => setShowForm(false)} onSubmit={handleCreate} />}
    </div>
  );
}
