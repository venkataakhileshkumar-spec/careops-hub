const toneVar = {
  teal: "var(--teal)",
  amber: "var(--amber)",
  rust: "var(--rust)",
  slate: "var(--slate)",
};

export default function StatCard({ label, value, foot, tone = "teal" }) {
  return (
    <div className="stat-card" style={{ "--tone": toneVar[tone] }}>
      <p className="stat-label">{label}</p>
      <div className="stat-value">{value}</div>
      {foot && <p className="stat-foot">{foot}</p>}
    </div>
  );
}
