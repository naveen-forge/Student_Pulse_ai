"""
StudentPulse AI — Python FastAPI + SQLite Backend Service
Team ChaturAI: Pranjal Prakhar, Nimisha Upadhyay, Naveen Kumar, Kajal Kumari
Course: AI Fundamentals & Python Programming (KIET University)
Mentors: Ms. Mahima Tayal & Mr. Aravind Reddy
"""

from datetime import datetime
import os
import re
import sqlite3
from typing import List, Literal
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="StudentPulse AI — Python FastAPI Backend",
    description="Modular Three-Layer Career Readiness & Hybrid Skill-Mapping API",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = os.path.join(os.path.dirname(__file__), "studentpulse.db")

APPROVED_SKILLS = {
    "Python Programming": ["python", "fastapi", "pandas", "numpy", "pytest", "oop", "script", "flask", "django"],
    "SQL & Databases": ["sql", "sqlite", "postgresql", "mysql", "database", "schema", "query", "crud", "join", "index"],
    "Data Structures & Algorithms": ["data structure", "algorithm", "dsa", "tree", "graph", "bfs", "dfs", "dijkstra", "sorting", "complexity"],
    "AI & Machine Learning": ["ai", "machine learning", "nlp", "llm", "gemini", "model", "classification", "regression", "scikit", "prompt"],
    "REST APIs & Backend": ["api", "rest", "fastapi", "endpoint", "http", "json", "pydantic", "backend", "swagger"],
    "Web Frontend (HTML/CSS/JS)": ["html", "css", "javascript", "tailwind", "frontend", "ui", "react", "dom", "responsive"],
    "Git & Version Control": ["git", "github", "version control", "branch", "commit", "pull request", "ci/cd"],
    "Technical Documentation": ["documentation", "srs", "architecture", "readme", "uml", "er diagram", "specification", "design"],
}

CAREER_ROLES = {
    "python_ai": [
        "Python Programming", "AI & Machine Learning", "Data Structures & Algorithms",
        "REST APIs & Backend", "SQL & Databases", "Git & Version Control"
    ],
    "data_analyst": [
        "Python Programming", "SQL & Databases", "AI & Machine Learning",
        "Technical Documentation", "Git & Version Control"
    ],
    "fullstack": [
        "REST APIs & Backend", "Web Frontend (HTML/CSS/JS)", "Python Programming",
        "SQL & Databases", "Git & Version Control", "Data Structures & Algorithms"
    ],
}


class EvidenceCreate(BaseModel):
    type: Literal["Assessment", "Project", "Certification"]
    title: str = Field(..., min_length=4, max_length=160)
    date: str = Field(..., min_length=8, max_length=20)
    description: str = Field(..., min_length=15, max_length=1500)


class SkillStatusUpdate(BaseModel):
    status: Literal["verified", "suggested", "rejected"]


class ActionStatusUpdate(BaseModel):
    status: Literal["Pending", "In Progress", "Completed"]


