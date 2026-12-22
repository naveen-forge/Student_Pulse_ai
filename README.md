# StudentPulse AI — Career Readiness & Skill Intelligence Workspace

Multi-view career readiness, interactive skill-building, and grounded AI mentoring platform developed by **Team Chatur AI (KIET University)**.

## Key Features
- **Command Center & Readiness Index:** Weighted score across Evidence Diversity (`35%`), Verified Role Skills (`35%`), Action Plan Execution (`20%`), and Consistency (`10%`) for `Python & AI Developer`, `Data Analyst`, and `Full-Stack` tracks.
- **Evidence Hub & AI Skill Matrix:** Log Assessments, Projects, and Certifications to auto-map skills across the 8-skill taxonomy, then verify or reject suggested mappings.
- **Skill Mastery Lab Pro (`LAB`):** Replaces the legacy video tutor with a 5-tab hands-on workspace for every skill (gaps sorted first):
  - **Learn:** Concept cards with copyable code snippets and completion checkmarks (`20%`).
  - **Code Practice:** Editable sandbox with automated concept checks, solution toggle, and reset (`25%`).
  - **Flashcards:** Active-recall flip cards with known tracking (`10%`).
  - **Skill Quiz:** Graded quiz (`>= 67%` to pass) with explanations, retry, and optional `+ Bonus AI Question` (`25%`).
  - **Mini-Project:** Milestone checklist with live Readiness impact preview and 1-click **Log Mastery & Close Gap** (`20%`).
  - Saves progress, XP, and rank tiers (`Novice` -> `Practitioner` -> `Builder` -> `Mastered`) in `localStorage`.
- **PulseBot AI Pro:** Grounded career mentor with strict anti-hallucination prompting (`temperature: 0.1`), full live workspace context, multi-turn memory, expandable drawer, transcript copy/clear, voice input (`en-IN` Web Speech API), **What-If Score Simulator**, **Role Comparison**, **7-Day Study Plan**, and **in-chat quizzes**.
- **Interview Studio, Jobs & Certificates:** Evidence-grounded interview prompts, India-wide job search via `/api/gemini`, and downloadable HTML readiness certificates.

## Folder Structure
```text
studentpulse-ai/
├── public/
│   ├── index.html          # Main SPA entry + Skill Mastery Lab & PulseBot AI Pro
│   ├── css/
│   │   └── style.css       # Custom animations & scrollbar styles
│   └── js/
│       └── script.js       # State engine, Skill Mastery Lab Pro, PulseBot AI Pro & views
├── server/
│   └── server.js           # Node.js Express server & grounded /api/gemini proxy
├── backend/
│   ├── main.py             # Optional Python FastAPI + SQLite REST backend
│   └── requirements.txt    # Python dependencies
├── .env.example            # Template for GEMINI_API_KEY & PORT (copy to .env)
├── .gitignore              # Keeps .env, node_modules, .venv, and SQLite DBs out of Git
├── package.json            # Scripts: start, dev, check
├── .vscode/
│   └── launch.json         # Press F5 in VS Code to launch localhost:3000
└── README.md               # Quick-start instructions
```

## Quick Start (Node.js / Express)
1. Extract `studentpulse-ai-fixed.zip` and open **`studentpulse-ai/`** in VS Code.
2. Copy `.env.example` to `.env` and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   *(Never commit `.env` or share your real API key.)*
3. Install dependencies, run the syntax check, and start the server:
   ```bash
   npm install
   npm run check
   npm start
   ```
4. Visit **http://localhost:3000** (health check: **http://localhost:3000/api/health**).

### Demo Login Credentials
- **Email:** `pranjal.2628mca0136@kiet.edu`
- **Password:** `ChaturAI@2026`
- *(Or click **1-Click Synthetic Student Workspace**.)*

> **Note:** Client-side demo authentication uses Base64 encoding for convenience only. Use server-side password hashing (e.g., `bcrypt` / `argon2`) before deploying for real student accounts.

## Optional Python FastAPI Backend (`127.0.0.1:8000`)
```bash
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS / Linux:      source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```
API docs: **http://127.0.0.1:8000/docs**
