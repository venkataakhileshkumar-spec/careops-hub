const PRIORITY_TONE = { routine: "slate", urgent: "amber", critical: "rust" };
const RISK_TONE = { low: "teal", medium: "amber", high: "rust" };
const TASK_STATUS_TONE = { open: "amber", in_progress: "teal", done: "slate" };
const MEMBER_STATUS_TONE = { active: "teal", pending: "amber", inactive: "slate" };

const LABELS = {
  follow_up: "Follow-up",
  screening: "Screening",
  medication: "Medication",
  authorization: "Authorization",
  outreach: "Outreach",
  in_progress: "In progress",
};

function label(value) {
  return LABELS[value] || (value ? value[0].toUpperCase() + value.slice(1) : "");
}

export function PriorityTag({ value }) {
  return <span className={`tag tag-${PRIORITY_TONE[value] || "slate"}`}>{label(value)}</span>;
}

export function RiskTag({ value }) {
  return <span className={`tag tag-${RISK_TONE[value] || "slate"}`}>{label(value)} risk</span>;
}

export function TaskStatusTag({ value }) {
  return <span className={`tag tag-${TASK_STATUS_TONE[value] || "slate"}`}>{label(value)}</span>;
}

export function MemberStatusTag({ value }) {
  return <span className={`tag tag-${MEMBER_STATUS_TONE[value] || "slate"}`}>{label(value)}</span>;
}

export function CategoryTag({ value }) {
  return <span className="tag tag-slate">{label(value)}</span>;
}