class InterviewPromptRequest(BaseModel):
    evidence_id: str
    focus_skill: str


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_conn()
    cur = conn.cursor()
    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS evidence (
            id TEXT PRIMARY KEY,
            type TEXT NOT NULL,
            title TEXT NOT NULL,
            date TEXT NOT NULL,
            description TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS skill_mappings (
            id TEXT PRIMARY KEY,
            skill_name TEXT NOT NULL,
            evidence_id TEXT NOT NULL,
            basis TEXT NOT NULL,
            source TEXT NOT NULL,
            status TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS action_plans (
            id TEXT PRIMARY KEY,
            skill_name TEXT NOT NULL,
            title TEXT NOT NULL,
            priority TEXT NOT NULL,
            status TEXT NOT NULL,
            reason TEXT NOT NULL
        );
        """
    )

    count = cur.execute("SELECT COUNT(*) FROM evidence").fetchone()[0]
    if count == 0:
        cur.executemany(
            "INSERT INTO evidence (id, type, title, date, description) VALUES (?, ?, ?, ?, ?)",
            [
                ("EV-101", "Assessment", "Python Programming & OOP Mid-Term Assessment", "2026-09-20",
                 "Scored 89% in KIET University Python assessment covering functions, dictionaries, and OOP."),
                ("EV-102", "Project", "Campus Attendance & Analytics FastAPI Backend", "2026-10-08",
                 "Engineered a REST API service in Python using FastAPI, Pydantic validation, SQLite schema, and Git."),
            ],
        )
        cur.executemany(
            "INSERT INTO skill_mappings (id, skill_name, evidence_id, basis, source, status) VALUES (?, ?, ?, ?, ?, ?)",
            [
                ("MAP-1", "Python Programming", "EV-101", "Scored 89% in Python OOP assessment.", "Python Rule Engine", "verified"),
                ("MAP-2", "REST APIs & Backend", "EV-102", "Built FastAPI REST endpoints with Pydantic.", "Python Rule Engine", "verified"),
                ("MAP-3", "SQL & Databases", "EV-102", "Integrated SQLite relational schema.", "Python Rule Engine", "verified"),
                ("MAP-4", "Git & Version Control", "EV-102", "Documented Git workflow in FastAPI project.", "Python Rule Engine", "verified"),
            ],
        )
        cur.executemany(
            "INSERT INTO action_plans (id, skill_name, title, priority, status, reason) VALUES (?, ?, ?, ?, ?, ?)",
            [
                ("ACT-1", "Data Structures & Algorithms", "Implement & benchmark 5 core Data Structures in Python", "High", "In Progress", "Missing core role skill"),
                ("ACT-2", "AI & Machine Learning", "Build and evaluate a classification prototype with F1 metrics", "Medium", "Pending", "Missing core role skill"),
            ],
        )
    conn.commit()
    conn.close()


init_db()


def minimize_pii(text: str) -> str:
    text = re.sub(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}", "[REDACTED_EMAIL]", text)
    text = re.sub(r"\b\d{4}MCA\d{4}\b", "[REDACTED_ID]", text, flags=re.IGNORECASE)
    return text.strip()


def extract_skills_from_text(title: str, description: str, ev_type: str) -> List[dict]:
    combined = minimize_pii(f"{title} {description}").lower()
    results = []
    for skill_name, keywords in APPROVED_SKILLS.items():
        hits = [kw for kw in keywords if kw in combined]
        if hits:
            status = "verified" if (len(hits) >= 2 or ev_type == "Certification") else "suggested"
            results.append(
                {
                    "skillName": skill_name,
                    "basis": f"Matched taxonomy keywords ({', '.join(hits[:3])}) in '{title}'",
                    "source": "Python FastAPI Rule Engine",
                    "status": status,
                }
            )
    return results


@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "StudentPulse AI FastAPI", "timestamp": datetime.utcnow().isoformat()}


@app.get("/api/evidence")
def list_evidence():
    conn = get_conn()
    rows = [dict(r) for r in conn.execute("SELECT * FROM evidence ORDER BY rowid DESC").fetchall()]
    conn.close()
    return {"count": len(rows), "items": rows}


@app.post("/api/evidence", status_code=201)
def create_evidence(payload: EvidenceCreate):
    conn = get_conn()
    cur = conn.cursor()
    ev_id = f"EV-{101 + cur.execute('SELECT COUNT(*) FROM evidence').fetchone()[0]}"
    cur.execute(
        "INSERT INTO evidence (id, type, title, date, description) VALUES (?, ?, ?, ?, ?)",
        (ev_id, payload.type, payload.title, payload.date, payload.description),
    )

    extracted = extract_skills_from_text(payload.title, payload.description, payload.type)
    for idx, sk in enumerate(extracted):
        map_id = f"MAP-{int(datetime.utcnow().timestamp())}-{idx}"
        cur.execute(
            "INSERT INTO skill_mappings (id, skill_name, evidence_id, basis, source, status) VALUES (?, ?, ?, ?, ?, ?)",
            (map_id, sk["skillName"], ev_id, sk["basis"], sk["source"], sk["status"]),
        )
        cur.execute(
            "UPDATE action_plans SET status = 'Completed' WHERE skill_name = ? AND status != 'Completed'",
            (sk["skillName"],),
        )

    conn.commit()
    conn.close()
    return {
        "status": "created",
        "evidence_id": ev_id,
        "engine": "Python FastAPI Rule Engine",
        "extracted_count": len(extracted),
        "skills": extracted,
    }


@app.post("/api/skills/analyse")
def analyse_skills(role: str = "python_ai"):
    required = CAREER_ROLES.get(role, CAREER_ROLES["python_ai"])
    conn = get_conn()
    mappings = [dict(r) for r in conn.execute("SELECT * FROM skill_mappings WHERE status != 'rejected'").fetchall()]
    conn.close()

    active_skills = {m["skill_name"] for m in mappings}
    gaps = [s for s in required if s not in active_skills]
    return {"role": role, "required_skills": required, "active_mappings": mappings, "skill_gaps": gaps}


@app.patch("/api/skills/{map_id}")
def review_skill(map_id: str, body: SkillStatusUpdate):
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("UPDATE skill_mappings SET status = ? WHERE id = ?", (body.status, map_id))
    if cur.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Skill mapping not found")
    conn.commit()
    conn.close()
    return {"id": map_id, "status": body.status}


@app.get("/api/action-plans")
def get_action_plans():
    conn = get_conn()
    actions = [dict(r) for r in conn.execute("SELECT * FROM action_plans").fetchall()]
    conn.close()
    return {"actions": actions}


@app.patch("/api/action-plans/{action_id}")
def update_action(action_id: str, body: ActionStatusUpdate):
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("UPDATE action_plans SET status = ? WHERE id = ?", (body.status, action_id))
    if cur.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Action plan item not found")
    conn.commit()
    conn.close()
    return {"id": action_id, "status": body.status}


@app.post("/api/interview/prompts")
def generate_contextual_prompts(req: InterviewPromptRequest):
    conn = get_conn()
    ev = conn.execute("SELECT * FROM evidence WHERE id = ?", (req.evidence_id,)).fetchone()
    conn.close()
    if not ev:
        raise HTTPException(status_code=404, detail="Evidence artifact not found")

    title = ev["title"]
    return {
        "evidence_id": req.evidence_id,
        "focus_skill": req.focus_skill,
        "prompts": [
            {
                "id": "PR-1",
                "type": "Architecture Deep-Dive",
                "question": f"Walk through the architecture and technical trade-offs you made in '{title}'.",
            },
            {
                "id": "PR-2",
                "type": "Technical Edge-Case",
                "question": f"How did you apply {req.focus_skill} in '{title}', and how does it handle malformed inputs?",
            },
            {
                "id": "PR-3",
                "type": "Behavioral STAR Scenario",
                "question": f"Describe a debugging challenge you solved while building '{title}' using the STAR framework.",
            },
        ],
    }


@app.get("/api/readiness")
def compute_readiness(role: str = "python_ai"):
    required = CAREER_ROLES.get(role, CAREER_ROLES["python_ai"])
    conn = get_conn()
    ev_rows = conn.execute("SELECT * FROM evidence").fetchall()
    map_rows = conn.execute("SELECT * FROM skill_mappings WHERE status != 'rejected'").fetchall()
    act_rows = conn.execute("SELECT * FROM action_plans").fetchall()
    conn.close()

    distinct_types = len({r["type"] for r in ev_rows})
    ev_score = min(100, round((len(ev_rows) / 5) * 70 + (distinct_types / 3) * 30))

    verified_set = {r["skill_name"] for r in map_rows if r["status"] == "verified"}
    active_set = {r["skill_name"] for r in map_rows}
    pts = sum(1.0 if s in verified_set else (0.6 if s in active_set else 0.0) for s in required)
    skill_score = round((pts / len(required)) * 100) if required else 0

    act_pts = sum(1.0 if a["status"] == "Completed" else (0.5 if a["status"] == "In Progress" else 0.0) for a in act_rows)
    act_score = round((act_pts / len(act_rows)) * 100) if act_rows else 0

    readiness_pct = round(ev_score * 0.35 + skill_score * 0.35 + act_score * 0.20 + 60 * 0.10)
    return {
        "role": role,
        "formative_readiness_pct": readiness_pct,
        "breakdown": {
            "evidence_35": ev_score,
            "skills_35": skill_score,
            "actions_20": act_score,
        },
        "disclaimer": "Formative learning guide only; not an automated hiring decision.",
    }


@app.get("/api/opportunities/nearby")
def nearby_opportunities(location: str = "All India"):
    items = [
        {"id": "JOB-101", "title": "Python & FastAPI Backend Intern", "city": "Patna, Bihar", "mode": "Hybrid"},
        {"id": "JOB-102", "title": "Full-Stack Web & API Developer", "city": "Patna, Bihar", "mode": "On-site"},
        {"id": "JOB-104", "title": "Data & AI Analytics Associate", "city": "Darbhanga, Bihar", "mode": "Hybrid"},
        {"id": "JOB-106", "title": "Junior AI & Full-Stack Engineer", "city": "Remote (All India)", "mode": "Remote"},
        {"id": "JOB-109", "title": "Full-Stack Web & Cloud Developer", "city": "Mumbai, Maharashtra", "mode": "Hybrid"},
    ]
    q = location.strip().lower()
    if not q or "all india" in q or "pan-india" in q or q == "india":
        return {"location": location, "scope": "All India", "count": len(items), "opportunities": items}
    matched = [
        it for it in items
        if q in it["city"].lower() or q in it["mode"].lower() or it["mode"].lower() == "remote"
    ]
    return {"location": location, "scope": "Filtered", "count": len(matched), "opportunities": matched or items}
  