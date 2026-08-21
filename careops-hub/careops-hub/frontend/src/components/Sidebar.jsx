import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/members", label: "Members" },
  { to: "/tasks", label: "Care Tasks" },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">CareOps Hub</span>
        <span className="brand-sub">Member &amp; Care Ops</span>
      </div>

      <nav className="nav-group">
        <p className="nav-eyebrow">Workspace</p>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        CareOps Hub v1.0
        <br />
        Internal care operations tool
      </div>
    </aside>
  );
}
