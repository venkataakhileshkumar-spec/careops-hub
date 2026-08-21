const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "careops.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mrn TEXT UNIQUE NOT NULL,               -- Member Record Number
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    dob TEXT NOT NULL,
    plan TEXT NOT NULL,                     -- e.g. HMO Gold, PPO Silver
    status TEXT NOT NULL DEFAULT 'active',  -- active, inactive, pending
    risk_tier TEXT NOT NULL DEFAULT 'low',  -- low, medium, high
    phone TEXT,
    email TEXT,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS care_tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'follow_up', -- follow_up, screening, medication, authorization, outreach
    priority TEXT NOT NULL DEFAULT 'routine',    -- routine, urgent, critical
    status TEXT NOT NULL DEFAULT 'open',         -- open, in_progress, done
    due_date TEXT,
    assigned_to TEXT,
    description TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE
  );
`);

// Seed with sample data on first run only
const memberCount = db.prepare("SELECT COUNT(*) AS c FROM members").get().c;
if (memberCount === 0) {
  const insertMember = db.prepare(`
    INSERT INTO members (mrn, first_name, last_name, dob, plan, status, risk_tier, phone, email, notes)
    VALUES (@mrn, @first_name, @last_name, @dob, @plan, @status, @risk_tier, @phone, @email, @notes)
  `);
  const insertTask = db.prepare(`
    INSERT INTO care_tasks (member_id, title, category, priority, status, due_date, assigned_to, description)
    VALUES (@member_id, @title, @category, @priority, @status, @due_date, @assigned_to, @description)
  `);

  const seedMembers = [
    { mrn: "MRN-100231", first_name: "Ravi", last_name: "Chandran", dob: "1958-03-14", plan: "PPO Silver", status: "active", risk_tier: "high", phone: "555-0142", email: "ravi.c@example.com", notes: "Diabetic, on quarterly A1C monitoring." },
    { mrn: "MRN-100447", first_name: "Aisha", last_name: "Bello", dob: "1990-11-02", plan: "HMO Gold", status: "active", risk_tier: "low", phone: "555-0198", email: "aisha.b@example.com", notes: "" },
    { mrn: "MRN-100812", first_name: "Marcus", last_name: "Lee", dob: "1975-07-22", plan: "EPO Bronze", status: "pending", risk_tier: "medium", phone: "555-0223", email: "marcus.lee@example.com", notes: "Pending enrollment verification." },
    { mrn: "MRN-101055", first_name: "Priya", last_name: "Nair", dob: "1982-01-30", plan: "PPO Silver", status: "active", risk_tier: "medium", phone: "555-0356", email: "priya.n@example.com", notes: "Post-op follow-up required." },
    { mrn: "MRN-101390", first_name: "Daniel", last_name: "Ortiz", dob: "1966-09-09", plan: "HMO Gold", status: "inactive", risk_tier: "low", phone: "555-0410", email: "d.ortiz@example.com", notes: "Coverage lapsed, outreach pending." }
  ];

  const memberIds = seedMembers.map((m) => insertMember.run(m).lastInsertRowid);

  const seedTasks = [
    { member_id: memberIds[0], title: "Schedule quarterly A1C panel", category: "screening", priority: "urgent", status: "open", due_date: "2026-09-02", assigned_to: "N. Fischer, RN", description: "Member overdue for diabetic monitoring labs." },
    { member_id: memberIds[0], title: "Confirm medication refill - metformin", category: "medication", priority: "routine", status: "in_progress", due_date: "2026-08-28", assigned_to: "Pharmacy Team", description: "" },
    { member_id: memberIds[1], title: "Annual wellness check reminder", category: "outreach", priority: "routine", status: "open", due_date: "2026-09-15", assigned_to: "Care Coordinator", description: "" },
    { member_id: memberIds[2], title: "Verify enrollment documents", category: "authorization", priority: "critical", status: "open", due_date: "2026-08-22", assigned_to: "Enrollment Team", description: "Missing signed application page 3." },
    { member_id: memberIds[3], title: "Post-surgical follow-up call", category: "follow_up", priority: "urgent", status: "in_progress", due_date: "2026-08-24", assigned_to: "N. Fischer, RN", description: "Check on recovery, surgical site." },
    { member_id: memberIds[4], title: "Re-engagement outreach", category: "outreach", priority: "routine", status: "open", due_date: "2026-09-05", assigned_to: "Care Coordinator", description: "Coverage lapsed 45 days ago." }
  ];
  seedTasks.forEach((t) => insertTask.run(t));
}

module.exports = db;
