window.__splashDismissed = false;
window.dismissLaunchSplash = function () {
  if (window.__splashDismissed) return;
  window.__splashDismissed = true;
  const splash = document.getElementById('logoLaunchSplash');
  if (!splash) return;
  splash.style.opacity = '0';
  splash.style.transform = 'scale3d(1.03, 1.03, 1)';
  splash.style.pointerEvents = 'none';
  setTimeout(function () {
    if (splash && splash.parentNode) splash.parentNode.removeChild(splash);
  }, 950);
};

(function startSmooth60FpsLaunch() {
  const canvas = document.getElementById('splashParticleCanvas');
  const bar = document.getElementById('splashProgressBar');
  const pct = document.getElementById('splashPercentText');
  const status = document.getElementById('splashStatusText');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const particles = [];

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  if (ctx) {
    for (let i = 0; i < 36; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: 1.2 + Math.random() * 1.6,
        c: i % 2 === 0 ? 'rgba(129, 140, 248, 0.55)' : 'rgba(52, 211, 153, 0.45)'
      });
    }
  }

  const duration = 2600;
  const startTime = performance.now();

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function animateFrame(now) {
    if (window.__splashDismissed) return;
    const elapsed = now - startTime;
    const rawT = Math.min(1, elapsed / duration);
    const eased = easeOutCubic(rawT);
    const percent = Math.round(eased * 100);

    if (bar) bar.style.transform = 'scaleX(' + eased.toFixed(4) + ')';
    if (pct) pct.textContent = percent + '%';
    if (status) {
      if (percent < 35) status.textContent = 'Initializing Neural Workspace...';
      else if (percent < 75) status.textContent = 'Connecting FastAPI & Gemini 3 Engine...';
      else status.textContent = 'Ready — Developed by Chatur AI';
    }

    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = dx * dx + dy * dy;
          if (dist < 14000) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = 'rgba(99, 102, 241,' + (0.14 * (1 - dist / 14000)).toFixed(3) + ')';
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
    }

    if (rawT < 1) {
      requestAnimationFrame(animateFrame);
    } else {
      setTimeout(window.dismissLaunchSplash, 260);
    }
  }

  requestAnimationFrame(animateFrame);
})();

const APPROVED_SKILLS = {
  "Python Programming": ["python", "fastapi", "pandas", "numpy", "pytest", "oop", "script", "flask", "django"],
  "SQL & Databases": ["sql", "sqlite", "postgresql", "mysql", "database", "schema", "query", "crud", "join", "index"],
  "Data Structures & Algorithms": ["data structure", "algorithm", "dsa", "tree", "graph", "bfs", "dfs", "dijkstra", "sorting", "complexity"],
  "AI & Machine Learning": ["ai", "machine learning", "nlp", "llm", "gemini", "model", "classification", "regression", "scikit", "prompt"],
  "REST APIs & Backend": ["api", "rest", "fastapi", "endpoint", "http", "json", "pydantic", "backend", "swagger"],
  "Web Frontend (HTML/CSS/JS)": ["html", "css", "javascript", "tailwind", "frontend", "ui", "react", "dom", "responsive"],
  "Git & Version Control": ["git", "github", "version control", "branch", "commit", "pull request", "ci/cd"],
  "Technical Documentation": ["documentation", "srs", "architecture", "readme", "uml", "er diagram", "specification", "design"]
};

const CAREER_ROLES = {
  python_ai: {
    label: "Python & AI Developer",
    skills: ["Python Programming", "AI & Machine Learning", "Data Structures & Algorithms", "REST APIs & Backend", "SQL & Databases", "Git & Version Control"]
  },
  data_analyst: {
    label: "Data Analyst",
    skills: ["Python Programming", "SQL & Databases", "AI & Machine Learning", "Technical Documentation", "Git & Version Control"]
  },
  fullstack: {
    label: "Full-Stack Developer",
    skills: ["REST APIs & Backend", "Web Frontend (HTML/CSS/JS)", "Python Programming", "SQL & Databases", "Git & Version Control", "Data Structures & Algorithms"]
  }
};

// Common phrases students use in evidence submissions, in addition to the
// technical keywords in APPROVED_SKILLS.
const SKILL_ALIASES = {
  "Python Programming": ["python project", "automation", "scripting", "backend development"],
  "SQL & Databases": ["data base", "data modelling", "data modeling", "table", "tables"],
  "Data Structures & Algorithms": ["leetcode", "problem solving", "dynamic programming"],
  "AI & Machine Learning": ["artificial intelligence", "deep learning", "neural network", "data science"],
  "REST APIs & Backend": ["restful", "web service", "server side", "server-side", "microservice"],
  "Web Frontend (HTML/CSS/JS)": ["web page", "website", "user interface", "landing page"],
  "Git & Version Control": ["repository", "repositories", "versioning"],
  "Technical Documentation": ["project report", "technical report", "case study"]
};

function inferSkillsFromEvidence(title, description) {
  const text = `${title || ""} ${description || ""}`.toLowerCase();
  return Object.entries(APPROVED_SKILLS).flatMap(([skillName, keywords]) => {
    const allTerms = [...keywords, ...(SKILL_ALIASES[skillName] || [])];
    const hits = [...new Set(allTerms.filter(term => text.includes(term)))];
    return hits.length ? [{ skillName, hits }] : [];
  });
}

function synchronizeEvidenceMappings() {
  let added = 0;
  state.evidence.forEach(ev => {
    inferSkillsFromEvidence(ev.title, ev.description).forEach(({ skillName, hits }) => {
      const exists = state.mappings.some(m => m.evidenceId === ev.id && m.skillName === skillName);
      if (exists) return;
      state.mappings.unshift({
        id: `MAP-${Date.now()}-${added++}`,
        skillName,
        evidenceId: ev.id,
        basis: `Matched (${hits.slice(0, 3).join(", ")}) in '${ev.title}'`,
        source: "Evidence Rule Engine",
        status: (hits.length >= 2 || ev.type === "Certification") ? "verified" : "suggested"
      });
      state.actions.forEach(action => {
        if (action.skillName === skillName && action.status !== "Completed") action.status = "Completed";
      });
    });
  });
  return added;
}

const state = {
  user: null,
  currentView: "dashboard",
  targetRole: "python_ai",
  useGeminiEngine: true,
  useLocalFastApi: false,
  sidebarCollapsed: false,
  selectedEvidenceId: "EV-102",
  selectedFocusSkill: "REST APIs & Backend",
  interviewEval: null,
  interviewQuestionIndex: Date.now(),
  activeArchTier: 2,
  skillLab: {
    selectedSkill: "Data Structures & Algorithms",
    activeTab: "learn",
    completedLessons: {},
    codeDrafts: {},
    codePassed: {},
    codeResults: {},
    flashcardIdx: {},
    flashcardFlipped: false,
    flashcardsKnown: {},
    quizAnswers: {},
    quizSubmitted: {},
    projectMilestones: {},
    completedChallenges: {},
    proofUrls: {},
    claimedSkills: {},
    aiQuizBonus: {}
  },
  evidence: [
    {
      id: "EV-101",
      type: "Assessment",
      title: "Python Programming & OOP Mid-Term Assessment",
      date: "2026-09-20",
      description: "Scored 89% in KIET University Python assessment covering functions, dictionaries, and object-oriented design."
    },
    {
      id: "EV-102",
      type: "Project",
      title: "Campus Attendance & Analytics FastAPI Backend",
      date: "2026-10-08",
      description: "Engineered a REST API service in Python using FastAPI, Pydantic validation, SQLite schema, and Git."
    }
  ],
  mappings: [
    { id: "MAP-1", skillName: "Python Programming", evidenceId: "EV-101", basis: "Scored 89% in Python OOP assessment.", source: "Python Rule Engine", status: "verified" },
    { id: "MAP-2", skillName: "REST APIs & Backend", evidenceId: "EV-102", basis: "Built FastAPI REST endpoints with Pydantic.", source: "Python Rule Engine", status: "verified" },
    { id: "MAP-3", skillName: "SQL & Databases", evidenceId: "EV-102", basis: "Integrated SQLite relational schema.", source: "Python Rule Engine", status: "verified" },
    { id: "MAP-4", skillName: "Git & Version Control", evidenceId: "EV-102", basis: "Documented Git workflow in FastAPI project.", source: "Python Rule Engine", status: "verified" }
  ],
  actions: [
    { id: "ACT-1", skillName: "Data Structures & Algorithms", title: "Implement & benchmark 5 core Data Structures in Python", priority: "High", status: "In Progress", reason: "Missing core role skill" },
    { id: "ACT-2", skillName: "AI & Machine Learning", title: "Build and evaluate a classification prototype with F1 metrics", priority: "Medium", status: "Pending", reason: "Missing core role skill" }
  ],
  history: [
    { id: "w1", label: "Week 1", score: 42 },
    { id: "w2", label: "Week 2", score: 56 },
    { id: "history", label: "Week 3", score: 68 }
  ],
  profile: {
    bio: "MCA student at KIET University building Python backends, AI skill intelligence tools, and full-stack web apps.",
    linkedin: "https://www.linkedin.com/in/pranjal-prakhar",
    github: "https://github.com/pranjal-prakhar",
    portfolio: "https://pranjalprakhar.dev",
    photo: ""
  },
  locationContext: {
    label: "All India (Pan-India + Remote)",
    lat: 22.5937,
    lon: 78.9629,
    mode: "default",
    radiusKm: 5000
  },
  liveGoogleJobs: [
    {
      title: "Python Backend Developer – FastAPI & PostgreSQL",
      company: "ACOM Asian Resources",
      city: "Remote / Pan-India",
      compensation: "3–6 Yrs • Backend API",
      summary: "Build scalable Python and FastAPI backend services, REST APIs, and database integrations.",
      skills: ["Python Programming", "REST APIs & Backend", "SQL & Databases"],
      sourceTitle: "Naukri (Dec 2026)",
      url: "https://www.naukri.com/fastapi-jobs"
    },
    {
      title: "Full Stack Developer (Python & FastAPI)",
      company: "Sigma Allied Services",
      city: "Pune, Maharashtra",
      compensation: "3–7 Yrs • Full Stack",
      summary: "Develop full-stack applications and REST endpoints using Python, FastAPI, HTML/CSS, and SQL.",
      skills: ["Python Programming", "REST APIs & Backend", "Web Frontend (HTML/CSS/JS)"],
      sourceTitle: "Naukri (Dec 2026)",
      url: "https://www.naukri.com/fastapi-jobs"
    },
    {
      title: "Python FastAPI Developer",
      company: "TEKsystems / Hiring Partners",
      city: "Chennai, Tamil Nadu",
      compensation: "Full Stack & API",
      summary: "Work on Python, FastAPI, SQL, and REST API engineering in Chennai.",
      skills: ["Python Programming", "REST APIs & Backend", "SQL & Databases"],
      sourceTitle: "Naukri (Dec 2026)",
      url: "https://www.naukri.com/fastapi-jobs"
    },
    {
      title: "Python Developer — FastAPI & AI/ML Integration",
      company: "Siddiquis Elite & Mindinventory",
      city: "Nagpur / Ahmedabad",
      compensation: "Backend & AI Services",
      summary: "Build RESTful APIs with FastAPI and support AI/ML model and microservice workflows.",
      skills: ["Python Programming", "AI & Machine Learning", "REST APIs & Backend"],
      sourceTitle: "Indeed India (Dec 2026)",
      url: "https://in.indeed.com/q-python-fastapi-backend-developer-jobs.html"
    },
    {
      title: "Software & Web Developer Internships / Openings",
      company: "Patna IT & Software Employers",
      city: "Patna, Bihar",
      compensation: "₹10,000 – ₹44,000 / mo",
      summary: "Active software, web, and internship opportunities across Patna, Bihar with Python, SQL, and Git.",
      skills: ["Python Programming", "SQL & Databases", "Web Frontend (HTML/CSS/JS)", "Git & Version Control"],
      sourceTitle: "MyInternships (Dec 2026)",
      url: "https://myinternships.in/it-software-jobs-in-patna"
    },
    {
      title: "Senior Full Stack Python Developer (FastAPI + React)",
      company: "Telcotech Solutions Hub",
      city: "Thiruvananthapuram / Kochi",
      compensation: "Full Stack Python",
      summary: "Design and ship Python FastAPI backend services and web frontends in Kerala.",
      skills: ["Python Programming", "REST APIs & Backend", "Web Frontend (HTML/CSS/JS)"],
      sourceTitle: "Naukri (Dec 2026)",
      url: "https://www.naukri.com/fastapi-jobs"
    }
  ],
  isFetchingGoogleJobs: false,
  lastGoogleSearchQuery: "",
  presetLocations: [
    { label: "All India (Pan-India + Remote)", lat: 22.5937, lon: 78.9629 },
    { label: "Patna, Bihar", lat: 25.5941, lon: 85.1376 },
    { label: "Darbhanga, Bihar", lat: 26.1542, lon: 85.8918 },
    { label: "Mumbai, Maharashtra", lat: 19.076, lon: 72.8777 },
    { label: "Pune, Maharashtra", lat: 18.5204, lon: 73.8567 },
    { label: "Chennai, Tamil Nadu", lat: 13.0827, lon: 80.2707 },
    { label: "Kolkata, West Bengal", lat: 22.5726, lon: 88.3639 },
    { label: "Ahmedabad, Gujarat", lat: 23.0225, lon: 72.5714 },
    { label: "Jaipur, Rajasthan", lat: 26.9124, lon: 75.7873 }
  ],
  nearbyOpportunities: [
    { id: "JOB-101", title: "Python & FastAPI Backend Intern / Junior Dev", company: "Patna Cloud & AI Systems", city: "Patna, Bihar", lat: 25.5941, lon: 85.1376, mode: "Hybrid / On-site", stipend: "₹18,000 – ₹32,000 / mo", skills: ["Python Programming", "REST APIs & Backend", "SQL & Databases", "Git & Version Control"], query: "Python FastAPI developer jobs Patna Bihar India" },
    { id: "JOB-102", title: "Full-Stack Web & API Developer", company: "Boring Road Tech Labs", city: "Patna, Bihar", lat: 25.609, lon: 85.123, mode: "On-site", stipend: "₹20,000 – ₹35,000 / mo", skills: ["REST APIs & Backend", "Web Frontend (HTML/CSS/JS)", "SQL & Databases", "Git & Version Control"], query: "Full stack developer jobs Patna Bihar India" },
    { id: "JOB-104", title: "Data & AI Analytics Associate", company: "Mithila & Kosi Data Collective", city: "Darbhanga / Remote", lat: 26.1542, lon: 85.8918, mode: "Hybrid / Remote", stipend: "₹16,000 – ₹28,000 / mo", skills: ["Python Programming", "AI & Machine Learning", "SQL & Databases"], query: "Python data analyst AI jobs Bihar India" },
    { id: "JOB-105", title: "Software Engineer — Algorithms & Backend", company: "Patna Fintech & SaaS Hub", city: "Kankarbagh, Patna, Bihar", lat: 25.596, lon: 85.158, mode: "On-site", stipend: "₹22,000 – ₹40,000 / mo", skills: ["Python Programming", "Data Structures & Algorithms", "REST APIs & Backend"], query: "Software engineer backend jobs Patna Bihar India" },
    { id: "JOB-106", title: "Junior AI & Full-Stack Engineer", company: "All-India Remote Engineering", city: "Remote (All India)", lat: 22.5937, lon: 78.9629, mode: "Remote", stipend: "₹25,000 – ₹45,000 / mo", skills: ["Python Programming", "AI & Machine Learning", "REST APIs & Backend", "Git & Version Control"], query: "Remote Python AI developer jobs India" }
  ],
  certificates: [
    {
      certId: "SP-CERT-2026-1042",
      recipient: "Pranjal Prakhar",
      roll: "2628MCA0136",
      roleTitle: "Python & AI Developer",
      score: 68,
      verifiedCount: 4,
      issuedAt: "2026-10-12"
    }
  ],
  apiLogs: [
    { method: "GET", path: "/api/health", status: 200, latency: "14ms", note: "FastAPI service online" },
    { method: "GET", path: "/api/evidence", status: 200, latency: "22ms", note: "Loaded 2 seeded evidence records" },
    { method: "POST", path: "/api/skills/analyse", status: 200, latency: "31ms", note: "Mapped 4 verified skills" },
    { method: "GET", path: "/api/readiness", status: 200, latency: "18ms", note: "Computed formative score: 68%" }
  ]
};

// Workspace records are scoped to the signed-in account. Authentication in this
// demo is browser-based, so this keeps one local account from seeing another
// account's evidence while a server-side database is not configured.
const USER_WORKSPACE_STORAGE_PREFIX = "sp_user_workspace_v1:";
const DEMO_USER_EMAIL = "pranjal.2628mca0136@kiet.edu";
const USER_WORKSPACE_FIELDS = [
  "targetRole", "selectedEvidenceId", "selectedFocusSkill", "skillLab",
  "evidence", "mappings", "actions", "history", "profile", "certificates"
];

function cloneWorkspace(value) {
  return JSON.parse(JSON.stringify(value));
}

const DEMO_WORKSPACE = Object.fromEntries(
  USER_WORKSPACE_FIELDS.map(key => [key, cloneWorkspace(state[key])])
);

function workspaceStorageKey(user) {
  return `${USER_WORKSPACE_STORAGE_PREFIX}${encodeURIComponent(String(user?.email || "").toLowerCase())}`;
}

function createDefaultWorkspace(user) {
  // Keep the seeded records for the advertised one-click demo only. New
  // accounts start with their own empty evidence and skill records.
  if (String(user?.email || "").toLowerCase() === DEMO_USER_EMAIL) return cloneWorkspace(DEMO_WORKSPACE);

  const workspace = cloneWorkspace(DEMO_WORKSPACE);
  workspace.evidence = [];
  workspace.mappings = [];
  workspace.history = [];
  workspace.certificates = [];
  workspace.selectedEvidenceId = "";
  workspace.profile = {
    bio: "Add a short bio to your StudentPulse profile.",
    linkedin: "",
    github: "",
    portfolio: ""
  };
  return workspace;
}

function saveUserWorkspace() {
  if (!state.user?.email) return;
  try {
    const workspace = Object.fromEntries(
      USER_WORKSPACE_FIELDS.map(key => [key, state[key]])
    );
    localStorage.setItem(workspaceStorageKey(state.user), JSON.stringify(workspace));
  } catch (_e) {}
}

function loadUserWorkspace(user) {
  let workspace = null;
  try {
    const raw = localStorage.getItem(workspaceStorageKey(user));
    workspace = raw ? JSON.parse(raw) : null;
  } catch (_e) {}
  if (!workspace || typeof workspace !== "object") workspace = createDefaultWorkspace(user);

  USER_WORKSPACE_FIELDS.forEach(key => {
    if (workspace[key] !== undefined) state[key] = cloneWorkspace(workspace[key]);
  });
  synchronizeActionRoadmap();
  saveUserWorkspace();
}

function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeProofUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.href;
  } catch (_e) {}
  return "";
}

function toggleTheme() {
  const root = document.documentElement;
  const isDark = root.classList.toggle("dark");
  try { localStorage.setItem("sp_theme", isDark ? "dark" : "light"); } catch (_e) {}
}

function logApi(method, path, status, note) {
  state.apiLogs.unshift({
    method,
    path,
    status,
    latency: `${12 + Math.floor(Math.random() * 28)}ms`,
    note
  });
  if (state.apiLogs.length > 20) state.apiLogs.pop();
  const countEl = document.getElementById("apiLogCount");
  if (countEl) countEl.textContent = String(state.apiLogs.length);
  renderApiLogs();
}

let __toastTimer = null;
function showToast(msg) {
  const box = document.getElementById("toastBox");
  if (!box) return;
  box.textContent = msg;
  box.classList.remove("hidden");
  if (__toastTimer) clearTimeout(__toastTimer);
  __toastTimer = setTimeout(() => {
    box.classList.add("hidden");
  }, 3200);
}

const AUTH_USERS_KEY = "sp_registered_users";
const AUTH_SESSION_KEY = "sp_active_session";

function loadRegisteredUsers() {
  try {
    const raw = localStorage.getItem(AUTH_USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch (_e) {}
  const defaults = [
    {
      name: "Pranjal Prakhar",
      email: "pranjal.2628mca0136@kiet.edu",
      passwordHash: btoa("ChaturAI@2026"),
      roll: "2628MCA0136"
    }
  ];
  try { localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(defaults)); } catch (_e) {}
  return defaults;
}

function saveRegisteredUsers(users) {
  try { localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users)); } catch (_e) {}
}

function showAuthError(msg) {
  const box = document.getElementById("authErrorBox");
  if (!box) return;
  if (!msg) {
    box.classList.add("hidden");
    box.textContent = "";
  } else {
    box.textContent = msg;
    box.classList.remove("hidden");
  }
}

let authMode = "login";
function setAuthMode(mode) {
  authMode = mode;
  showAuthError("");
  const loginTab = document.getElementById("authTabLogin");
  const regTab = document.getElementById("authTabRegister");
  const nameWrap = document.getElementById("authNameWrap");
  const submitBtn = document.getElementById("authSubmitBtn");

  if (mode === "login") {
    loginTab.className = "py-2 text-xs font-semibold rounded-lg bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm transition";
    regTab.className = "py-2 text-xs font-semibold rounded-lg text-slate-500 dark:text-slate-400 transition";
    nameWrap.classList.add("hidden");
    submitBtn.textContent = "Sign In to Workspace";
  } else {
    regTab.className = "py-2 text-xs font-semibold rounded-lg bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm transition";
    loginTab.className = "py-2 text-xs font-semibold rounded-lg text-slate-500 dark:text-slate-400 transition";
    nameWrap.classList.remove("hidden");
    submitBtn.textContent = "Create Student Account";
  }
}

function handleAuthSubmit(e) {
  e.preventDefault();
  showAuthError("");
  const email = document.getElementById("authEmail").value.trim().toLowerCase();
  const password = document.getElementById("authPassword").value;
  const customName = document.getElementById("authName").value.trim();

  if (!email || !password) {
    showAuthError("Please enter both your email and password.");
    return;
  }
  if (password.length < 6) {
    showAuthError("Password must be at least 6 characters long.");
    return;
  }

  const users = loadRegisteredUsers();
  const pwHash = btoa(password);

  if (authMode === "register") {
    if (!customName) {
      showAuthError("Please enter your full name to create an account.");
      return;
    }
    if (users.find(u => u.email === email)) {
      showAuthError("An account with this email already exists. Please sign in.");
      return;
    }
    const newUser = {
      name: customName,
      email,
      passwordHash: pwHash,
      roll: `2628MCA${Math.floor(1000 + Math.random() * 8999)}`
    };
    users.push(newUser);
    saveRegisteredUsers(users);
    const sessionUser = { name: newUser.name, email: newUser.email, roll: newUser.roll };
    try { localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(sessionUser)); } catch (_e) {}
    logApi("POST", "/api/auth/register", 201, `Created account for ${email}`);
    launchWorkspace(sessionUser);
    showToast(`Account created! Welcome, ${newUser.name}.`);
  } else {
    const matched = users.find(u => u.email === email);
    if (!matched) {
      showAuthError("No account found with that email. Switch to Create Account to register.");
      return;
    }
    if (matched.passwordHash !== pwHash) {
      showAuthError("Incorrect password. Please try again.");
      return;
    }
    const sessionUser = { name: matched.name, email: matched.email, roll: matched.roll };
    try { localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(sessionUser)); } catch (_e) {}
    logApi("POST", "/api/auth/login", 200, `Authenticated ${email}`);
    launchWorkspace(sessionUser);
    showToast(`Welcome back, ${matched.name}!`);
  }
}

function enterQuickDemo() {
  showAuthError("");
  const demoUser = { name: "Pranjal Prakhar", email: "pranjal.2628mca0136@kiet.edu", roll: "2628MCA0136" };
  try { localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(demoUser)); } catch (_e) {}
  launchWorkspace(demoUser);
  showToast("Signed in with synthetic KIET University MCA profile.");
}

function launchWorkspace(userObj) {
  state.user = userObj;
  loadUserWorkspace(userObj);
  document.getElementById("authGateway").classList.add("hidden");
  document.getElementById("userDisplayName").textContent = userObj.name;
  const rollEl = document.getElementById("userDisplayRoll");
  if (rollEl) rollEl.textContent = userObj.roll || "2628MCA0136";
  syncUserAvatar();
  document.getElementById("appWorkspace").classList.remove("hidden");
  document.getElementById("mobileBottomNav").classList.remove("hidden");
  document.getElementById("chatbotContainer").classList.remove("hidden");
  updateBadges();
  renderApiLogs();
  switchView("dashboard");
}

function syncUserAvatar() {
  const avatar = document.getElementById("userAvatarInitials");
  if (!avatar) return;
  const photo = String(state.profile?.photo || "");
  if (/^data:image\/(png|jpe?g|webp);base64,/i.test(photo)) {
    avatar.classList.add("overflow-hidden");
    avatar.innerHTML = `<img src="${escapeHtml(photo)}" alt="Profile photo" class="w-full h-full object-cover" />`;
    return;
  }
  const initials = (state.user?.name || "PP").split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();
  avatar.classList.remove("overflow-hidden");
  avatar.textContent = initials || "PP";
}

function logoutUser() {
  state.user = null;
  try { localStorage.removeItem(AUTH_SESSION_KEY); } catch (_e) {}
  document.getElementById("appWorkspace").classList.add("hidden");
  document.getElementById("mobileBottomNav").classList.add("hidden");
  document.getElementById("chatbotContainer").classList.add("hidden");
  document.getElementById("authGateway").classList.remove("hidden");
  showToast("Signed out of StudentPulse AI.");
}

function toggleSidebar() {
  state.sidebarCollapsed = !state.sidebarCollapsed;
  const sb = document.getElementById("desktopSidebar");
  const labels = document.querySelectorAll(".sidebar-label");
  if (state.sidebarCollapsed) {
    sb.classList.remove("w-64");
    sb.classList.add("w-20");
    labels.forEach(el => el.classList.add("hidden"));
  } else {
    sb.classList.remove("w-20");
    sb.classList.add("w-64");
    labels.forEach(el => el.classList.remove("hidden"));
  }
}

function toggleEngineMode() {
  state.useGeminiEngine = !state.useGeminiEngine;
  const btn = document.getElementById("engineModeBtn");
  const lbl = document.getElementById("engineModeLabel");
  if (state.useGeminiEngine) {
    btn.className = "hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 transition";
    lbl.textContent = "Gemini 3 + Rule Guard";
    showToast("Hybrid Gemini 3 AI Engine active.");
  } else {
    btn.className = "hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 transition";
    lbl.textContent = "Python Rule Fallback";
    showToast("Switched to deterministic Python Rule Fallback mode.");
  }
}

function toggleApiDrawer() {
  document.getElementById("apiDrawer").classList.toggle("hidden");
}

function toggleLocalBackend() {
  state.useLocalFastApi = !state.useLocalFastApi;
  document.getElementById("backendTargetText").textContent = state.useLocalFastApi ? "http://127.0.0.1:8000 (Local)" : "Built-In FastAPI Emulator";
  showToast(state.useLocalFastApi ? "Switched target to local FastAPI server (127.0.0.1:8000)." : "Using built-in FastAPI emulator.");
}

function renderApiLogs() {
  const container = document.getElementById("apiLogsList");
  if (!container) return;
  container.innerHTML = state.apiLogs.map(log => `
    <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800">
      <div class="flex items-center justify-between mb-1">
        <span class="font-bold ${log.method === 'POST' ? 'text-emerald-500' : log.method === 'PATCH' ? 'text-amber-500' : 'text-indigo-500'}">${log.method} ${escapeHtml(log.path)}</span>
        <span class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500">${log.status} • ${log.latency}</span>
      </div>
      <p class="text-slate-500 dark:text-slate-400">${escapeHtml(log.note)}</p>
    </div>
  `).join("");
}

function computeMetrics() {
  const roleObj = CAREER_ROLES[state.targetRole];
  const required = roleObj.skills;
  const activeMappings = state.mappings.filter(m => m.status !== "rejected");
  const verifiedSet = new Set(activeMappings.filter(m => m.status === "verified").map(m => m.skillName));
  const activeSet = new Set(activeMappings.map(m => m.skillName));

  const distinctTypes = new Set(state.evidence.map(e => e.type)).size;
  const evScore = Math.min(100, Math.round((state.evidence.length / 5) * 70 + (distinctTypes / 3) * 30));

  let skillPts = 0;
  required.forEach(s => {
    if (verifiedSet.has(s)) skillPts += 1;
    else if (activeSet.has(s)) skillPts += 0.6;
  });
  const skillScore = required.length ? Math.round((skillPts / required.length) * 100) : 0;

  let actPts = 0;
  state.actions.forEach(a => {
    if (a.status === "Completed") actPts += 1;
    else if (a.status === "In Progress") actPts += 0.5;
  });
  const actScore = state.actions.length ? Math.round((actPts / state.actions.length) * 100) : 0;

  const total = Math.round(evScore * 0.35 + skillScore * 0.35 + actScore * 0.20 + 70 * 0.10);
  const gaps = required.filter(s => !activeSet.has(s));

  return { total, evScore, skillScore, actScore, required, verifiedSet, activeSet, gaps };
}

const ACTION_GUIDANCE = {
  "Python Programming": "build and test a Python feature",
  "SQL & Databases": "design a schema and write CRUD queries",
  "Data Structures & Algorithms": "solve and explain core DSA problems",
  "AI & Machine Learning": "build and evaluate a small ML prototype",
  "REST APIs & Backend": "create and document REST API endpoints",
  "Web Frontend (HTML/CSS/JS)": "build a responsive interface",
  "Git & Version Control": "publish a documented Git workflow",
  "Technical Documentation": "write project architecture documentation"
};

function synchronizeActionRoadmap() {
  const role = CAREER_ROLES[state.targetRole];
  if (!role) return false;
  const previous = new Map(state.actions.map(action => [action.id, action]));
  // Discard legacy seeded plans and regenerate automatic plans from evidence.
  const manualActions = state.actions.filter(action =>
    !action.generated && !["ACT-1", "ACT-2"].includes(action.id)
  );
  const generatedActions = role.skills.flatMap(skillName => {
    const related = state.mappings.filter(mapping =>
      mapping.skillName === skillName && mapping.status !== "rejected"
    );
    if (related.some(mapping => mapping.status === "verified")) return [];

    const actionId = `AUTO-${skillName.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toUpperCase()}`;
    const existing = previous.get(actionId);
    const suggested = related[0];
    const evidence = suggested && state.evidence.find(item => item.id === suggested.evidenceId);
    return [{
      id: actionId,
      skillName,
      generated: true,
      title: evidence
        ? `Verify ${skillName} in “${evidence.title}”`
        : `Add evidence: ${ACTION_GUIDANCE[skillName] || `develop ${skillName}`}`,
      priority: evidence ? "Medium" : "High",
      status: existing?.status || (evidence ? "In Progress" : "Pending"),
      reason: evidence
        ? `Suggested from your evidence ${evidence.id}; add proof or verify the skill mapping.`
        : `No evidence currently demonstrates this required role skill.`
    }];
  });
  const nextActions = [...generatedActions, ...manualActions];
  const changed = JSON.stringify(state.actions) !== JSON.stringify(nextActions);
  state.actions = nextActions;
  return changed;
}

function updateBadges() {
  const m = computeMetrics();
  const badgeEv = document.getElementById("badgeEvidence");
  const badgeSk = document.getElementById("badgeSkills");
  const badgeAct = document.getElementById("badgeActions");
  const badgeRd = document.getElementById("badgeReadiness");
  const badgeCert = document.getElementById("badgeCerts");
  if (badgeEv) badgeEv.textContent = state.evidence.length;
  if (badgeSk) badgeSk.textContent = state.mappings.filter(x => x.status !== "rejected").length;
  if (badgeAct) badgeAct.textContent = state.actions.filter(a => a.status !== "Completed").length;
  if (badgeRd) badgeRd.textContent = `${m.total}%`;
  if (badgeCert) badgeCert.textContent = state.certificates.length;
}

function changeTargetRole(roleKey) {
  state.targetRole = roleKey;
  synchronizeActionRoadmap();
  const m = computeMetrics();
  state.history.push({ label: "Now", score: m.total });
  if (state.history.length > 6) state.history.shift();
  saveUserWorkspace();
  logApi("GET", `/api/readiness?role=${roleKey}`, 200, `Recalculated readiness: ${m.total}%`);
  updateBadges();
  renderCurrentView();
}

function switchView(viewKey) {
  state.currentView = viewKey;
  const titles = {
    dashboard: "Command Center",
    evidence: "1. Evidence Hub",
    skills: "2. AI Skill Matrix",
    actions: "3. Action Roadmap",
    interview: "4. Interview Studio",
    skill_lab: "Skill Mastery Lab",
    readiness: "5. Readiness Pulse",
    opportunities: "Nearby Job Opportunities",
    profile: "Student Profile & Certificates",
    architecture: "Team & System Architecture"
  };
  document.getElementById("headerViewTitle").textContent = titles[viewKey] || "StudentPulse AI";

  document.querySelectorAll(".nav-btn").forEach(btn => {
    const active = btn.getAttribute("data-view") === viewKey;
    btn.className = active
      ? "nav-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white shadow-md shadow-indigo-500/20 transition"
      : "nav-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition";
  });

  document.querySelectorAll(".mob-btn").forEach(btn => {
    const active = btn.getAttribute("data-view") === viewKey;
    btn.className = active
      ? "mob-btn flex flex-col items-center py-1 rounded-lg text-[10px] font-bold text-indigo-500"
      : "mob-btn flex flex-col items-center py-1 rounded-lg text-[10px] font-medium text-slate-500 dark:text-slate-400";
  });

  renderCurrentView();
}

function renderCurrentView() {
  const vp = document.getElementById("workspaceViewport");
  vp.innerHTML = "";
  const wrapper = document.createElement("div");
  wrapper.className = "view-enter space-y-6";

  switch (state.currentView) {
    case "dashboard": wrapper.innerHTML = renderDashboardView(); break;
    case "evidence": wrapper.innerHTML = renderEvidenceView(); break;
    case "skills": wrapper.innerHTML = renderSkillsView(); break;
    case "actions": wrapper.innerHTML = renderActionsView(); break;
    case "interview": wrapper.innerHTML = renderInterviewView(); break;
    case "skill_lab": wrapper.innerHTML = renderSkillLabView(); break;
    case "readiness": wrapper.innerHTML = renderReadinessView(); break;
    case "opportunities": wrapper.innerHTML = renderOpportunitiesView(); break;
    case "profile": wrapper.innerHTML = renderProfileView(); break;
    case "architecture": wrapper.innerHTML = renderArchitectureView(); break;
  }
  vp.appendChild(wrapper);
}

function renderDashboardView() {
  const m = computeMetrics();
  const roleTitle = CAREER_ROLES[state.targetRole]?.label || "Python & AI Developer";
  return `
    <div class="space-y-6">
      <div class="p-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/15">Command Center</span>
          <h2 class="font-display text-2xl font-bold mt-2">Welcome back, ${escapeHtml(state.user?.name || "Pranjal Prakhar")}</h2>
          <p class="text-xs text-indigo-100 mt-1">Target Track: <strong>${escapeHtml(roleTitle)}</strong> • Formative Readiness Guide</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button onclick="switchView('evidence')" class="px-3.5 py-2 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-xs font-bold transition">+ Log Evidence</button>
          <button onclick="switchView('skill_lab')" class="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition">Skill Mastery Lab</button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="p-5 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800">
          <p class="text-xs text-slate-500">Formative Readiness</p>
          <p class="font-display text-2xl font-extrabold text-indigo-500 mt-1">${m.total}%</p>
        </div>
        <div class="p-5 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800">
          <p class="text-xs text-slate-500">Evidence Artifacts</p>
          <p class="font-display text-2xl font-extrabold mt-1">${state.evidence.length}</p>
        </div>
        <div class="p-5 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800">
          <p class="text-xs text-slate-500">Verified Skills</p>
          <p class="font-display text-2xl font-extrabold text-emerald-500 mt-1">${m.verifiedSet.size}</p>
        </div>
        <div class="p-5 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800">
          <p class="text-xs text-slate-500">Role Skill Gaps</p>
          <p class="font-display text-2xl font-extrabold text-amber-500 mt-1">${m.gaps.length}</p>
        </div>
      </div>
    </div>
  `;
}

function renderEvidenceView() {
  const todayStr = new Date().toISOString().slice(0, 10);
  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form onsubmit="handleAddEvidence(event)" class="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-4 h-fit">
        <div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-500">Stage 01</span>
          <h3 class="font-display font-bold text-base mt-1">Log New Evidence Artifact</h3>
          <p class="text-xs text-slate-500">Extract skills under the 8-skill taxonomy and close matching action items</p>
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1">Evidence Type</label>
          <select id="evTypeInput" class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <option value="Project">Project</option>
            <option value="Assessment">Assessment</option>
            <option value="Certification">Certification</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1">Relevant Career Role</label>
          <select id="evRoleInput" class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <option value="all">All Career Roles</option>
            ${Object.entries(CAREER_ROLES).map(([roleKey, role]) => `<option value="${escapeHtml(roleKey)}" ${state.targetRole === roleKey ? "selected" : ""}>${escapeHtml(role.label)}</option>`).join("")}
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1">Title</label>
          <input id="evTitleInput" type="text" required minlength="4" placeholder="e.g., Data Structures & Graph Visualizer in Python" class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1">Completion Date</label>
          <input id="evDateInput" type="date" required value="${todayStr}" class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1">Description &amp; Technical Details</label>
          <textarea id="evDescInput" rows="4" required minlength="15" placeholder="Describe tools, algorithms, SQL queries, APIs, or outcomes..." class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"></textarea>
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1">Proof Link <span class="font-normal text-slate-400">(optional GitHub / Colab / Certificate URL)</span></label>
          <input id="evProofUrlInput" type="url" placeholder="https://github.com/username/project" class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20">
          Save &amp; Extract Skills
        </button>
      </form>

      <div class="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="font-display font-bold text-base">Logged Evidence (${state.evidence.length})</h3>
            <p class="text-xs text-slate-500">Select an item to use as context in Interview Studio</p>
          </div>
        </div>
        <div class="space-y-3">
          ${state.evidence.map(ev => {
            const mappedCount = state.mappings.filter(m => m.evidenceId === ev.id && m.status !== "rejected").length;
            const isSelected = state.selectedEvidenceId === ev.id;
            return `
              <div onclick="state.selectedEvidenceId = '${escapeHtml(ev.id)}'; renderCurrentView();" class="p-4 rounded-xl border cursor-pointer transition ${isSelected ? 'bg-indigo-500/10 border-indigo-500' : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800'}">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-mono text-[11px] font-bold text-indigo-500">${escapeHtml(ev.id)} • ${escapeHtml(ev.type)}</span>
                  <span class="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-500">${mappedCount} skill(s) mapped</span>
                </div>
                <h4 class="font-bold text-sm mt-1">${escapeHtml(ev.title)}</h4>
                ${ev.role ? `<p class="text-[10px] font-semibold text-violet-500 mt-1">Role: ${escapeHtml(ev.role === "all" ? "All Career Roles" : (CAREER_ROLES[ev.role]?.label || ev.role))}</p>` : ""}
                <p class="text-xs text-slate-600 dark:text-slate-300 mt-1">${escapeHtml(ev.description)}</p>
                <div class="flex flex-wrap items-center justify-between gap-2 mt-2">
                  <p class="text-[11px] text-slate-400">Date: ${escapeHtml(ev.date)}</p>
                  ${sanitizeProofUrl(ev.proofUrl) ? `<a href="${escapeHtml(sanitizeProofUrl(ev.proofUrl))}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20">View Proof ↗</a>` : ""}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    </div>
  `;
}

function handleAddEvidence(e) {
  e.preventDefault();
  const type = document.getElementById("evTypeInput").value;
  const role = document.getElementById("evRoleInput")?.value || "all";
  const title = document.getElementById("evTitleInput").value.trim();
  const date = document.getElementById("evDateInput").value;
  const description = document.getElementById("evDescInput").value.trim();
  const rawProof = document.getElementById("evProofUrlInput")?.value.trim() || "";
  const proofUrl = sanitizeProofUrl(rawProof);
  if (rawProof && !proofUrl) {
    showToast("Proof URL must start with https:// or http://");
    return;
  }
  if (!title || !description) return;

  const evId = `EV-${101 + state.evidence.length}`;
  state.evidence.unshift({ id: evId, type, role, title, date, description, proofUrl });
  const addedMappings = synchronizeEvidenceMappings();
  synchronizeActionRoadmap();

  state.selectedEvidenceId = evId;
  const m = computeMetrics();
  state.history.push({ label: `Ev ${state.evidence.length}`, score: m.total });
  if (state.history.length > 6) state.history.shift();
  saveUserWorkspace();

  logApi("POST", "/api/evidence", 201, `Saved ${evId} and extracted ${addedMappings} skill(s)`);
  updateBadges();
  renderCurrentView();
  showToast(`Saved ${evId} and mapped ${addedMappings} skill(s).`);
}

function renderSkillsView() {
  // Reconcile records created before this version so the matrix always reflects
  // the evidence currently stored for the signed-in user.
  if (synchronizeEvidenceMappings() > 0) saveUserWorkspace();
  const m = computeMetrics();
  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div class="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-500">Stage 02</span>
          <h3 class="font-display font-bold text-base mt-1">AI Skill Matrix &amp; Human Verification</h3>
          <p class="text-xs text-slate-500">Verify or reject extracted skills mapped to your evidence artifacts</p>
        </div>
        <div class="space-y-3">
          ${state.mappings.map(mp => `
            <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="font-bold text-sm">${escapeHtml(mp.skillName)}</span>
                  <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold ${mp.status === 'verified' ? 'bg-emerald-500/15 text-emerald-500' : mp.status === 'rejected' ? 'bg-rose-500/15 text-rose-500' : 'bg-amber-500/15 text-amber-500'}">${escapeHtml(mp.status)}</span>
                </div>
                <p class="text-xs text-slate-500 mt-1">${escapeHtml(mp.basis)}</p>
                <p class="text-[10px] font-mono text-slate-400 mt-1">Evidence: ${escapeHtml(mp.evidenceId)} • ${escapeHtml(mp.source)}</p>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button onclick="updateSkillStatus('${escapeHtml(mp.id)}', 'verified')" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold">Verify</button>
                <button onclick="updateSkillStatus('${escapeHtml(mp.id)}', 'rejected')" class="px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 text-[11px] font-semibold">Reject</button>
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-4 h-fit">
        <div>
          <h3 class="font-display font-bold text-base">Role Gap Analysis (${escapeHtml(CAREER_ROLES[state.targetRole]?.label || "Python & AI Developer")})</h3>
          <p class="text-xs text-slate-500">Skills needed for your selected target role</p>
        </div>
        <div class="space-y-2">
          ${m.required.map(sk => {
            const isVerified = m.verifiedSet.has(sk);
            const isActive = m.activeSet.has(sk);
            return `
              <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs">
                <span class="font-semibold">${escapeHtml(sk)}</span>
                <span class="px-2 py-0.5 rounded font-bold text-[10px] ${isVerified ? 'bg-emerald-500/15 text-emerald-500' : isActive ? 'bg-indigo-500/15 text-indigo-500' : 'bg-amber-500/15 text-amber-500'}">
                  ${isVerified ? "Verified" : isActive ? "Mapped" : "Missing Gap"}
                </span>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    </div>
  `;
}

function updateSkillStatus(mapId, newStatus) {
  const target = state.mappings.find(m => m.id === mapId);
  if (!target) return;
  target.status = newStatus;
  saveUserWorkspace();
  logApi("PATCH", `/api/skills/${mapId}`, 200, `Marked ${target.skillName} as ${newStatus}`);
  updateBadges();
  renderCurrentView();
  showToast(`${target.skillName} marked as ${newStatus}.`);
}

function renderActionsView() {
  if (synchronizeActionRoadmap()) saveUserWorkspace();
  return `
    <div class="p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-4">
      <div>
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-500">Stage 03</span>
        <h3 class="font-display font-bold text-base mt-1">Action Roadmap &amp; Gap Closures</h3>
        <p class="text-xs text-slate-500">Track milestones to close missing role competencies</p>
      </div>
      <div class="space-y-3">
        ${state.actions.map(act => `
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="font-bold text-sm">${escapeHtml(act.title)}</span>
                <span class="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/15 text-indigo-500">${escapeHtml(act.priority)}</span>
              </div>
              <p class="text-xs text-slate-500 mt-1">Skill: <strong>${escapeHtml(act.skillName)}</strong> • ${escapeHtml(act.reason)}</p>
            </div>
            <select onchange="updateActionStatus('${escapeHtml(act.id)}', this.value)" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <option value="Pending" ${act.status === "Pending" ? "selected" : ""}>Pending</option>
              <option value="In Progress" ${act.status === "In Progress" ? "selected" : ""}>In Progress</option>
              <option value="Completed" ${act.status === "Completed" ? "selected" : ""}>Completed</option>
            </select>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function updateActionStatus(actionId, newStatus) {
  const act = state.actions.find(a => a.id === actionId);
  if (!act) return;
  act.status = newStatus;
  saveUserWorkspace();
  logApi("PATCH", `/api/action-plans/${actionId}`, 200, `Updated ${act.id} to ${newStatus}`);
  updateBadges();
  renderCurrentView();
  showToast(`Action status updated to ${newStatus}.`);
}

function getInterviewQuestion(roleLabel, focusSkill, evidence, questionIndex = 0) {
  const artifact = evidence?.title || "your strongest project evidence";
  const evidenceReference = evidence?.id ? ` Use evidence ${evidence.id} when answering.` : "";
  const templates = [
    `For a ${roleLabel} role, explain how you applied ${focusSkill} in “${artifact}”. Describe your implementation, validation, one trade-off or edge case, and the measurable result.`,
    `Imagine you are reviewing “${artifact}” for a ${roleLabel} interview. What problem did ${focusSkill} solve, why did you choose your approach, and how did you test it?`,
    `A ${roleLabel} interviewer asks: “Walk me through the most difficult ${focusSkill} decision in ‘${artifact}’.” Explain the alternatives, your decision, and the outcome.`,
    `Using “${artifact}”, show how your ${focusSkill} work meets the needs of a ${roleLabel} role. Include architecture or workflow, failure handling, and evidence of impact.`
  ];
  return `${templates[Math.abs(questionIndex) % templates.length]}${evidenceReference}`;
}

function answerIncludesAny(answer, terms) {
  return terms.some(term => answer.includes(String(term).toLowerCase()));
}

function scoreInterviewAnswer(answer, roleSkills, focusSkill, evidence) {
  const lower = answer.toLowerCase();
  const focusTerms = [focusSkill.toLowerCase(), ...(APPROVED_SKILLS[focusSkill] || []), ...(SKILL_ALIASES[focusSkill] || [])];
  const evidenceTerms = `${evidence?.title || ""} ${evidence?.description || ""}`
    .toLowerCase().match(/[a-z][a-z0-9+#.-]{3,}/g) || [];
  const uniqueEvidenceTerms = [...new Set(evidenceTerms)].filter(term =>
    !["with", "from", "that", "this", "using", "project", "assessment", "student"].includes(term)
  );
  const checks = [
    { label: "role and focus-skill relevance", max: 25, ok: answerIncludesAny(lower, focusTerms) || roleSkills.some(skill => answerIncludesAny(lower, APPROVED_SKILLS[skill] || [])) },
    { label: "evidence-specific context", max: 20, ok: answerIncludesAny(lower, uniqueEvidenceTerms) },
    { label: "implementation detail", max: 20, ok: answerIncludesAny(lower, ["implemented", "built", "designed", "created", "architecture", "endpoint", "schema", "algorithm", "component"]) },
    { label: "validation or testing", max: 15, ok: answerIncludesAny(lower, ["test", "validated", "verified", "debug", "error", "exception", "coverage"]) },
    { label: "trade-off or edge case", max: 10, ok: answerIncludesAny(lower, ["trade-off", "tradeoff", "edge case", "challenge", "however", "limitation", "fallback"]) },
    { label: "measurable outcome", max: 10, ok: /\d+\s*(%|ms|sec|second|user|record|request|test|score)/i.test(answer) || answerIncludesAny(lower, ["improved", "reduced", "increased", "result"]) }
  ];
  const lengthScore = answer.length >= 100 ? 0 : answer.length >= 55 ? -8 : -18;
  const score = Math.max(0, Math.min(100, checks.reduce((sum, check) => sum + (check.ok ? check.max : 0), 0) + lengthScore));
  return { score, checks, missing: checks.filter(check => !check.ok).map(check => check.label) };
}

function renderInterviewView() {
  const selectedEv = state.evidence.find(e => e.id === state.selectedEvidenceId) || state.evidence[0];
  const role = CAREER_ROLES[state.targetRole] || CAREER_ROLES.python_ai;
  const focusSkill = role.skills.includes(state.selectedFocusSkill)
    ? state.selectedFocusSkill
    : role.skills.find(skill => state.mappings.some(mapping => mapping.skillName === skill && mapping.status !== "rejected")) || role.skills[0];
  const promptQuestion = getInterviewQuestion(role.label, focusSkill, selectedEv, state.interviewQuestionIndex);
  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div class="lg:col-span-6 p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-violet-500/15 text-violet-500">Stage 04</span>
          <h3 class="font-display font-bold text-base mt-1">Evidence-Grounded Interview Studio</h3>
          <p class="text-xs text-slate-500">Role: ${escapeHtml(role.label)} • Questions use your logged evidence</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold mb-1">Evidence Artifact</label>
            <select onchange="state.selectedEvidenceId = this.value; renderCurrentView();" class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              ${state.evidence.map(ev => `<option value="${escapeHtml(ev.id)}" ${selectedEv?.id === ev.id ? "selected" : ""}>${escapeHtml(ev.id)}: ${escapeHtml(ev.title)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Focus Skill</label>
            <select onchange="state.selectedFocusSkill = this.value; renderCurrentView();" class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              ${Object.keys(APPROVED_SKILLS).map(sk => `<option value="${escapeHtml(sk)}" ${focusSkill === sk ? "selected" : ""}>${escapeHtml(sk)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-xs space-y-1">
          <p class="font-bold text-indigo-500">Prompt Question</p>
          <p class="text-slate-700 dark:text-slate-200 leading-relaxed">
            ${escapeHtml(promptQuestion)}
          </p>
        </div>
        <form onsubmit="evaluateInterviewAnswer(event)" class="space-y-3">
          <textarea id="interviewAnswerInput" rows="4" required placeholder="Explain your approach, architecture, validation/testing, and measurable impact..." class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"></textarea>
          <button type="submit" class="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold">Evaluate Response</button>
        </form>
      </div>

      <div class="lg:col-span-6 p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-3 h-fit">
        <h4 class="font-display font-bold text-sm">Formative Feedback</h4>
        ${state.interviewEval ? `
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <p class="font-display text-xl font-extrabold text-emerald-500">${state.interviewEval.score}/100</p>
            <p class="text-slate-600 dark:text-slate-300 leading-relaxed">${escapeHtml(state.interviewEval.feedback)}</p>
            ${state.interviewEval.missing?.length ? `<p class="text-amber-600 dark:text-amber-400">Improve: ${escapeHtml(state.interviewEval.missing.join(", "))}.</p>` : `<p class="text-emerald-600 dark:text-emerald-400">Your response covered every rubric area.</p>`}
          </div>
        ` : `<p class="text-xs text-slate-500">Submit a response on the left to receive structured feedback on technical depth and evidence clarity.</p>`}
      </div>
    </div>
  `;
}

function evaluateInterviewAnswer(e) {
  e.preventDefault();
  const ans = (document.getElementById("interviewAnswerInput")?.value || "").trim();
  const evidence = state.evidence.find(item => item.id === state.selectedEvidenceId) || state.evidence[0];
  const role = CAREER_ROLES[state.targetRole] || CAREER_ROLES.python_ai;
  const focusSkill = role.skills.includes(state.selectedFocusSkill) ? state.selectedFocusSkill : role.skills[0];
  const result = scoreInterviewAnswer(ans, role.skills, focusSkill, evidence);
  state.interviewEval = {
    score: result.score,
    missing: result.missing,
    feedback: result.missing.length
      ? `Rubric score for the ${role.label} question. Your answer has relevant detail, but it needs: ${result.missing.join(", ")}.`
      : `Strong evidence-grounded response for the ${role.label} role. It addresses the selected skill, implementation, validation, trade-offs, and outcome.`
  };
  // Present a different, role-aware question after the current answer is graded.
  state.interviewQuestionIndex += 1;
  logApi("POST", "/api/interview/evaluate", 200, `Evaluated interview response (${result.score}/100)`);
  renderCurrentView();
  showToast(`Interview response scored ${result.score}/100.`);
}

const SKILL_LAB_CURRICULUM = {
  "Data Structures & Algorithms": {
    tagline: "Core problem-solving structures, traversal patterns & Big-O intuition",
    keywords: ["data structure", "algorithm", "dsa", "tree", "graph", "bfs", "dfs", "sorting", "complexity"],
    lessons: [
      {
        title: "1. Hash Maps & Sets for O(1) Lookups",
        summary: "Replace nested O(n²) loops with dictionary or set lookups to solve duplicate checks, frequency counts, and Two-Sum style problems in linear O(n) time.",
        code: "def two_sum(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        if target - x in seen:\n            return [seen[target - x], i]\n        seen[x] = i\n    return []",
        tip: "When optimizing a slow loop, ask: what previous values can I store in a dict/set?"
      },
      {
        title: "2. Trees, Graphs & BFS vs. DFS",
        summary: "Use Breadth-First Search (deque queue) for shortest paths in unweighted graphs and level-order traversal. Use Depth-First Search (recursion/stack) for path exploration and cycle detection.",
        code: "from collections import deque\ndef bfs_shortest(graph, start, goal):\n    q = deque([(start, 0)])\n    visited = {start}\n    while q:\n        node, dist = q.popleft()\n        if node == goal: return dist\n        for nxt in graph.get(node, []):\n            if nxt not in visited:\n                visited.add(nxt)\n                q.append((nxt, dist + 1))\n    return -1",
        tip: "Always mark nodes visited when enqueuing to avoid duplicate work and infinite loops."
      },
      {
        title: "3. Sorting, Binary Search & Time Complexity",
        summary: "Python's Timsort runs in O(n log n). Once data is sorted, binary search narrows candidates in half every step — O(log n) — avoiding full linear scans.",
        code: "def binary_search(arr, target):\n    lo, hi = 0, len(arr) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if arr[mid] == target: return mid\n        if arr[mid] < target: lo = mid + 1\n        else: hi = mid - 1\n    return -1",
        tip: "State both time and space complexity before and after coding in interviews."
      }
    ],
    quiz: [
      {
        q: "What is the average time complexity of checking `key in my_dict` in Python?",
        options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
        answer: 0,
        explain: "Python dictionaries use hash tables, giving average O(1) lookup time."
      },
      {
        q: "Which traversal guarantees the shortest path in an unweighted graph?",
        options: ["Depth-First Search (DFS)", "Breadth-First Search (BFS)", "Pre-order Traversal", "Bubble Sort"],
        answer: 1,
        explain: "BFS explores level by level, so the first time it reaches the target is the shortest path."
      },
      {
        q: "Binary search requires the input array to be:",
        options: ["Prime numbers only", "Sorted", "Stored in a linked list", "Power of 2 length"],
        answer: 1,
        explain: "Binary search discards half the range based on order comparisons, so the array must be sorted."
      }
    ],
    challenge: {
      title: "Build & Benchmark 5 Core Data Structures in Python",
      brief: "Implement a Stack, Queue, Hash Map frequency counter, Binary Search, and Graph BFS in one Python script. Measure runtime on n=10,000 items using `time.perf_counter()` and compare O(n²) vs O(n) lookup speed."
    }
  },
  "AI & Machine Learning": {
    tagline: "Model evaluation, train/test discipline, prompt design & hallucination guards",
    keywords: ["ai", "machine learning", "nlp", "llm", "gemini", "model", "classification", "regression", "scikit", "prompt"],
    lessons: [
      {
        title: "1. Proper Train / Test Split & Leakage Prevention",
        summary: "Never evaluate a model on the same data it memorized during training. Fit scalers, vectorizers, and encoders only on the training set, then transform the test set.",
        code: "from sklearn.model_selection import train_test_split\nfrom sklearn.metrics import f1_score\nX_tr, X_te, y_tr, y_te = train_test_split(\n    X, y, test_size=0.2, random_state=42, stratify=y\n)",
        tip: "Use `stratify=y` for imbalanced classification datasets so classes match across splits."
      },
      {
        title: "2. Accuracy vs. Precision, Recall & F1",
        summary: "On a 95% negative dataset, predicting all zeros gives 95% accuracy but 0% usefulness. Track Precision (low false alarms), Recall (catching real positives), and F1 (harmonic mean).",
        code: "precision = tp / max(1, tp + fp)\nrecall = tp / max(1, tp + fn)\nf1 = 2 * precision * recall / max(1e-9, precision + recall)",
        tip: "Pick F1 when classes are imbalanced and both false positives and false negatives matter."
      },
      {
        title: "3. Grounded LLM Prompting & Guardrails",
        summary: "Reduce LLM hallucinations by setting low temperature (0.0–0.2), passing verified context explicitly, validating outputs with JSON/Pydantic schemas, and keeping deterministic fallbacks.",
        code: "system_rule = (\n    'Use ONLY facts in Context. '\n    'If missing, reply: Not found in context.'\n)\nconfig = {'temperature': 0.1, 'topP': 0.8}",
        tip: "Prompting alone isn't enough — always validate LLM outputs programmatically before saving."
      }
    ],
    quiz: [
      {
        q: "Why can accuracy be misleading on imbalanced classification datasets?",
        options: ["It runs slower than F1", "A model predicting the majority class can score high accuracy while missing every positive case", "Accuracy only works for regression", "It ignores test data"],
        answer: 1,
        explain: "On 95/5 splits, always predicting the majority class hits 95% accuracy with zero recall on the minority class."
      },
      {
        q: "When should you fit a scaler or TF-IDF vectorizer?",
        options: ["Before splitting train and test", "Only on the training split", "Only on the test split", "On validation labels"],
        answer: 1,
        explain: "Fitting before splitting leaks test-set statistics into training and inflates metrics."
      },
      {
        q: "Which change most directly reduces LLM hallucinations in factual Q&A?",
        options: ["Increasing temperature to 1.5", "Removing context from the prompt", "Lowering temperature + strict context-grounding rules + schema checks", "Repeating the prompt twice"],
        answer: 2,
        explain: "Low temperature combined with explicit context grounding and validation sharply reduces fabricated facts."
      }
    ],
    challenge: {
      title: "Train & Evaluate a Classification Prototype with F1 Metrics",
      brief: "Use scikit-learn to train a baseline LogisticRegression or RandomForest classifier on a small labeled dataset (e.g., spam detection or student risk prediction). Report train/test split, confusion matrix, precision, recall, and F1 score."
    }
  },
  "Python Programming": {
    tagline: "Idiomatic Python, type hints, error handling & clean modular functions",
    keywords: ["python", "oop", "script", "pytest", "pandas"],
    lessons: [
      {
        title: "1. Type Hints & Dataclasses",
        summary: "Explicit type annotations document contracts and prevent silent bugs when modules grow across teams.",
        code: "from dataclasses import dataclass\n@dataclass\nclass SkillRecord:\n    name: str\n    status: str = 'suggested'",
        tip: "Pair dataclasses with validation functions for clean, readable models."
      },
      {
        title: "2. Defensive Error Handling",
        summary: "Catch specific exceptions instead of bare `except:`, and fail early on invalid inputs.",
        code: "def parse_score(raw: str) -> float:\n    val = float(raw)\n    if not 0 <= val <= 100:\n        raise ValueError('Score must be 0..100')\n    return val",
        tip: "Clear ValueErrors are far easier to debug than returning silent None values."
      }
    ],
    quiz: [
      {
        q: "Why should you avoid bare `except:` blocks in Python?",
        options: ["They break for-loops", "They hide real bugs and even swallow KeyboardInterrupt/SystemExit", "Python 3 forbids them", "They double memory usage"],
        answer: 1,
        explain: "Catching specific exceptions keeps unexpected failures visible and debuggable."
      },
      {
        q: "What does `@dataclass` automatically generate?",
        options: ["A web server", "`__init__`, `__repr__`, and `__eq__` methods", "SQL tables", "Unit tests"],
        answer: 1,
        explain: "Dataclasses remove boilerplate for data-holding classes."
      },
      {
        q: "Which is the Pythonic way to filter even numbers from `nums`?",
        options: ["`[x for x in nums if x % 2 == 0]`", "`nums.filter(even)`", "`for i in range(nums)`", "`map(nums, %2)`"],
        answer: 0,
        explain: "List comprehensions are concise, readable, and idiomatic in Python."
      }
    ],
    challenge: {
      title: "Refactor a Script into Typed Modules with Unit Tests",
      brief: "Take an existing Python utility, split logic into typed functions/dataclasses, and add 5 `pytest` tests including empty and invalid inputs."
    }
  },
  "SQL & Databases": {
    tagline: "Relational modeling, JOINs, indexing & parameterized safe queries",
    keywords: ["sql", "sqlite", "postgresql", "mysql", "database", "schema", "query", "crud", "join", "index"],
    lessons: [
      {
        title: "1. Parameterized Queries (No SQL Injection)",
        summary: "Never format user input directly into SQL strings. Always pass placeholders (`?` in SQLite, `%s` in Postgres).",
        code: "cur.execute(\n    'SELECT id, title FROM evidence WHERE type = ?',\n    (ev_type,)\n)",
        tip: "Parameter binding lets the database separate code from data safely."
      },
      {
        title: "2. Indexing & JOIN Performance",
        summary: "Index columns used frequently in `WHERE`, `JOIN`, and `ORDER BY` clauses so queries avoid full table scans.",
        code: "CREATE INDEX IF NOT EXISTS idx_map_evidence\nON skill_mappings(evidence_id);",
        tip: "Use `EXPLAIN QUERY PLAN` in SQLite to verify your index is actually used."
      }
    ],
    quiz: [
      {
        q: "Which SQL pattern prevents SQL injection attacks?",
        options: ["String f-strings", "Parameterized queries with placeholders", "Using uppercase SQL keywords", "Removing WHERE clauses"],
        answer: 1,
        explain: "Parameterized queries keep user input strictly as data values, never executable SQL."
      },
      {
        q: "Which JOIN keeps all rows from the left table even if there is no match on the right?",
        options: ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "SELF JOIN"],
        answer: 1,
        explain: "LEFT JOIN preserves unmatched rows from the left table with NULLs for right columns."
      },
      {
        q: "What is the primary benefit of adding an index on a foreign-key column?",
        options: ["Encrypts data", "Speeds up lookups and JOINs", "Removes duplicate rows automatically", "Reduces code length"],
        answer: 1,
        explain: "Indexes dramatically speed up filtered lookups and JOIN operations."
      }
    ],
    challenge: {
      title: "Design a Normalized 3-Table Schema with Indexed Queries",
      brief: "Create SQLite tables with foreign keys, insert sample rows, write a JOIN aggregation query, and verify index usage with `EXPLAIN QUERY PLAN`."
    }
  },
  "REST APIs & Backend": {
    tagline: "FastAPI/Express routing, Pydantic validation, HTTP status codes & clean contracts",
    keywords: ["api", "rest", "fastapi", "endpoint", "http", "json", "pydantic", "backend", "swagger"],
    lessons: [
      {
        title: "1. Input Validation & Proper Status Codes",
        summary: "Validate every request body with Pydantic or schema checks. Return `201` on create, `400/422` on invalid payloads, and `404` when IDs don't exist.",
        code: "@app.post('/api/evidence', status_code=201)\ndef create_ev(payload: EvidenceCreate):\n    return {'id': 'EV-103', 'title': payload.title}",
        tip: "Consistent error JSON (`{'error': '...'}`) makes frontend debugging much faster."
      },
      {
        title: "2. Idempotency & Safe Proxy Endpoints",
        summary: "Never expose secret API keys in browser code — route third-party LLM or API calls through your backend with timeouts and error handling.",
        code: "if not prompt.strip():\n    raise HTTPException(status_code=400, detail='prompt required')",
        tip: "Keep API keys strictly in `.env` on the server."
      }
    ],
    quiz: [
      {
        q: "Which HTTP status code best indicates a brand-new resource was created?",
        options: ["200 OK", "201 Created", "302 Found", "404 Not Found"],
        answer: 1,
        explain: "201 Created explicitly signals a POST created a new resource."
      },
      {
        q: "Where should secret API keys like `GEMINI_API_KEY` live?",
        options: ["In frontend `script.js`", "In server-side `.env` loaded by backend", "In HTML comments", "In URL query params shared publicly"],
        answer: 1,
        explain: "Browser code is public to every user; secrets belong only on the server."
      },
      {
        q: "What HTTP method is best for partially updating a skill status?",
        options: ["GET", "PATCH", "HEAD", "OPTIONS"],
        answer: 1,
        explain: "PATCH applies a partial update to an existing resource."
      }
    ],
    challenge: {
      title: "Build a Validated CRUD Endpoint with Error Tests",
      brief: "Create a FastAPI or Express endpoint with strict request validation, proper 200/201/400/404 responses, and verify all cases via curl or Swagger docs."
    }
  },
  "Web Frontend (HTML/CSS/JS)": {
    tagline: "Accessible UI, safe DOM rendering, responsive layouts & state management",
    keywords: ["html", "css", "javascript", "tailwind", "frontend", "ui", "react", "dom", "responsive"],
    lessons: [
      {
        title: "1. Escape User Input Before Rendering HTML",
        summary: "Inserting raw user or LLM text into `innerHTML` creates XSS vulnerabilities. Always escape HTML characters first before applying safe formatting.",
        code: "const safe = escapeHtml(userText)\n  .replace(/\\*\\*(.+?)\\*\\*/g, '<strong>$1</strong>');",
        tip: "Prefer `textContent` when you don't need formatted markup."
      },
      {
        title: "2. Loading, Empty & Error States",
        summary: "Every async fetch should disable duplicate submit clicks, show a loading indicator, and recover gracefully when offline.",
        code: "btn.disabled = true;\ntry { await fetch('/api/gemini', ...); }\nfinally { btn.disabled = false; }",
        tip: "Using `finally` guarantees buttons never get stuck disabled."
      }
    ],
    quiz: [
      {
        q: "What risk comes from placing unescaped user text into `innerHTML`?",
        options: ["Slower CSS animations", "Cross-Site Scripting (XSS)", "CORS errors", "Missing favicon"],
        answer: 1,
        explain: "Unescaped HTML/JS can execute malicious scripts inside the user's browser."
      },
      {
        q: "Why wrap button re-enabling inside a `finally` block?",
        options: ["It runs only on success", "It runs whether the request succeeds or throws an error", "It speeds up JSON parsing", "It caches API responses"],
        answer: 1,
        explain: "`finally` prevents the UI from locking up if a network call fails."
      },
      {
        q: "Which layout system is best for 2-dimensional rows AND columns?",
        options: ["CSS Grid", "Inline text", "Float left", "Table spacer GIFs"],
        answer: 0,
        explain: "CSS Grid natively handles 2D row/column layouts cleanly."
      }
    ],
    challenge: {
      title: "Build a Responsive Component with Loading & Error States",
      brief: "Create a mobile-friendly filterable card list in HTML/Tailwind/JS with empty state, debounced search, and XSS-safe rendering."
    }
  },
  "Git & Version Control": {
    tagline: "Branching workflows, atomic commits, pull requests & clean `.gitignore` hygiene",
    keywords: ["git", "github", "version control", "branch", "commit", "pull request", "ci/cd"],
    lessons: [
      {
        title: "1. Atomic Commits & `.gitignore` Hygiene",
        summary: "Never commit `.env`, API keys, `node_modules/`, or `.venv/`. Make small, focused commits with clear imperative messages.",
        code: "echo '.env\nnode_modules/\n.venv/' >> .gitignore\ngit status && git diff --staged",
        tip: "Always run `git diff --staged` before committing to catch leftover secrets or debug logs."
      },
      {
        title: "2. Feature Branches & Pull Requests",
        summary: "Keep `main` deployable by developing each fix on its own branch and reviewing diffs via PR.",
        code: "git checkout -b fix/pulsebot-grounding\ngit commit -m 'Add grounded context to PulseBot'\ngit push -u origin fix/pulsebot-grounding",
        tip: "Short-lived branches make code reviews and rollbacks painless."
      }
    ],
    quiz: [
      {
        q: "Which file must be added to `.gitignore` immediately?",
        options: ["`README.md`", "`.env`", "`package.json`", "`index.html`"],
        answer: 1,
        explain: "`.env` contains secrets like API keys that should never be committed to Git history."
      },
      {
        q: "What command shows changes already staged for your next commit?",
        options: ["`git diff --staged`", "`git init`", "`git clone`", "`git branch -d`"],
        answer: 0,
        explain: "`git diff --staged` inspects exactly what will go into the commit."
      },
      {
        q: "Why work on feature branches instead of pushing directly to `main`?",
        options: ["Git requires it", "Keeps `main` stable and enables PR review", "Makes files smaller", "Disables merge conflicts forever"],
        answer: 1,
        explain: "Feature branches isolate work-in-progress and protect the main branch."
      }
    ],
    challenge: {
      title: "Create a Clean Branch, PR & Secret-Free Repo Audit",
      brief: "Add a proper `.gitignore`, create a feature branch, commit an atomic improvement, and verify zero secrets exist in tracked files."
    }
  },
  "Technical Documentation": {
    tagline: "Clear READMEs, architecture specs, API contracts & runbooks",
    keywords: ["documentation", "srs", "architecture", "readme", "uml", "er diagram", "specification", "design"],
    lessons: [
      {
        title: "1. Write Quick-Start READMEs That Actually Run",
        summary: "Every README should answer: What does this project do, what prerequisites are needed, how do I run it in 3 commands, and what env vars are required?",
        code: "npm install\ncp .env.example .env\nnpm start",
        tip: "Include a `.env.example` with blank values instead of committing a real `.env`."
      },
      {
        title: "2. Document Trade-Offs & Architecture Decisions",
        summary: "Short Architecture Decision Records (ADRs) capture *why* you chose SQLite or low-temperature prompting so future teammates don't guess.",
        code: "## Decision: Low-Temp Grounding\n- Context: PulseBot fabricated skills\n- Change: temperature=0.1 + full workspace context",
        tip: "Explain *why*, not just *what* — code already shows what."
      }
    ],
    quiz: [
      {
        q: "What should you share in a repo instead of a real `.env` file?",
        options: ["A `.env.example` with placeholder keys", "Your key in `README.md`", "Screenshot of `.env`", "Hardcoded fallback key in JS"],
        answer: 0,
        explain: "`.env.example` documents required variables without leaking real credentials."
      },
      {
        q: "What makes a technical README immediately useful?",
        options: ["Long marketing slogans", "Copy-pasteable quick-start commands & env setup", "Removing folder structure", "Hiding API endpoints"],
        answer: 1,
        explain: "Clear setup steps let another developer run the project within minutes."
      },
      {
        q: "What is the main purpose of an Architecture Decision Record (ADR)?",
        options: ["Store passwords", "Document the *why* and trade-offs behind a key technical choice", "Replace unit tests", "Auto-deploy servers"],
        answer: 1,
        explain: "ADRs preserve decision context and alternatives considered."
      }
    ],
    challenge: {
      title: "Publish a Reproducible Quick-Start & API Architecture Doc",
      brief: "Write a clean README with prerequisites, setup steps, API endpoint table, and one short Architecture Decision Record explaining a design choice in your app."
    }
  }
};

const LAB_STORAGE_KEY = "sp_skill_lab_v2";

const SKILL_LAB_EXTRAS = {
  "Data Structures & Algorithms": {
    flashcards: [
      { front: "When should you pick a Hash Map over a List?", back: "When you need O(1) average lookup/membership checks by key instead of O(n) linear scans." },
      { front: "BFS vs DFS: which finds shortest path in an unweighted graph?", back: "BFS (queue), because it explores vertices in order of distance from the start node." },
      { front: "What precondition does Binary Search require?", back: "The input sequence must be sorted so each comparison can discard half the search space." },
      { front: "What is Python's built-in `sorted()` time complexity?", back: "O(n log n) worst/average case (Timsort), O(n) on already-sorted data." }
    ],
    practice: {
      prompt: "Complete `two_sum(nums, target)` in O(n) time using a dictionary (`seen`) to return the two indices that sum to `target`.",
      starter: "def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        # TODO: check complement and store num -> i\n        pass\n    return []",
      solution: "def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        need = target - num\n        if need in seen:\n            return [seen[need], i]\n        seen[num] = i\n    return []",
      checks: [
        { label: "Uses dictionary `seen`", pattern: "seen\\s*=\\s*\\{" },
        { label: "Loops with `enumerate`", pattern: "enumerate\\(" },
        { label: "Computes complement (`target -`)", pattern: "target\\s*-" },
        { label: "Checks membership in `seen`", pattern: "in\\s+seen" },
        { label: "Stores index in `seen[...]`", pattern: "seen\\[.+=\\s*i" }
      ]
    },
    milestones: [
      "Implement Stack & Queue using Python `list` / `collections.deque`",
      "Write a Hash Map frequency counter and verify O(n) runtime",
      "Implement Binary Search + BFS shortest path on a sample graph",
      "Benchmark O(n²) vs O(n) lookup speed with `time.perf_counter()`"
    ]
  },
  "AI & Machine Learning": {
    flashcards: [
      { front: "What is data leakage in ML?", back: "Information from the test/validation set influencing training (e.g., fitting a scaler before splitting), inflating metrics unfairly." },
      { front: "Precision vs Recall: which minimizes false alarms?", back: "Precision = TP / (TP + FP). High precision means fewer false positives." },
      { front: "Why use F1 instead of accuracy on imbalanced classes?", back: "Accuracy can look high when predicting only the majority class; F1 balances precision and recall." },
      { front: "Which LLM setting most reduces hallucinations?", back: "Low temperature (0.0–0.2) + explicit verified context + programmatic output validation." }
    ],
    practice: {
      prompt: "Write a clean split + F1 evaluation snippet that avoids data leakage using `train_test_split`, `stratify=y`, and `f1_score`.",
      starter: "from sklearn.model_selection import train_test_split\nfrom sklearn.metrics import f1_score\n\n# TODO: split X, y with test_size=0.2 and stratify=y\n# TODO: compute f1_score(y_test, y_pred)",
      solution: "from sklearn.model_selection import train_test_split\nfrom sklearn.metrics import f1_score\n\nX_tr, X_te, y_tr, y_te = train_test_split(\n    X, y, test_size=0.2, random_state=42, stratify=y\n)\nmodel.fit(X_tr, y_tr)\ny_pred = model.predict(X_te)\nscore = f1_score(y_te, y_pred)\nprint(round(score, 3))",
      checks: [
        { label: "Calls `train_test_split(...)`", pattern: "train_test_split\\(" },
        { label: "Uses `stratify=y`", pattern: "stratify\\s*=\\s*y" },
        { label: "Fits model only on training split", pattern: "\\.fit\\(" },
        { label: "Evaluates with `f1_score(...)`", pattern: "f1_score\\(" }
      ]
    },
    milestones: [
      "Load a labeled classification dataset and inspect class balance",
      "Perform stratified train/test split with fixed `random_state`",
      "Train baseline model (LogisticRegression / RandomForest)",
      "Report confusion matrix, Precision, Recall, and F1 score"
    ]
  },
  "Python Programming": {
    flashcards: [
      { front: "Why use type hints in Python?", back: "They clarify input/output contracts, power IDE checks, and prevent silent type bugs in growing codebases." },
      { front: "What does `@dataclass` generate automatically?", back: "`__init__`, `__repr__`, and `__eq__` without repetitive boilerplate." },
      { front: "Why avoid bare `except:`?", back: "It hides real bugs and catches system signals like `KeyboardInterrupt`." }
    ],
    practice: {
      prompt: "Write a typed `parse_score(raw: str) -> float` function that converts input to float and raises `ValueError` if outside `0..100`.",
      starter: "def parse_score(raw: str) -> float:\n    # TODO: convert to float, check bounds 0..100, raise ValueError\n    pass",
      solution: "def parse_score(raw: str) -> float:\n    val = float(raw)\n    if not 0 <= val <= 100:\n        raise ValueError('Score must be between 0 and 100')\n    return val",
      checks: [
        { label: "Includes type hints (`raw: str` and `-> float`)", pattern: "raw\\s*:\\s*str.*->\\s*float" },
        { label: "Converts with `float(raw)`", pattern: "float\\(raw\\)" },
        { label: "Validates 0..100 bounds", pattern: "0.*100|100.*0" },
        { label: "Raises explicit `ValueError`", pattern: "raise\\s+ValueError" }
      ]
    },
    milestones: [
      "Extract core logic into small, typed functions",
      "Add a `@dataclass` model for structured records",
      "Write 5 `pytest` cases including edge/error inputs"
    ]
  },
  "SQL & Databases": {
    flashcards: [
      { front: "How do you prevent SQL injection?", back: "Always use parameterized queries (`?` or `%s` placeholders), never string interpolation." },
      { front: "What is the difference between INNER JOIN and LEFT JOIN?", back: "INNER JOIN keeps only matching rows; LEFT JOIN keeps all rows from the left table with NULLs where unmatched." },
      { front: "What does an index accelerate?", back: "Filtered lookups (`WHERE`), `JOIN`s, and `ORDER BY` sorting — avoiding full table scans." }
    ],
    practice: {
      prompt: "Write a parameterized SQLite SELECT query filtering `evidence` by `type` safely, plus a `CREATE INDEX` statement on `skill_mappings(evidence_id)`.",
      starter: "# TODO: use cur.execute with ? placeholder\n# TODO: add CREATE INDEX IF NOT EXISTS on skill_mappings(evidence_id)",
      solution: "cur.execute(\n    'SELECT id, title FROM evidence WHERE type = ?',\n    (ev_type,)\n)\ncur.execute(\n    'CREATE INDEX IF NOT EXISTS idx_map_evidence ON skill_mappings(evidence_id)'\n)",
      checks: [
        { label: "Uses parameterized `?` placeholder", pattern: "\\?" },
        { label: "Calls `cur.execute(`", pattern: "cur\\.execute\\(" },
        { label: "Creates index with `CREATE INDEX`", pattern: "CREATE\\s+INDEX" }
      ]
    },
    milestones: [
      "Design a normalized 3-table schema with foreign keys",
      "Write parameterized CRUD queries (no f-strings)",
      "Verify index usage with `EXPLAIN QUERY PLAN`"
    ]
  },
  "REST APIs & Backend": {
    flashcards: [
      { front: "Which HTTP status code fits creating a new record?", back: "`201 Created` on POST success." },
      { front: "PATCH vs PUT?", back: "PATCH updates selected fields partially; PUT replaces the entire resource." },
      { front: "Where should `GEMINI_API_KEY` live?", back: "Only on the server inside `.env`, never exposed in browser JS." }
    ],
    practice: {
      prompt: "Define a FastAPI `POST /api/evidence` route returning status `201` and validating `prompt` / payload cleanly.",
      starter: "from fastapi import FastAPI, HTTPException\napp = FastAPI()\n\n# TODO: add @app.post with status_code=201 and empty-input 400 check",
      solution: "from fastapi import FastAPI, HTTPException\napp = FastAPI()\n\n@app.post('/api/evidence', status_code=201)\ndef create_evidence(payload: dict):\n    if not payload.get('title', '').strip():\n        raise HTTPException(status_code=400, detail='title required')\n    return {'status': 'created', 'title': payload['title']}",
      checks: [
        { label: "Uses `@app.post` decorator", pattern: "@app\\.post\\(" },
        { label: "Returns `status_code=201`", pattern: "status_code\\s*=\\s*201" },
        { label: "Raises `HTTPException(status_code=400...)`", pattern: "HTTPException\\(.*400" }
      ]
    },
    milestones: [
      "Validate payloads strictly with Pydantic or schema guards",
      "Return consistent 200/201/400/404 status codes",
      "Test all endpoints via `/docs` (Swagger) or `curl`"
    ]
  },
  "Web Frontend (HTML/CSS/JS)": {
    flashcards: [
      { front: "Why escape user text before `innerHTML`?", back: "To prevent Cross-Site Scripting (XSS) from untrusted HTML/script tags." },
      { front: "Why re-enable a submit button in `finally`?", back: "`finally` runs whether `fetch` succeeds or throws, so the UI never locks up." },
      { front: "CSS Grid vs Flexbox?", back: "Grid handles 2D rows & columns simultaneously; Flexbox excels at 1D alignment." }
    ],
    practice: {
      prompt: "Write an async submit handler skeleton that disables `btn`, calls `fetch('/api/gemini')`, and safely re-enables `btn` in `finally`.",
      starter: "async function sendReq(btn, body) {\n  // TODO: disable btn, try fetch('/api/gemini'), finally re-enable btn\n}",
      solution: "async function sendReq(btn, body) {\n  btn.disabled = true;\n  try {\n    const res = await fetch('/api/gemini', { method: 'POST', body: JSON.stringify(body) });\n    return await res.json();\n  } finally {\n    btn.disabled = false;\n  }\n}",
      checks: [
        { label: "Disables button before request", pattern: "btn\\.disabled\\s*=\\s*true" },
        { label: "Uses `await fetch(`", pattern: "await\\s+fetch\\(" },
        { label: "Re-enables button in `finally`", pattern: "finally\\s*\\{[\\s\\S]*btn\\.disabled\\s*=\\s*false" }
      ]
    },
    milestones: [
      "Escape all dynamic HTML strings before rendering",
      "Add loading, empty, and error states for async views",
      "Verify responsive layout on mobile & desktop widths"
    ]
  },
  "Git & Version Control": {
    flashcards: [
      { front: "What files belong in `.gitignore` immediately?", back: "`.env`, `node_modules/`, `.venv/`, and build/secret artifacts." },
      { front: "What does `git diff --staged` show?", back: "Exact line-by-line changes queued for your next commit." },
      { front: "Why use feature branches?", back: "To keep `main` stable and enable clean PR reviews and easy rollbacks." }
    ],
    practice: {
      prompt: "Write the 3 shell commands to create a feature branch, stage changes, inspect staged diff, and commit cleanly.",
      starter: "# TODO: checkout -b branch, git add, git diff --staged, git commit -m",
      solution: "git checkout -b fix/skill-lab\ngit add .\ngit diff --staged\ngit commit -m 'Upgrade Skill Mastery Lab'",
      checks: [
        { label: "Creates branch with `git checkout -b`", pattern: "git\\s+checkout\\s+-b" },
        { label: "Checks staged diff", pattern: "git\\s+diff\\s+--staged" },
        { label: "Commits with message `-m`", pattern: "git\\s+commit\\s+-m" }
      ]
    },
    milestones: [
      "Add `.gitignore` covering `.env`, `node_modules/`, `.venv/`",
      "Work on a dedicated feature branch",
      "Audit `git diff --staged` for secrets before committing"
    ]
  },
  "Technical Documentation": {
    flashcards: [
      { front: "What should replace a real `.env` in Git?", back: "A `.env.example` template with blank placeholder values." },
      { front: "What does an ADR capture?", back: "The context, decision, and trade-offs (*why*, not just *what*)." },
      { front: "What makes a README immediately runnable?", back: "Prerequisites, exact quick-start commands, and required env variables." }
    ],
    practice: {
      prompt: "Draft a 4-line Architecture Decision Record (ADR) noting Context, Decision, and Trade-off.",
      starter: "## ADR: \n- Context: \n- Decision: \n- Trade-off: ",
      solution: "## ADR: Low-Temperature Grounding\n- Context: Chatbot fabricated unlogged skills\n- Decision: Set temperature=0.1 and inject full live workspace context\n- Trade-off: Slightly less creative wording for much higher factual accuracy",
      checks: [
        { label: "Includes Context section", pattern: "context:" },
        { label: "Includes Decision section", pattern: "decision:" },
        { label: "Includes Trade-off section", pattern: "trade-off:" }
      ]
    },
    milestones: [
      "Document folder structure and 3-command quick start",
      "Add a clean `.env.example` with blank values",
      "Write 1 ADR explaining a real architectural trade-off"
    ]
  }
};

function loadSkillLabState() {
  // Loaded with the rest of the signed-in user's workspace in launchWorkspace.
}

function saveSkillLabState() {
  saveUserWorkspace();
}

function getLabProgress(skillName) {
  const lab = state.skillLab;
  const curr = SKILL_LAB_CURRICULUM[skillName];
  const ext = SKILL_LAB_EXTRAS[skillName] || { flashcards: [], milestones: [] };
  if (!curr) return { lessonPct: 0, codeDone: false, cardPct: 0, quizScore: 0, correct: 0, quizTotal: 0, submitted: false, quizPassed: false, challengeDone: false, totalPct: 0, xp: 0, rank: "Novice", claimed: false };

  const doneLessons = lab.completedLessons[skillName] || [];
  const lessonPct = curr.lessons.length ? Math.round((doneLessons.length / curr.lessons.length) * 100) : 100;
  const codeDone = Boolean(lab.codePassed[skillName]);
  const knownCards = lab.flashcardsKnown[skillName] || [];
  const cardPct = ext.flashcards.length ? Math.round((knownCards.length / ext.flashcards.length) * 100) : 100;

  const answers = lab.quizAnswers[skillName] || {};
  let correct = 0;
  curr.quiz.forEach((q, idx) => { if (answers[idx] === q.answer) correct++; });
  const quizScore = curr.quiz.length ? Math.round((correct / curr.quiz.length) * 100) : 0;
  const submitted = Boolean(lab.quizSubmitted[skillName]);
  const quizPassed = submitted && correct >= Math.ceil(curr.quiz.length * 0.67);

  const msDone = lab.projectMilestones[skillName] || [];
  const msTotal = ext.milestones.length || 1;
  const challengeDone = Boolean(lab.completedChallenges[skillName]) || msDone.length >= msTotal;
  const msPct = challengeDone ? 100 : Math.round((msDone.length / msTotal) * 100);
  const claimed = Boolean(lab.claimedSkills[skillName]);

  // Weighted mastery: Lessons 20% + Code Practice 25% + Flashcards 10% + Quiz 25% + Mini-Project 20%
  const totalPct = Math.round(
    lessonPct * 0.20 +
    (codeDone ? 100 : 0) * 0.25 +
    cardPct * 0.10 +
    (submitted ? quizScore : 0) * 0.25 +
    msPct * 0.20
  );

  const xp = doneLessons.length * 25 + (codeDone ? 60 : 0) + knownCards.length * 10 + (quizPassed ? 75 : (submitted ? 20 : 0)) + (challengeDone ? 80 : msDone.length * 15);
  const rank = totalPct >= 90 || claimed ? "Mastered" : totalPct >= 65 ? "Builder" : totalPct >= 30 ? "Practitioner" : "Novice";
  return { lessonPct, codeDone, cardPct, knownCount: knownCards.length, cardTotal: ext.flashcards.length, quizScore, correct, quizTotal: curr.quiz.length, submitted, quizPassed, msDoneCount: msDone.length, msTotal, challengeDone, totalPct, xp, rank, claimed };
}

function getTotalLabXp() {
  return Object.keys(SKILL_LAB_CURRICULUM).reduce((sum, sk) => sum + getLabProgress(sk).xp, 0);
}

function selectLabSkill(skillName) {
  if (!SKILL_LAB_CURRICULUM[skillName]) return;
  state.skillLab.selectedSkill = skillName;
  state.skillLab.flashcardFlipped = false;
  saveSkillLabState();
  renderCurrentView();
}

function setLabTab(tabKey) {
  state.skillLab.activeTab = tabKey;
  saveSkillLabState();
  renderCurrentView();
}

function copyLabSnippet(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast("Code copied to clipboard!"));
  } else {
    showToast("Copy unavailable in this browser.");
  }
}

function toggleLabLessonDone(skillName, idx) {
  const arr = state.skillLab.completedLessons[skillName] || [];
  const pos = arr.indexOf(idx);
  if (pos >= 0) arr.splice(pos, 1);
  else arr.push(idx);
  state.skillLab.completedLessons[skillName] = arr;
  saveSkillLabState();
  renderCurrentView();
}

function updateLabCodeDraft(skillName, value) {
  state.skillLab.codeDrafts[skillName] = value;
  saveSkillLabState();
}

function runLabCodeCheck(skillName) {
  const ext = SKILL_LAB_EXTRAS[skillName];
  if (!ext?.practice) return;
  const textarea = document.getElementById("labCodeEditor");
  const code = textarea ? textarea.value : (state.skillLab.codeDrafts[skillName] ?? ext.practice.starter);
  state.skillLab.codeDrafts[skillName] = code;
  const results = ext.practice.checks.map(chk => {
    const re = new RegExp(chk.pattern, "i");
    return { label: chk.label, pass: re.test(code) };
  });
  const allPass = results.every(r => r.pass);
  state.skillLab.codeResults[skillName] = results;
  state.skillLab.codePassed[skillName] = allPass;
  saveSkillLabState();
  renderCurrentView();
  showToast(allPass ? "All practice checks passed! (+60 XP)" : `${results.filter(r => r.pass).length}/${results.length} checks passed — check hints below.`);
}

function loadLabCodeSolution(skillName) {
  const ext = SKILL_LAB_EXTRAS[skillName];
  if (!ext?.practice) return;
  state.skillLab.codeDrafts[skillName] = ext.practice.solution;
  saveSkillLabState();
  renderCurrentView();
  showToast("Reference solution loaded. Click Run Self-Check to verify!");
}

function resetLabCodeDraft(skillName) {
  const ext = SKILL_LAB_EXTRAS[skillName];
  if (!ext?.practice) return;
  state.skillLab.codeDrafts[skillName] = ext.practice.starter;
  delete state.skillLab.codeResults[skillName];
  delete state.skillLab.codePassed[skillName];
  saveSkillLabState();
  renderCurrentView();
}

function flipLabFlashcard() {
  state.skillLab.flashcardFlipped = !state.skillLab.flashcardFlipped;
  renderCurrentView();
}

function stepLabFlashcard(skillName, delta) {
  const ext = SKILL_LAB_EXTRAS[skillName];
  if (!ext?.flashcards?.length) return;
  const cur = state.skillLab.flashcardIdx[skillName] || 0;
  const nxt = (cur + delta + ext.flashcards.length) % ext.flashcards.length;
  state.skillLab.flashcardIdx[skillName] = nxt;
  state.skillLab.flashcardFlipped = false;
  renderCurrentView();
}

function toggleLabFlashcardKnown(skillName, idx) {
  const arr = state.skillLab.flashcardsKnown[skillName] || [];
  const pos = arr.indexOf(idx);
  if (pos >= 0) arr.splice(pos, 1);
  else arr.push(idx);
  state.skillLab.flashcardsKnown[skillName] = arr;
  saveSkillLabState();
  renderCurrentView();
}

function answerLabQuiz(skillName, qIdx, optIdx) {
  if (!state.skillLab.quizAnswers[skillName]) state.skillLab.quizAnswers[skillName] = {};
  state.skillLab.quizAnswers[skillName][qIdx] = optIdx;
  saveSkillLabState();
  renderCurrentView();
}

function submitLabQuiz(skillName) {
  const curr = SKILL_LAB_CURRICULUM[skillName];
  const answers = state.skillLab.quizAnswers[skillName] || {};
  if (Object.keys(answers).length < curr.quiz.length) {
    showToast("Answer all quiz questions before grading.");
    return;
  }
  state.skillLab.quizSubmitted[skillName] = true;
  saveSkillLabState();
  const prog = getLabProgress(skillName);
  renderCurrentView();
  showToast(prog.quizPassed ? `Passed! ${prog.correct}/${prog.quizTotal} (${prog.quizScore}%)` : `Scored ${prog.correct}/${prog.quizTotal} (${prog.quizScore}%). Review explanations & retry!`);
}

function resetLabQuiz(skillName) {
  delete state.skillLab.quizAnswers[skillName];
  delete state.skillLab.quizSubmitted[skillName];
  saveSkillLabState();
  renderCurrentView();
}

async function generateBonusAiQuiz(skillName) {
  const isLocalServer = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  if (!state.useGeminiEngine || !isLocalServer) {
    showToast("Bonus AI questions require running localhost Express server with GEMINI_API_KEY.");
    return;
  }
  showToast(`Generating bonus question for ${skillName}...`);
  try {
    const prompt = `Create 1 practical multiple-choice technical interview question on "${skillName}". Return ONLY valid JSON: {"q":"...","options":["...","...","...","..."],"answer":0,"explain":"..."}`;
    const resp = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, generationConfig: { temperature: 0.3, maxOutputTokens: 260 } })
    });
    const data = await resp.json();
    const match = (data?.text || "").match(/\{[\s\S]*\}/);
    if (!match) throw new Error("Invalid JSON from Gemini");
    const qObj = JSON.parse(match[0]);
    if (!qObj.q || !Array.isArray(qObj.options) || qObj.options.length < 2) throw new Error("Malformed question");
    SKILL_LAB_CURRICULUM[skillName].quiz.push({
      q: String(qObj.q),
      options: qObj.options.slice(0, 4).map(String),
      answer: Number(qObj.answer) || 0,
      explain: String(qObj.explain || "Review the core concept.")
    });
    delete state.skillLab.quizSubmitted[skillName];
    renderCurrentView();
    showToast("Added 1 bonus AI quiz question!");
  } catch (err) {
    showToast(`Could not generate AI question: ${err?.message || "error"}`);
  }
}

function toggleLabMilestone(skillName, idx) {
  const arr = state.skillLab.projectMilestones[skillName] || [];
  const pos = arr.indexOf(idx);
  if (pos >= 0) arr.splice(pos, 1);
  else arr.push(idx);
  state.skillLab.projectMilestones[skillName] = arr;
  const ext = SKILL_LAB_EXTRAS[skillName];
  if (ext && arr.length >= ext.milestones.length) {
    state.skillLab.completedChallenges[skillName] = true;
  }
  saveSkillLabState();
  renderCurrentView();
}

function updateLabProofUrl(skillName, value) {
  state.skillLab.proofUrls[skillName] = String(value || "").trim();
  saveSkillLabState();
}

function toggleLabChallengeDone(skillName) {
  state.skillLab.completedChallenges[skillName] = !state.skillLab.completedChallenges[skillName];
  saveSkillLabState();
  renderCurrentView();
}

function claimSkillMastery(skillName) {
  const curr = SKILL_LAB_CURRICULUM[skillName];
  const prog = getLabProgress(skillName);
  if (!curr) return;
  if (!prog.quizPassed && !prog.challengeDone && !prog.codeDone) {
    showToast("Pass the quiz (≥67%), pass Code Practice, or complete the Mini-Project first.");
    return;
  }
  if (state.skillLab.claimedSkills[skillName]) {
    showToast(`${skillName} mastery is already logged as evidence.`);
    return;
  }

  const evId = `EV-${101 + state.evidence.length}`;
  const today = new Date().toISOString().slice(0, 10);
  const type = prog.challengeDone ? "Project" : "Assessment";
  const parts = [];
  if (prog.codeDone) parts.push("Code Check Passed");
  if (prog.quizPassed) parts.push(`Quiz ${prog.quizScore}%`);
  if (prog.challengeDone) parts.push("Mini-Project Complete");

  const title = prog.challengeDone
    ? `${curr.challenge.title} (Skill Mastery Lab)`
    : `${skillName} Mastery Lab (${parts.join(" + ")})`;
  const description = `Verified via Skill Mastery Lab Pro for ${skillName}. Achievements: ${parts.join(", ")}. XP earned: ${prog.xp}. Keywords: ${curr.keywords.slice(0, 3).join(", ")}.`;

  const proofUrl = sanitizeProofUrl(state.skillLab.proofUrls[skillName] || "");
  state.evidence.unshift({ id: evId, type, title, date: today, description, proofUrl });
  state.mappings.unshift({
    id: `MAP-${Date.now()}-LAB`,
    skillName,
    evidenceId: evId,
    basis: `Skill Mastery Lab Pro (${parts.join(" + ")})`,
    source: "Skill Mastery Lab Pro",
    status: "verified"
  });
  state.actions.forEach(act => {
    if (act.skillName === skillName && act.status !== "Completed") act.status = "Completed";
  });

  state.skillLab.claimedSkills[skillName] = true;
  state.selectedEvidenceId = evId;
  saveSkillLabState();
  const m = computeMetrics();
  state.history.push({ label: "Lab", score: m.total });
  if (state.history.length > 6) state.history.shift();
  saveUserWorkspace();

  logApi("POST", "/api/evidence", 201, `Skill Mastery Lab verified ${skillName} (${evId})`);
  updateBadges();
  updateChatQuickChips();
  renderCurrentView();
  showToast(`🎉 ${skillName} verified! Readiness Index jumped to ${m.total}%.`);
}

function renderSkillLabView() {
  const m = computeMetrics();
  const skillKeys = Object.keys(SKILL_LAB_CURRICULUM);
  if (!SKILL_LAB_CURRICULUM[state.skillLab.selectedSkill]) {
    state.skillLab.selectedSkill = m.gaps[0] || skillKeys[0];
  }
  const activeSkill = state.skillLab.selectedSkill;
  const escapedSkill = escapeHtml(activeSkill).replace(/'/g, "\\'");
  const curr = SKILL_LAB_CURRICULUM[activeSkill];
  const ext = SKILL_LAB_EXTRAS[activeSkill] || { flashcards: [], practice: null, milestones: [] };
  const prog = getLabProgress(activeSkill);
  const doneLessons = state.skillLab.completedLessons[activeSkill] || [];
  const answers = state.skillLab.quizAnswers[activeSkill] || {};
  const isGap = m.gaps.includes(activeSkill);
  const isVerified = m.verifiedSet.has(activeSkill);
  const canClaim = (prog.quizPassed || prog.challengeDone || prog.codeDone) && !prog.claimed;
  const tab = state.skillLab.activeTab || "learn";
  const projected = simulateCloseSkills([activeSkill]);
  const deltaPts = Math.max(0, projected.total - m.total);
  const totalXp = getTotalLabXp();

  const sortedSkills = [...skillKeys].sort((a, b) => (m.gaps.includes(a) ? 0 : 1) - (m.gaps.includes(b) ? 0 : 1));
  const codeDraft = state.skillLab.codeDrafts[activeSkill] ?? (ext.practice?.starter || "");
  const codeResults = state.skillLab.codeResults[activeSkill] || [];
  const fcIdx = (state.skillLab.flashcardIdx[activeSkill] || 0) % Math.max(1, ext.flashcards.length);
  const activeCard = ext.flashcards[fcIdx];
  const knownCards = state.skillLab.flashcardsKnown[activeSkill] || [];
  const msDone = state.skillLab.projectMilestones[activeSkill] || [];

  const tabs = [
    { id: "learn", label: "Learn", meta: `${doneLessons.length}/${curr.lessons.length}` },
    { id: "practice", label: "Code Practice", meta: prog.codeDone ? "✓" : "Check" },
    { id: "flashcards", label: "Flashcards", meta: `${knownCards.length}/${ext.flashcards.length}` },
    { id: "quiz", label: "Skill Quiz", meta: prog.submitted ? `${prog.quizScore}%` : `${curr.quiz.length}Q` },
    { id: "project", label: "Mini-Project", meta: `${msDone.length}/${ext.milestones.length}` }
  ];

  let tabContent = "";
  if (tab === "learn") {
    tabContent = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        ${curr.lessons.map((lesson, idx) => {
          const checked = doneLessons.includes(idx);
          const safeCodeCopy = escapeHtml(lesson.code).replace(/'/g, "\\'").replace(/\n/g, "\\n");
          return `
            <div class="p-5 rounded-2xl bg-white dark:bg-[#0D1322] border ${checked ? "border-emerald-500/50" : "border-slate-200/80 dark:border-slate-800"} flex flex-col justify-between gap-3">
              <div class="space-y-2.5">
                <div class="flex items-start justify-between gap-2">
                  <h4 class="font-display font-bold text-sm leading-snug">${escapeHtml(lesson.title)}</h4>
                  <button type="button" onclick="toggleLabLessonDone('${escapedSkill}', ${idx})" title="Mark lesson complete" class="shrink-0 w-6 h-6 rounded-lg border flex items-center justify-center text-xs font-bold transition ${
                    checked ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-300 dark:border-slate-700 text-transparent hover:border-emerald-500"
                  }">✓</button>
                </div>
                <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${escapeHtml(lesson.summary)}</p>
                <div class="relative group">
                  <button type="button" onclick="copyLabSnippet('${safeCodeCopy}')" class="absolute top-2 right-2 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-200 opacity-80 group-hover:opacity-100 transition">Copy</button>
                  <pre class="p-3 rounded-xl bg-slate-950 text-emerald-300 text-[11px] font-mono overflow-x-auto leading-relaxed"><code>${escapeHtml(lesson.code)}</code></pre>
                </div>
              </div>
              <p class="text-[11px] text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 rounded-lg px-2.5 py-1.5"><strong>Tip:</strong> ${escapeHtml(lesson.tip)}</p>
            </div>
          `;
        }).join("")}
      </div>`;
  } else if (tab === "practice" && ext.practice) {
    tabContent = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-8 p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-500">Interactive Sandbox</span>
              <h4 class="font-display font-bold text-base mt-1">Hands-On Code Practice</h4>
            </div>
            <div class="flex gap-1.5">
              <button type="button" onclick="loadLabCodeSolution('${escapedSkill}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20">Load Solution</button>
              <button type="button" onclick="resetLabCodeDraft('${escapedSkill}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 hover:opacity-80">Reset</button>
            </div>
          </div>
          <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${escapeHtml(ext.practice.prompt)}</p>
          <textarea id="labCodeEditor" rows="10" oninput="updateLabCodeDraft('${escapedSkill}', this.value)" class="w-full p-4 rounded-xl bg-slate-950 text-emerald-300 font-mono text-xs leading-relaxed border border-slate-800 focus:outline-none focus:border-emerald-500 resize-y">${escapeHtml(codeDraft)}</textarea>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="runLabCodeCheck('${escapedSkill}')" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition">▶ Run Self-Check</button>
            <button type="button" onclick="copyLabSnippet(document.getElementById('labCodeEditor').value)" class="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold hover:opacity-80">Copy Code</button>
            ${prog.codeDone ? `<span class="text-xs font-bold text-emerald-500">✓ Practice Verified (+60 XP)</span>` : ""}
          </div>
        </div>
        <div class="lg:col-span-4 p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-3">
          <h4 class="font-display font-bold text-sm">Automated Concept Checks</h4>
          <p class="text-[11px] text-slate-500">Pass all checks to verify hands-on coding mastery and unlock 1-click gap closure.</p>
          <div class="space-y-2">
            ${ext.practice.checks.map((chk, idx) => {
              const res = codeResults[idx];
              const cls = !res
                ? "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300"
                : res.pass
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400";
              return `<div class="px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 ${cls}"><span>${escapeHtml(chk.label)}</span><span class="font-mono font-bold">${!res ? "•" : res.pass ? "PASS" : "MISS"}</span></div>`;
            }).join("")}
          </div>
        </div>
      </div>`;
  } else if (tab === "flashcards" && activeCard) {
    const isKnown = knownCards.includes(fcIdx);
    tabContent = `
      <div class="max-w-2xl mx-auto p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-violet-500/15 text-violet-500">Active Recall</span>
            <h4 class="font-display font-bold text-base mt-1">Card ${fcIdx + 1} of ${ext.flashcards.length}</h4>
          </div>
          <span class="text-xs font-semibold text-emerald-500">${knownCards.length}/${ext.flashcards.length} mastered</span>
        </div>
        <button type="button" onclick="flipLabFlashcard()" class="w-full min-h-[180px] p-6 rounded-2xl border-2 text-center transition flex flex-col items-center justify-center gap-2 ${
          state.skillLab.flashcardFlipped
            ? "border-emerald-500/50 bg-emerald-500/5"
            : "border-indigo-500/30 bg-indigo-500/5 hover:border-indigo-500"
        }">
          <span class="text-[10px] font-bold uppercase tracking-wider ${state.skillLab.flashcardFlipped ? "text-emerald-500" : "text-indigo-500"}">${state.skillLab.flashcardFlipped ? "Answer (click to flip back)" : "Question (click to reveal answer)"}</span>
          <p class="font-display text-base sm:text-lg font-semibold leading-relaxed">${escapeHtml(state.skillLab.flashcardFlipped ? activeCard.back : activeCard.front)}</p>
        </button>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-2">
            <button type="button" onclick="stepLabFlashcard('${escapedSkill}', -1)" class="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold">← Prev</button>
            <button type="button" onclick="stepLabFlashcard('${escapedSkill}', 1)" class="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold">Next →</button>
          </div>
          <button type="button" onclick="toggleLabFlashcardKnown('${escapedSkill}', ${fcIdx})" class="px-4 py-2 rounded-xl text-xs font-bold transition ${
            isKnown ? "bg-emerald-500/15 text-emerald-500" : "bg-indigo-600 hover:bg-indigo-500 text-white"
          }">${isKnown ? "✓ Marked Known (+10 XP)" : "Mark as Known"}</button>
        </div>
      </div>`;
  } else if (tab === "quiz") {
    tabContent = `
      <div class="p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-500">Graded Assessment</span>
            <h4 class="font-display font-bold text-base mt-1">${escapeHtml(activeSkill)} Quiz (Pass ≥67%)</h4>
          </div>
          <div class="flex items-center gap-2">
            ${prog.submitted ? `<span class="px-2.5 py-1 rounded-lg text-xs font-bold ${prog.quizPassed ? "bg-emerald-500/15 text-emerald-500" : "bg-rose-500/15 text-rose-500"}">${prog.correct}/${prog.quizTotal} (${prog.quizScore}%)</span>` : ""}
            <button type="button" onclick="generateBonusAiQuiz('${escapedSkill}')" class="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-violet-500/10 text-violet-600 dark:text-violet-400 hover:bg-violet-500/20">+ Bonus AI Question</button>
          </div>
        </div>
        <div class="space-y-4">
          ${curr.quiz.map((item, qIdx) => {
            const picked = answers[qIdx];
            return `
              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-2">
                <p class="text-xs font-semibold">Q${qIdx + 1}. ${escapeHtml(item.q)}</p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  ${item.options.map((opt, optIdx) => {
                    const isSel = picked === optIdx;
                    let cls = "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-400";
                    if (prog.submitted) {
                      if (optIdx === item.answer) cls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
                      else if (isSel && optIdx !== item.answer) cls = "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
                    } else if (isSel) cls = "border-indigo-600 bg-indigo-600 text-white";
                    return `<button type="button" ${prog.submitted ? "disabled" : ""} onclick="answerLabQuiz('${escapedSkill}', ${qIdx}, ${optIdx})" class="text-left px-3 py-2 rounded-lg text-[11px] font-medium border transition ${cls}">${escapeHtml(opt)}</button>`;
                  }).join("")}
                </div>
                ${prog.submitted ? `<p class="text-[11px] text-slate-500 dark:text-slate-400 pt-1"><strong>Explanation:</strong> ${escapeHtml(item.explain)}</p>` : ""}
              </div>`;
          }).join("")}
        </div>
        <div class="flex flex-wrap gap-2">
          ${!prog.submitted
            ? `<button type="button" onclick="submitLabQuiz('${escapedSkill}')" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition">Grade Quiz</button>`
            : `<button type="button" onclick="resetLabQuiz('${escapedSkill}')" class="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold transition">Retry Quiz</button>`}
        </div>
      </div>`;
  } else {
    tabContent = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-4">
          <div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-500">Hands-On Mini-Project</span>
            <h4 class="font-display font-bold text-base mt-1">${escapeHtml(curr.challenge.title)}</h4>
            <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-1">${escapeHtml(curr.challenge.brief)}</p>
          </div>
          <div class="space-y-2">
            ${ext.milestones.map((ms, idx) => {
              const checked = msDone.includes(idx);
              return `
                <button type="button" onclick="toggleLabMilestone('${escapedSkill}', ${idx})" class="w-full text-left px-3.5 py-2.5 rounded-xl border text-xs flex items-center gap-3 transition ${
                  checked ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-slate-200 dark:border-slate-800 hover:border-indigo-400"
                }">
                  <span class="w-5 h-5 shrink-0 rounded-md border flex items-center justify-center text-[10px] font-bold ${checked ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-300 dark:border-slate-700 text-transparent"}">✓</span>
                  <span>${escapeHtml(ms)}</span>
                </button>`;
            }).join("")}
          </div>
        </div>
        <div class="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between gap-4">
          <div class="space-y-3">
            <h4 class="font-display font-bold text-sm">Projected Readiness Impact</h4>
            <div class="p-4 rounded-xl bg-gradient-to-br from-indigo-500/10 to-emerald-500/10 border border-indigo-500/20 flex items-center justify-between">
              <div>
                <p class="text-[11px] text-slate-500">Current → After Closing</p>
                <p class="font-display text-xl font-bold">${m.total}% → ${projected.total}%</p>
              </div>
              <span class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-bold">+${deltaPts} pts</span>
            </div>
            <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-500">
              <strong>Auto-matching keywords:</strong> ${curr.keywords.map(k => `<code class="px-1 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 mr-1">${escapeHtml(k)}</code>`).join("")}
            </div>
            <div>
              <label class="block text-[11px] font-semibold mb-1 text-slate-600 dark:text-slate-300">Attach Proof URL <span class="font-normal text-slate-400">(optional GitHub / Colab / Cert link)</span></label>
              <input type="url" value="${escapeHtml(state.skillLab.proofUrls[activeSkill] || "")}" oninput="updateLabProofUrl('${escapedSkill}', this.value)" placeholder="https://github.com/username/repo" class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500" />
            </div>
          </div>
          <div class="space-y-2">
            <button type="button" onclick="toggleLabChallengeDone('${escapedSkill}')" class="w-full py-2.5 rounded-xl text-xs font-bold border transition ${
              prog.challengeDone ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-500" : "bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-500"
            }">${prog.challengeDone ? "✓ Mini-Project Marked Complete" : "Mark Mini-Project Complete"}</button>
            <button type="button" onclick="switchView('evidence')" class="w-full py-2 rounded-xl text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10 transition">Or upload custom proof in Evidence Hub →</button>
          </div>
        </div>
      </div>`;
  }

  return `
    <div class="space-y-5">
      <!-- Pro Header -->
      <div class="p-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 text-white shadow-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/15">Skill Mastery Lab Pro • Saved Locally</span>
          <h2 class="font-display text-2xl font-bold mt-2">Interactive Skill Mastery Lab</h2>
          <p class="text-xs text-emerald-50/90 mt-1">Learn concepts, pass the code sandbox check, drill flashcards, ace the quiz, and close skill gaps in 1 click.</p>
        </div>
        <div class="flex gap-2.5 shrink-0">
          <div class="px-3.5 py-2.5 rounded-xl bg-white/15 backdrop-blur text-center">
            <p class="text-[10px] uppercase tracking-wider text-emerald-100">Total XP</p>
            <p class="font-display text-xl font-bold">${totalXp}</p>
          </div>
          <div class="px-3.5 py-2.5 rounded-xl bg-white/15 backdrop-blur text-center">
            <p class="text-[10px] uppercase tracking-wider text-emerald-100">Readiness</p>
            <p class="font-display text-xl font-bold">${m.total}%</p>
          </div>
        </div>
      </div>

      <!-- Skill Picker Pills (Gaps First) -->
      <div class="flex flex-wrap gap-2">
        ${sortedSkills.map(sk => {
          const selected = sk === activeSkill;
          const skGap = m.gaps.includes(sk);
          const skVer = m.verifiedSet.has(sk);
          const skProg = getLabProgress(sk);
          return `
            <button type="button" onclick="selectLabSkill('${escapeHtml(sk).replace(/'/g, "\\'")}')" class="px-3 py-2 rounded-xl text-xs font-semibold border transition flex items-center gap-2 ${
              selected ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20" : "bg-white dark:bg-[#0D1322] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-indigo-400"
            }">
              <span>${escapeHtml(sk)}</span>
              ${skGap ? `<span class="px-1.5 py-0.5 rounded text-[9px] font-bold ${selected ? "bg-amber-400 text-slate-900" : "bg-amber-500/15 text-amber-500"}">GAP</span>` : ""}
              ${skVer && !skGap ? `<span class="px-1.5 py-0.5 rounded text-[9px] font-bold ${selected ? "bg-emerald-400 text-slate-900" : "bg-emerald-500/15 text-emerald-500"}">✓</span>` : ""}
              ${skProg.totalPct > 0 ? `<span class="text-[10px] opacity-75 font-mono">${skProg.totalPct}%</span>` : ""}
            </button>`;
        }).join("")}
      </div>

      <!-- Active Skill Header + Claim CTA -->
      <div class="p-5 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="font-display font-bold text-lg">${escapeHtml(activeSkill)}</h3>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/15 text-indigo-500">${prog.rank} • ${prog.xp} XP</span>
              ${isGap ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-500">Projected +${deltaPts} pts</span>` : isVerified ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-500">Verified</span>` : ""}
            </div>
            <p class="text-xs text-slate-500 mt-1">${escapeHtml(curr.tagline)}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="askPulseBotFromLab('Give me a 7-day study plan for ${escapedSkill}')" class="px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 transition">Ask PulseBot Plan</button>
            <button type="button" onclick="claimSkillMastery('${escapedSkill}')" ${canClaim ? "" : "disabled"} class="px-4 py-2 rounded-xl text-xs font-bold transition ${
              prog.claimed ? "bg-emerald-500/15 text-emerald-500 cursor-default" : canClaim ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/25" : "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
            }">${prog.claimed ? "✓ Logged as Verified Evidence" : "Log Mastery & Close Gap"}</button>
          </div>
        </div>
        <div class="space-y-1.5">
          <div class="flex justify-between text-[11px] font-semibold">
            <span class="text-slate-500">Mastery (Learn 20% • Code 25% • Cards 10% • Quiz 25% • Project 20%)</span>
            <span class="text-emerald-500 font-mono">${prog.totalPct}%</span>
          </div>
          <div class="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div class="h-full bg-gradient-to-r from-indigo-500 via-teal-500 to-emerald-500 transition-all duration-300" style="width: ${prog.totalPct}%;"></div>
          </div>
        </div>

        <!-- Tabs -->
        <div class="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          ${tabs.map(t => `
            <button type="button" onclick="setLabTab('${t.id}')" class="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              tab === t.id ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
            }">
              <span>${escapeHtml(t.label)}</span>
              <span class="text-[10px] font-mono opacity-80">${escapeHtml(t.meta)}</span>
            </button>`).join("")}
        </div>
      </div>

      <!-- Active Tab Content -->
      ${tabContent}
    </div>
  `;
}

function askPulseBotFromLab(promptText) {
  const win = document.getElementById("chatWindow");
  if (win && win.classList.contains("hidden")) toggleChat();
  sendQuickChat(promptText);
}

loadSkillLabState();

function exportReadinessMarkdown() {
  const m = computeMetrics();
  const roleLabel = CAREER_ROLES[state.targetRole]?.label || state.targetRole;
  const studentName = state.user?.name || "Student";
  const today = new Date().toISOString().slice(0, 10);
  const verifiedList = [...m.verifiedSet];
  const evLines = state.evidence.map(ev => {
    const pUrl = sanitizeProofUrl(ev.proofUrl);
    return `- **${ev.id} — ${ev.title}** (${ev.type}, ${ev.date}): ${ev.description}${pUrl ? ` [Proof](${pUrl})` : ""}`;
  }).join("\n");
  const actLines = state.actions.map(a => `- [${a.status === "Completed" ? "x" : " "}] **${a.title}** (${a.skillName} • ${a.priority} • ${a.status})`).join("\n");

  const md = [
    `# Career Readiness Summary — ${studentName}`,
    `**Target Role:** ${roleLabel}  `,
    `**Generated:** ${today}  `,
    `**Readiness Index:** **${m.total}%**`,
    ``,
    `## Score Breakdown`,
    `- Evidence Diversity (35%): **${m.evScore}%**`,
    `- Verified Role Skills (35%): **${m.skillScore}%**`,
    `- Action Plan Execution (20%): **${m.actScore}%**`,
    `- Consistency Baseline (10%): **70%**`,
    ``,
    `## Verified Skills (${verifiedList.length})`,
    verifiedList.length ? verifiedList.map(s => `- ${s}`).join("\n") : "- None yet",
    ``,
    `## Remaining Skill Gaps (${m.gaps.length})`,
    m.gaps.length ? m.gaps.map(s => `- ${s}`).join("\n") : "- None — all required role skills covered!",
    ``,
    `## Logged Evidence (${state.evidence.length})`,
    evLines || "- None logged yet",
    ``,
    `## Action Roadmap`,
    actLines || "- No action plans",
    ``,
    `*Generated by StudentPulse AI — Team Chatur AI (KIET University)*`
  ].join("\n");

  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `StudentPulse_Readiness_${today}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast("Downloaded Markdown Readiness Summary!");
}

function exportReadinessReport() {
  const m = computeMetrics();
  const roleLabel = CAREER_ROLES[state.targetRole]?.label || state.targetRole;
  const studentName = state.user?.name || "Student";
  const today = new Date().toISOString().slice(0, 10);
  const verifiedHtml = [...m.verifiedSet].map(s => `<span style="display:inline-block;padding:4px 10px;margin:3px;border-radius:999px;background:#ecfdf5;color:#047857;font-size:12px;font-weight:600;">${escapeHtml(s)}</span>`).join("") || "<em>None yet</em>";
  const gapHtml = m.gaps.map(s => `<span style="display:inline-block;padding:4px 10px;margin:3px;border-radius:999px;background:#fef3c7;color:#b45309;font-size:12px;font-weight:600;">${escapeHtml(s)}</span>`).join("") || "<em>None — all required skills covered!</em>";
  const evHtml = state.evidence.map(ev => {
    const pUrl = sanitizeProofUrl(ev.proofUrl);
    return `<tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>${escapeHtml(ev.id)}</strong><br><small>${escapeHtml(ev.type)}</small></td><td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>${escapeHtml(ev.title)}</strong><br><small style="color:#475569;">${escapeHtml(ev.description)}</small>${pUrl ? `<br><a href="${escapeHtml(pUrl)}" style="font-size:11px;color:#4f46e5;">${escapeHtml(pUrl)}</a>` : ""}</td><td style="padding:8px;border-bottom:1px solid #e2e8f0;white-space:nowrap;">${escapeHtml(ev.date)}</td></tr>`;
  }).join("");

  const win = window.open("", "_blank", "width=860,height=720");
  if (!win) {
    showToast("Please allow pop-ups to open the printable report.");
    return;
  }
  win.document.write(`<!doctype html><html><head><title>Readiness Report — ${escapeHtml(studentName)}</title>
    <style>body{font-family:system-ui,-apple-system,sans-serif;max-width:800px;margin:32px auto;padding:0 20px;color:#0f172a;line-height:1.5}
    .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:18px 0}
    .card{border:1px solid #e2e8f0;border-radius:12px;padding:12px;background:#f8fafc}
    h1{margin:0;font-size:24px}h2{font-size:15px;margin:22px 0 8px;border-bottom:1px solid #e2e8f0;padding-bottom:4px}
    table{width:100%;border-collapse:collapse;font-size:12px}@media print{.noprint{display:none}}</style></head><body>
    <div style="display:flex;justify-content:space-between;align-items:start;">
      <div><h1>${escapeHtml(studentName)}</h1><p style="margin:4px 0;color:#475569;font-size:13px;">Target Role: <strong>${escapeHtml(roleLabel)}</strong> • Generated ${today}</p></div>
      <button class="noprint" onclick="window.print()" style="padding:8px 14px;border:0;border-radius:8px;background:#4f46e5;color:#fff;font-weight:600;cursor:pointer;">Print / Save PDF</button>
    </div>
    <div class="grid">
      <div class="card"><div style="font-size:11px;color:#64748b;">Readiness Index</div><div style="font-size:24px;font-weight:800;color:#4f46e5;">${m.total}%</div></div>
      <div class="card"><div style="font-size:11px;color:#64748b;">Evidence (35%)</div><div style="font-size:20px;font-weight:700;">${m.evScore}%</div></div>
      <div class="card"><div style="font-size:11px;color:#64748b;">Skills (35%)</div><div style="font-size:20px;font-weight:700;">${m.skillScore}%</div></div>
      <div class="card"><div style="font-size:11px;color:#64748b;">Actions (20%)</div><div style="font-size:20px;font-weight:700;">${m.actScore}%</div></div>
    </div>
    <h2>Verified Skills</h2><div>${verifiedHtml}</div>
    <h2>Remaining Skill Gaps</h2><div>${gapHtml}</div>
    <h2>Logged Evidence &amp; Proof</h2><table><thead><tr><th align="left" style="padding:8px;border-bottom:2px solid #cbd5e1;">ID</th><th align="left" style="padding:8px;border-bottom:2px solid #cbd5e1;">Artifact &amp; Proof</th><th align="left" style="padding:8px;border-bottom:2px solid #cbd5e1;">Date</th></tr></thead><tbody>${evHtml}</tbody></table>
    <p style="margin-top:28px;font-size:11px;color:#64748b;text-align:center;">StudentPulse AI — Team Chatur AI (KIET University) • Formative Readiness Summary</p>
    </body></html>`);
  win.document.close();
}

function renderReadinessView() {
  const m = computeMetrics();
  return `
    <div class="space-y-6">
      <div class="p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-500">Stage 05</span>
            <h3 class="font-display font-bold text-base mt-1">Readiness Pulse &amp; Trajectory</h3>
            <p class="text-xs text-slate-500">Formative learning score—not an automated hiring judgment</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="exportReadinessMarkdown()" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition">Download .md Summary</button>
            <button type="button" onclick="exportReadinessReport()" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition">Print / Save PDF Report</button>
            <span class="font-display text-2xl font-extrabold text-indigo-500 ml-1">${m.total}%</span>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800"><p class="text-xs text-slate-500">Evidence Weight (35%)</p><p class="font-display text-xl font-bold mt-1">${m.evScore}%</p></div>
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800"><p class="text-xs text-slate-500">Skill Coverage Weight (35%)</p><p class="font-display text-xl font-bold mt-1">${m.skillScore}%</p></div>
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800"><p class="text-xs text-slate-500">Action Progress Weight (20%)</p><p class="font-display text-xl font-bold mt-1">${m.actScore}%</p></div>
        </div>
        <div class="pt-2">
          <p class="text-xs font-semibold mb-2">Recent Snapshot History</p>
          <div class="flex flex-wrap gap-2">${state.history.map(h => `<span class="px-3 py-1.5 rounded-xl text-xs font-mono bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">${escapeHtml(h.label)}: ${h.score}%</span>`).join("")}</div>
        </div>
      </div>
      ${renderCertificateGeneratorSection(m)}
    </div>
  `;
}

function renderCertificateGeneratorSection(metrics) {
  const defaultName = state.user?.name || "Pranjal Prakhar";
  const defaultRoll = state.user?.roll || "2628MCA0136";
  const roleTitle = CAREER_ROLES[state.targetRole]?.label || "Python & AI Developer";
  return `
    <div class="p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-4">
      <div>
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-500">Real-Time Credential</span>
        <h3 class="font-display font-bold text-base mt-1">Readiness &amp; Skill Evidence Certificate Generator</h3>
        <p class="text-xs text-slate-500">Issue a live summary credential and download a standalone HTML certificate</p>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-semibold mb-1">Recipient Name</label>
          <input id="certRecipientInput" type="text" value="${escapeHtml(defaultName)}" class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1">Roll / Student ID</label>
          <input id="certRollInput" type="text" value="${escapeHtml(defaultRoll)}" class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
        </div>
      </div>
      <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div class="text-xs">
          <p class="font-bold text-indigo-500">Track: ${escapeHtml(roleTitle)}</p>
          <p class="text-slate-500 mt-0.5">Readiness Index: <strong>${metrics.total}%</strong> • Verified Skills: <strong>${metrics.verifiedSet.size}</strong></p>
        </div>
        <button onclick="issueAndSaveCertificate()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shrink-0">Issue &amp; Download Certificate</button>
      </div>
    </div>
  `;
}

async function issueAndSaveCertificate() {
  const m = computeMetrics();
  const recipient = (document.getElementById("certRecipientInput")?.value || state.user?.name || "Pranjal Prakhar").trim();
  const roll = (document.getElementById("certRollInput")?.value || state.user?.roll || "2628MCA0136").trim();
  const roleTitle = CAREER_ROLES[state.targetRole]?.label || "Python & AI Developer";
  const cert = {
    certId: `SP-CERT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    recipient, roll, roleTitle, score: m.total, verifiedCount: m.verifiedSet.size,
    issuedAt: new Date().toISOString().slice(0, 10)
  };
  const downloaded = await downloadCertificatePdf(cert);
  if (!downloaded) return;
  state.certificates.unshift(cert);
  saveUserWorkspace();
  updateBadges();
  logApi("POST", "/api/certificates", 201, `Issued ${cert.certId} for ${recipient}`);
  renderCurrentView();
  showToast(`Issued & downloaded certificate ${cert.certId}!`);
}

async function downloadCertificatePdf(cert) {
  try {
    const response = await fetch("/api/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cert)
    });
    if (!response.ok) throw new Error("Certificate PDF could not be generated");
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement("a");
    link.href = url;
    link.download = `${cert.certId}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch (error) {
    showToast(error.message || "Certificate PDF generation failed.");
    return false;
  }
}

function downloadCertificateHtml(cert) {
  const htmlContent = [
    '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" />',
    `<title>${escapeHtml(cert.certId)} — StudentPulse AI</title>`,
    '<style>body{font-family:Arial,sans-serif;background:#0b101d;color:#f8fafc;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;padding:24px;}.card{max-width:680px;width:100%;background:#111827;border:2px solid #6366f1;border-radius:18px;padding:36px;text-align:center;}.badge{display:inline-block;padding:6px 14px;border-radius:999px;background:rgba(99,102,241,0.2);color:#a5b4fc;font-size:12px;font-weight:bold;}h1{margin:18px 0 6px;font-size:28px;}.name{font-size:24px;color:#34d399;font-weight:bold;margin:14px 0;}.meta{color:#cbd5e1;font-size:14px;line-height:1.7;}.id{margin-top:20px;font-family:monospace;font-size:12px;color:#94a3b8;}</style></head><body>',
    '<div class="card"><span class="badge">StudentPulse AI • Chatur AI</span><h1>Formative Career Readiness Certificate</h1>',
    '<p class="meta">Awarded to</p>',
    `<div class="name">${escapeHtml(cert.recipient)} (${escapeHtml(cert.roll)})</div>`,
    `<p class="meta">Target Track: <strong>${escapeHtml(cert.roleTitle)}</strong><br/>Readiness Index: <strong>${cert.score}%</strong> • Verified Skills: <strong>${cert.verifiedCount}</strong> • Issued: <strong>${escapeHtml(cert.issuedAt)}</strong></p>`,
    `<div class="id">Credential ID: ${escapeHtml(cert.certId)}</div></div></body></html>`
  ].join("");
  const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${cert.certId}.html`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function renderOpportunitiesView() {
  const m = computeMetrics();
  const loc = state.locationContext;
  const isAllIndia = /all india|pan-india|india/i.test(loc.label) && !/bihar|mumbai|pune|chennai|kolkata|ahmedabad|jaipur|patna|darbhanga/i.test(loc.label);
  const effectiveRadius = isAllIndia ? 5000 : loc.radiusKm;

  const enriched = state.nearbyOpportunities
    .map(job => {
      const distKm = job.mode === "Remote" ? 0 : haversineKm(loc.lat, loc.lon, job.lat, job.lon);
      const matched = job.skills.filter(s => m.activeSet.has(s));
      const missing = job.skills.filter(s => !m.activeSet.has(s));
      const matchPct = job.skills.length ? Math.round((matched.length / job.skills.length) * 100) : 0;
      return { ...job, distKm, matched, missing, matchPct };
    })
    .filter(job => job.mode === "Remote" || isAllIndia || job.distKm <= effectiveRadius)
    .sort((a, b) => b.matchPct - a.matchPct || a.distKm - b.distKm);

  return `
    <div class="p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-5">
      <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-500">All-India &amp; Location-Aware Matches</span>
          <h2 class="font-display text-xl font-bold mt-1">Nearby &amp; All-India Job Opportunities</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Active Location: <strong class="text-indigo-500">${escapeHtml(loc.label)}</strong> • Scope: <strong>${isAllIndia ? "All India + Remote" : `${loc.radiusKm} km + Remote`}</strong></p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button onclick="fetchRealTimeGoogleJobs()" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md transition">${state.isFetchingGoogleJobs ? "Fetching Google Jobs..." : "Fetch Live Google Jobs"}</button>
          <button onclick="selectPresetLocation('All India (Pan-India + Remote)')" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold">All India</button>
          <button onclick="selectPresetLocation('Patna, Bihar')" class="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold">Patna, Bihar</button>
          <select onchange="state.locationContext.radiusKm = Number(this.value); renderCurrentView();" class="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <option value="80" ${loc.radiusKm === 80 ? 'selected' : ''}>Within 80 km</option>
            <option value="130" ${loc.radiusKm === 130 ? 'selected' : ''}>Within 130 km</option>
            <option value="500" ${loc.radiusKm === 500 ? 'selected' : ''}>Within 500 km</option>
            <option value="5000" ${loc.radiusKm === 5000 ? 'selected' : ''}>All India (5000 km)</option>
          </select>
          <button onclick="detectLiveUserLocation()" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20">Use Live Location</button>
        </div>
      </div>

      <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row md:items-end gap-3">
        <div class="flex-1">
          <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">All-India City / Region Preset</label>
          <select onchange="selectPresetLocation(this.value)" class="w-full px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            ${state.presetLocations.map(p => `<option value="${escapeHtml(p.label)}" ${loc.label === p.label ? 'selected' : ''}>${escapeHtml(p.label)}</option>`).join("")}
          </select>
        </div>
        <form onsubmit="applyManualLocation(event)" class="flex-[1.4] flex gap-2">
          <div class="flex-1">
            <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Custom City / State / All India</label>
            <input id="manualLocationInput" type="text" value="${escapeHtml(loc.label)}" placeholder="e.g., All India, Patna, Mumbai, Pune..." class="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800" />
          </div>
          <button type="submit" class="self-end px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shrink-0">Set Location</button>
        </form>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${state.liveGoogleJobs.length ? state.liveGoogleJobs.map(gJob => {
          const matched = (gJob.skills || []).filter(s => m.activeSet.has(s));
          const matchPct = (gJob.skills && gJob.skills.length) ? Math.round((matched.length / gJob.skills.length) * 100) : 70;
          return `
            <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-indigo-500/30 flex flex-col justify-between gap-4">
              <div class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-indigo-500/15 text-indigo-500">Google Live • ${escapeHtml(gJob.city || loc.label)}</span>
                  <span class="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 text-emerald-500">${matchPct}% Skill Fit</span>
                </div>
                <h3 class="font-display font-bold text-base">${escapeHtml(gJob.title)}</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(gJob.company || "Hiring via Google Search")} • <strong class="text-emerald-500">${escapeHtml(gJob.compensation || "See Listing")}</strong></p>
                <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${escapeHtml(gJob.summary || "")}</p>
                <div class="pt-1 flex flex-wrap gap-1.5">
                  ${(gJob.skills || ["Python Programming", "REST APIs & Backend"]).map(sk => {
                    const hasIt = m.activeSet.has(sk);
                    return `<span class="px-2 py-0.5 rounded text-[10px] font-semibold ${hasIt ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}">${hasIt ? '✓ ' : '+ '}${escapeHtml(sk)}</span>`;
                  }).join("")}
                </div>
              </div>
              <div class="flex items-center justify-between pt-3 border-t border-slate-200/70 dark:border-slate-800">
                <span class="text-[11px] font-mono text-slate-400">${escapeHtml(gJob.sourceTitle || "Google Grounded")}</span>
                <a href="${escapeHtml(gJob.url || `https://www.google.com/search?q=${encodeURIComponent((gJob.title || '') + ' ' + (gJob.city || loc.label) + ' jobs')}`)}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition">Open Listing ↗</a>
              </div>
            </div>
          `;
        }).join("") : enriched.map(job => `
          <div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between gap-4">
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-indigo-500/15 text-indigo-500">${escapeHtml(job.city)} • ${job.mode === "Remote" ? "Remote" : `${job.distKm} km away`}</span>
                <span class="px-2.5 py-0.5 rounded-md text-[10px] font-bold ${job.matchPct >= 75 ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'}">${job.matchPct}% Skill Fit</span>
              </div>
              <h3 class="font-display font-bold text-base">${escapeHtml(job.title)}</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(job.company)} • <strong class="text-emerald-500">${escapeHtml(job.stipend)}</strong></p>
              <div class="pt-1 flex flex-wrap gap-1.5">
                ${job.skills.map(sk => {
                  const hasIt = m.activeSet.has(sk);
                  return `<span class="px-2 py-0.5 rounded text-[10px] font-semibold ${hasIt ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}">${hasIt ? '✓ ' : '+ '}${escapeHtml(sk)}</span>`;
                }).join("")}
              </div>
            </div>
            <div class="flex items-center justify-between pt-3 border-t border-slate-200/70 dark:border-slate-800">
              <span class="text-[11px] text-slate-500">${job.missing.length ? `Gap to close: ${escapeHtml(job.missing[0])}` : "All required skills mapped"}</span>
              <a href="https://www.google.com/search?q=${encodeURIComponent(job.query)}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition">Explore Openings ↗</a>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

async function fetchRealTimeGoogleJobs() {
  if (state.isFetchingGoogleJobs) return;
  state.isFetchingGoogleJobs = true;
  renderCurrentView();
  showToast("Fetching real-time job openings via Google Search...");

  const locLabel = state.locationContext.label || "All India";
  const roleLabel = CAREER_ROLES[state.targetRole]?.label || "Python & AI Developer";
  const promptText = `Search Google for real-time ${roleLabel} and software/AI/full-stack jobs or internships in ${locLabel}, India. Return ONLY a valid JSON array of up to 6 items with keys: title, company, city, compensation, summary, skills (array of 2-3 matching skills from ["Python Programming","SQL & Databases","Data Structures & Algorithms","AI & Machine Learning","REST APIs & Backend","Web Frontend (HTML/CSS/JS)","Git & Version Control"]). Do NOT include listings located in Delhi NCR, Gurugram, Hyderabad, or Bengaluru.`;
  const sysText = "You are a job search grounding assistant. Use Google Search results to extract real job/internship openings and output a clean JSON array without markdown fences when possible.";

  const isLocalServer = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  let parsedJobs = [];
  let sources = [];

  if (!isLocalServer) {
    state.isFetchingGoogleJobs = false;
    renderCurrentView();
    showToast("Live Google Job Search requires running the local Express server (npm start) with GEMINI_API_KEY in .env.");
    return;
  }

  try {
    const resp = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: promptText, systemInstruction: sysText, useSearch: true })
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const candidate = data?.raw?.candidates?.[0];
    const rawText = candidate?.content?.parts?.[0]?.text || data?.text || "";
    const attributions = candidate?.groundingMetadata?.groundingAttributions || [];
    sources = attributions.map(a => ({ uri: a.web?.uri, title: a.web?.title })).filter(s => s.uri && s.title);

    const jsonMatch = rawText.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const arr = JSON.parse(jsonMatch[0]);
      if (Array.isArray(arr) && arr.length > 0) {
        parsedJobs = arr
          .filter(item => item && item.title && !/delhi|ncr|gurugram|gurgaon|hyderabad|bengaluru|bangalore/i.test(`${item.city || ""} ${item.title || ""}`))
          .slice(0, 6)
          .map((item, idx) => ({
            title: String(item.title),
            company: String(item.company || "Verified Employer"),
            city: String(item.city || locLabel),
            compensation: String(item.compensation || "See Listing"),
            summary: String(item.summary || "Live job opening grounded via Google Search."),
            skills: Array.isArray(item.skills) && item.skills.length ? item.skills : ["Python Programming", "REST APIs & Backend"],
            sourceTitle: sources[idx]?.title || "Google Search",
            url: sources[idx]?.uri || `https://www.google.com/search?q=${encodeURIComponent(`${item.title} ${item.city || locLabel} India`)}`
          }));
      }
    }
  } catch (_err) {}

  if (!parsedJobs.length && sources.length) {
    parsedJobs = sources.slice(0, 5).map(src => ({
      title: src.title, company: "Google Search Listing", city: locLabel, compensation: "Openings Available",
      summary: `Live search result for ${roleLabel} in ${locLabel}.`,
      skills: ["Python Programming", "REST APIs & Backend", "Git & Version Control"],
      sourceTitle: src.title, url: src.uri
    }));
  }

  state.liveGoogleJobs = parsedJobs.length ? parsedJobs : state.liveGoogleJobs;
  state.isFetchingGoogleJobs = false;
  logApi("GET", `/api/opportunities/google?location=${encodeURIComponent(locLabel)}`, 200, parsedJobs.length ? `Fetched ${parsedJobs.length} live job(s)` : "Kept cached grounded jobs");
  renderCurrentView();
  showToast(parsedJobs.length ? `Fetched ${parsedJobs.length} real-time job listings.` : "Showing verified cached job openings.");
}

function renderProfileView() {
  const m = computeMetrics();
  const nameVal = state.user?.name || "Pranjal Prakhar";
  const rollVal = state.user?.roll || "2628MCA0136";
  const emailVal = state.user?.email || "pranjal.2628mca0136@kiet.edu";
  const profilePhoto = String(state.profile.photo || "");
  const avatar = /^data:image\/(png|jpe?g|webp);base64,/i.test(profilePhoto)
    ? `<img src="${escapeHtml(profilePhoto)}" alt="${escapeHtml(nameVal)} profile photo" class="w-full h-full object-cover" />`
    : escapeHtml(nameVal.split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase());
  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div class="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-5 h-fit">
        <div class="flex items-center gap-4">
          <div class="w-14 h-14 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-emerald-500 text-white font-display font-extrabold text-lg flex items-center justify-center shadow-lg">${avatar}</div>
          <div>
            <h3 class="font-display font-bold text-lg">${escapeHtml(nameVal)}</h3>
            <p class="text-xs font-mono text-indigo-500">${escapeHtml(rollVal)} • KIET University</p>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">${escapeHtml(emailVal)}</p>
          </div>
        </div>
        <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${escapeHtml(state.profile.bio)}</p>
        <div class="space-y-2 pt-1">
          <a href="${escapeHtml(state.profile.linkedin)}" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/25 text-sky-600 dark:text-sky-300 text-xs font-semibold"><span>LinkedIn Profile</span><span class="font-mono text-[10px]">Open ↗</span></a>
          <a href="${escapeHtml(state.profile.github)}" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold"><span>GitHub Repositories</span><span class="font-mono text-[10px] text-indigo-500">Open ↗</span></a>
          <a href="${escapeHtml(state.profile.portfolio)}" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-300 text-xs font-semibold"><span>Portfolio &amp; Projects</span><span class="font-mono text-[10px]">Open ↗</span></a>
        </div>
        <form onsubmit="saveStudentProfile(event)" class="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Update Profile &amp; Links</p>
          <div>
            <label class="block text-xs font-semibold mb-1">Profile Photo</label>
            <input id="profPhoto" type="file" accept="image/png,image/jpeg,image/webp" onchange="handleProfilePhotoUpload(event)" class="block w-full text-xs text-slate-500 file:mr-3 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:bg-indigo-500/10 file:text-indigo-600 file:font-semibold" />
            <div class="mt-1 flex items-center gap-2 text-[10px] text-slate-400"><span>PNG, JPG, or WebP (max 2 MB)</span>${profilePhoto ? '<button type="button" onclick="removeProfilePhoto()" class="text-rose-500 font-semibold">Remove photo</button>' : ''}</div>
          </div>
          <input id="profLinkedin" type="url" value="${escapeHtml(state.profile.linkedin)}" class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
          <input id="profGithub" type="url" value="${escapeHtml(state.profile.github)}" class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
          <input id="profPortfolio" type="url" value="${escapeHtml(state.profile.portfolio)}" class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
          <textarea id="profBio" rows="3" class="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">${escapeHtml(state.profile.bio)}</textarea>
          <button type="submit" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">Save Profile</button>
        </form>
      </div>
      <div class="lg:col-span-7 space-y-6">
        <div class="p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-4">
          <div class="flex items-center justify-between">
            <div><h3 class="font-display font-bold text-base">My Generated Certificates (${state.certificates.length})</h3><p class="text-xs text-slate-500">Access or download your credentials anytime</p></div>
            <button onclick="issueAndSaveCertificate()" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold">+ Generate New</button>
          </div>
          <div class="space-y-3">
            ${state.certificates.map((c, idx) => `
              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <span class="font-mono text-xs font-bold text-indigo-500">${escapeHtml(c.certId)}</span>
                  <span class="ml-2 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-500">${c.score}% Readiness</span>
                  <p class="font-bold text-sm mt-1">${escapeHtml(c.recipient)} — ${escapeHtml(c.roleTitle)}</p>
                  <p class="text-[11px] text-slate-500">Roll: ${escapeHtml(c.roll)} • Issued: ${escapeHtml(c.issuedAt)} • Verified Skills: ${c.verifiedCount}</p>
                </div>
                <button onclick="downloadCertificatePdf(state.certificates[${idx}])" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shrink-0">Download PDF</button>
              </div>
            `).join("")}
          </div>
        </div>
        ${renderCertificateGeneratorSection(m)}
      </div>
    </div>
  `;
}

function handleProfilePhotoUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
    event.target.value = "";
    showToast("Choose a PNG, JPG, or WebP image smaller than 2 MB.");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    state.profile.photo = String(reader.result || "");
    saveUserWorkspace();
    syncUserAvatar();
    logApi("PATCH", "/api/profile/photo", 200, "Updated student profile photo in this browser");
    renderCurrentView();
    showToast("Profile photo updated!");
  };
  reader.readAsDataURL(file);
}

function removeProfilePhoto() {
  state.profile.photo = "";
  saveUserWorkspace();
  syncUserAvatar();
  renderCurrentView();
  showToast("Profile photo removed.");
}

function saveStudentProfile(e) {
  e.preventDefault();
  state.profile.linkedin = document.getElementById("profLinkedin").value.trim() || state.profile.linkedin;
  state.profile.github = document.getElementById("profGithub").value.trim() || state.profile.github;
  state.profile.portfolio = document.getElementById("profPortfolio").value.trim() || state.profile.portfolio;
  state.profile.bio = document.getElementById("profBio").value.trim() || state.profile.bio;
  saveUserWorkspace();
  logApi("PATCH", "/api/profile", 200, "Updated student LinkedIn, GitHub & bio");
  renderCurrentView();
  showToast("Student profile and links updated!");
}

function selectPresetLocation(labelText) {
  const found = state.presetLocations.find(p => p.label === labelText);
  if (!found) return;
  state.locationContext.label = found.label;
  state.locationContext.lat = found.lat;
  state.locationContext.lon = found.lon;
  state.locationContext.mode = "manual";
  logApi("GET", `/api/opportunities/nearby?location=${encodeURIComponent(found.label)}`, 200, `Set manual location to ${found.label}`);
  renderCurrentView();
  showToast(`Location set to ${found.label}.`);
}

function applyManualLocation(e) {
  e.preventDefault();
  const raw = (document.getElementById("manualLocationInput")?.value || "").trim();
  if (!raw) return;
  const lower = raw.toLowerCase();
  const known = state.presetLocations.find(p => p.label.toLowerCase().includes(lower) || lower.includes(p.label.split(",")[0].toLowerCase()));
  state.locationContext.label = raw;
  if (known) { state.locationContext.lat = known.lat; state.locationContext.lon = known.lon; }
  state.locationContext.mode = "manual";
  logApi("GET", `/api/opportunities/nearby?location=${encodeURIComponent(raw)}`, 200, `Applied manual location: ${raw}`);
  renderCurrentView();
  showToast(`Showing job matches for ${raw}.`);
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = deg => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function detectLiveUserLocation() {
  const fallback = (msg) => {
    state.locationContext.lat = 22.5937; state.locationContext.lon = 78.9629;
    state.locationContext.label = "All India (Fallback)"; state.locationContext.mode = "approx";
    logApi("GET", "/api/opportunities/nearby", 200, msg);
    renderCurrentView(); showToast(msg);
  };
  if (!navigator.geolocation) { fallback("Geolocation unavailable; using All India fallback."); return; }
  showToast("Requesting live GPS location...");
  navigator.geolocation.getCurrentPosition(
    pos => {
      state.locationContext.lat = pos.coords.latitude;
      state.locationContext.lon = pos.coords.longitude;
      state.locationContext.label = `Live GPS (${pos.coords.latitude.toFixed(3)}°N, ${pos.coords.longitude.toFixed(3)}°E)`;
      state.locationContext.mode = "gps";
      renderCurrentView(); showToast(`Live location updated: ${state.locationContext.label}`);
    },
    () => fallback("Location permission blocked or timed out; using All India fallback."),
    { enableHighAccuracy: true, timeout: 6000 }
  );
}

function renderArchitectureView() {
  const team = [
    { name: "Pranjal Prakhar", roll: "2628MCA0136", role: "Hybrid AI & Full-Stack Developer" },
    { name: "Nimisha Upadhyay", roll: "2628MCA0009", role: "Frontend UX & Visual Analytics Developer" },
    { name: "Naveen Kumar", roll: "2628MCA0200", role: "Python FastAPI & Database Developer" },
    { name: "Kajal Kumari", roll: "2628MCA0268", role: "AI Taxonomy & Quality Validation Developer" }
  ];
  const tiers = [
    { id: 1, title: "Tier 01: Presentation & Mentor Layer", stack: "HTML5 • Tailwind CSS • Space Grotesk • PulseBot AI", desc: "Responsive dark/light interface with PII sanitization, human-in-the-loop skill verification controls, and interactive readiness visualizations." },
    { id: 2, title: "Tier 02: Python FastAPI & Hybrid AI Engine", stack: "Python 3.11 • FastAPI • Pydantic • Gemini + Rule Guard", desc: "RESTful API service enforcing strict 8-skill taxonomy schema validation with deterministic keyword fallback when offline." },
    { id: 3, title: "Tier 03: Persistence & Governance Layer", stack: "SQLite / Cloud Firestore • Audit Logs • Privacy Minimizer", desc: "Stores verified evidence artifacts, explainable evidence_basis links, action roadmaps, and historical readiness snapshots." }
  ];
  return `
    <div class="p-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xl">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/15">Developed by Chatur AI</span>
          <h2 class="font-display text-2xl font-bold mt-2">Team ChaturAI &amp; Three-Layer Architecture</h2>
          <p class="text-xs text-indigo-100 mt-1">Department of Computer Applications (MCA) • KIET University</p>
        </div>
        <div class="p-3.5 rounded-xl bg-white/10 border border-white/20 text-xs">
          <p class="font-bold text-emerald-300 uppercase text-[10px] tracking-wider">Faculty Mentorship</p>
          <p class="font-semibold mt-0.5">Ms. Mahima Tayal &amp; Mr. Aravind Reddy</p>
        </div>
      </div>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      ${team.map(member => `<div class="p-5 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 hover:border-indigo-500 transition"><h4 class="font-display font-bold text-sm">${escapeHtml(member.name)}</h4><p class="text-[11px] font-mono text-indigo-500 mt-0.5">${escapeHtml(member.roll)}</p><p class="text-xs text-slate-500 dark:text-slate-400 mt-2">${escapeHtml(member.role)}</p></div>`).join("")}
    </div>
    <div class="p-6 rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div><h3 class="font-display font-bold text-base">Three-Layer System &amp; Hybrid AI Architecture</h3><p class="text-xs text-slate-500">Click any architectural tier to inspect data flow responsibilities</p></div>
        <button onclick="simulatePacketFlow()" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold">Simulate Live Packet Flow</button>
      </div>
      <div id="packetStatusBanner" class="hidden p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-xs font-mono text-indigo-500"></div>
      <div class="space-y-3">
        ${tiers.map(t => `<div onclick="state.activeArchTier = ${t.id}; renderCurrentView();" class="p-4 rounded-xl border cursor-pointer transition ${state.activeArchTier === t.id ? 'bg-indigo-500/10 border-indigo-500' : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800'}"><div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"><h4 class="font-display font-bold text-sm">${t.title}</h4><span class="text-[11px] font-mono text-emerald-500">${t.stack}</span></div><p class="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">${t.desc}</p></div>`).join("")}
      </div>
    </div>
  `;
}

function simulatePacketFlow() {
  const banner = document.getElementById("packetStatusBanner");
  if (!banner) return;
  banner.classList.remove("hidden");
  [
    "1/3 [Tier 01 UI] Sanitizing PII & dispatching POST /api/evidence payload...",
    "2/3 [Tier 02 FastAPI + Gemini] Validating extracted skills against 8-skill taxonomy...",
    "3/3 [Tier 03 SQLite] Persisting verified evidence & updating Readiness Index!"
  ].forEach((msg, idx) => {
    setTimeout(() => { banner.textContent = msg; state.activeArchTier = idx + 1; }, idx * 700);
  });
  logApi("POST", "/api/skills/analyse", 200, "Simulated end-to-end 3-layer packet trace");
}

const CHAT_STORAGE_KEY = "sp_pulsebot_history_v2";
let chatHistory = [];
let isSendingChat = false;
let chatExpanded = false;
let activeChatQuiz = null;
let chatRecognition = null;

function loadChatHistory() {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) chatHistory = parsed.slice(-30);
    }
  } catch (_e) {
    chatHistory = [];
  }
}

function saveChatHistory() {
  try {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatHistory.slice(-30)));
  } catch (_e) {}
}

function formatChatHtml(rawText) {
  const safe = escapeHtml(String(rawText || ""));
  const blocks = [];
  const withPlaceholders = safe.replace(/```[\w-]*\n?([\s\S]*?)```/g, (_m, code) => {
    const idx = blocks.length;
    blocks.push(`<pre class="my-1.5 p-2.5 rounded-lg bg-slate-950 text-emerald-300 text-[10px] font-mono overflow-x-auto leading-relaxed"><code>${code.trim()}</code></pre>`);
    return `@@CODEBLOCK_${idx}@@`;
  });
  let formatted = withPlaceholders
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-[10.5px]">$1</code>')
    .replace(/\n/g, "<br>");
  blocks.forEach((b, idx) => {
    formatted = formatted.replace(`@@CODEBLOCK_${idx}@@`, b);
  });
  return formatted;
}

function appendChatBubble(role, text, options = {}) {
  const { extraId = "", badge = "", actions = [] } = options;
  const box = document.getElementById("chatMessages");
  if (!box) return null;
  const wrapper = document.createElement("div");
  if (extraId) wrapper.id = extraId;
  if (role === "user") {
    wrapper.className = "p-3 rounded-xl bg-indigo-600 text-white ml-8 shadow-sm";
    wrapper.innerHTML = `<p class="leading-relaxed">${formatChatHtml(text)}</p>`;
  } else {
    wrapper.className = "p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 mr-4 shadow-sm";
    const badgeHtml = badge ? `<span class="ml-1.5 text-[9px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">${escapeHtml(badge)}</span>` : "";
    const actionsHtml = actions.length
      ? `<div class="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5">${actions.map(a => `<button type="button" onclick="handleChatAction('${escapeHtml(a.type)}','${escapeHtml(String(a.value || "")).replace(/'/g, "\\'")}')" class="px-2 py-1 rounded-lg text-[10px] font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 transition">${escapeHtml(a.label)}</button>`).join("")}</div>`
      : "";
    wrapper.innerHTML = `<p class="font-semibold text-indigo-500 mb-1 flex items-center">PulseBot AI${badgeHtml}</p><div class="text-slate-600 dark:text-slate-300 leading-relaxed">${formatChatHtml(text)}</div>${actionsHtml}`;
  }
  box.appendChild(wrapper);
  box.scrollTop = box.scrollHeight;
  return wrapper;
}

function handleChatAction(type, value) {
  if (type === "view") {
    switchView(value);
  } else if (type === "lab") {
    state.skillLab.selectedSkill = value;
    switchView("skill_lab");
  } else if (type === "prompt") {
    sendQuickChat(value);
  }
}

function renderChatHistoryIntoDom() {
  const box = document.getElementById("chatMessages");
  if (!box) return;
  box.innerHTML = "";
  const m = computeMetrics();
  if (!chatHistory.length) {
    appendChatBubble(
      "assistant",
      `Hello! I'm **PulseBot AI Pro** — strictly grounded in your **${CAREER_ROLES[state.targetRole]?.label || "target role"}** workspace (**${m.total}%** Readiness Index, **${m.gaps.length}** gap(s)).\nTry asking for a **7-day study plan**, a **what-if score simulation**, a **role comparison**, or **"quiz me on DSA"**.`,
      {
        badge: "Grounded",
        actions: m.gaps.length
          ? [{ label: `Open Lab: ${m.gaps[0]} →`, type: "lab", value: m.gaps[0] }]
          : [{ label: "Open Skill Mastery Lab →", type: "view", value: "skill_lab" }]
      }
    );
    return;
  }
  chatHistory.forEach(item => {
    appendChatBubble(item.role === "User" ? "user" : "assistant", item.text, {
      badge: item.badge || "",
      actions: Array.isArray(item.actions) ? item.actions : []
    });
  });
}

function updateChatQuickChips() {
  const container = document.getElementById("chatQuickChips");
  if (!container) return;
  const m = computeMetrics();
  const topGap = m.gaps[0];
  const chips = topGap
    ? [
        { label: `Study Plan: ${topGap.split(" ")[0]}`, prompt: `Give me a 7-day study plan for ${topGap}`, cls: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" },
        { label: `Quiz: ${topGap.split(" ")[0]}`, prompt: `Quiz me on ${topGap}`, cls: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
        { label: "What-If Score", prompt: `What if I close ${topGap}?`, cls: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
        { label: "Compare Roles", prompt: "Compare my readiness across all roles", cls: "bg-violet-500/10 text-violet-600 dark:text-violet-400" }
      ]
    : [
        { label: "Compare Roles", prompt: "Compare my readiness across all roles", cls: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" },
        { label: "Quiz: Python", prompt: "Quiz me on Python Programming", cls: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
        { label: "Interview Tip", prompt: "Give me an interview tip from my logged evidence", cls: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
        { label: "Score Formula", prompt: "How is my Readiness Index calculated?", cls: "bg-amber-500/10 text-amber-600 dark:text-amber-400" }
      ];
  container.innerHTML = chips.map(c =>
    `<button type="button" onclick="sendQuickChat('${escapeHtml(c.prompt).replace(/'/g, "\\'")}')" class="shrink-0 px-2.5 py-1 rounded-lg text-[10px] font-semibold ${c.cls} hover:opacity-80 transition">${escapeHtml(c.label)}</button>`
  ).join("");
}

function toggleChatExpand() {
  const win = document.getElementById("chatWindow");
  const msgs = document.getElementById("chatMessages");
  if (!win || !msgs) return;
  chatExpanded = !chatExpanded;
  if (chatExpanded) {
    win.classList.remove("sm:w-[400px]");
    win.classList.add("sm:w-[580px]");
    msgs.classList.remove("h-80");
    msgs.classList.add("h-[430px]");
  } else {
    win.classList.remove("sm:w-[580px]");
    win.classList.add("sm:w-[400px]");
    msgs.classList.remove("h-[430px]");
    msgs.classList.add("h-80");
  }
}

function clearChatHistory() {
  chatHistory = [];
  activeChatQuiz = null;
  saveChatHistory();
  renderChatHistoryIntoDom();
  updateChatQuickChips();
  showToast("PulseBot chat cleared.");
}

function copyChatTranscript() {
  if (!chatHistory.length) {
    showToast("No chat messages to copy yet.");
    return;
  }
  const transcript = chatHistory.map(m => `${m.role}: ${m.text}`).join("\n\n");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(transcript).then(() => showToast("Chat transcript copied!"));
  } else {
    showToast("Clipboard API not available in this browser.");
  }
}

function toggleChatVoice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    showToast("Voice input isn't supported in this browser.");
    return;
  }
  const micBtn = document.getElementById("chatMicBtn");
  if (chatRecognition) {
    chatRecognition.stop();
    chatRecognition = null;
    if (micBtn) micBtn.classList.remove("ring-2", "ring-rose-500", "text-rose-500");
    return;
  }
  chatRecognition = new SR();
  chatRecognition.lang = "en-IN";
  chatRecognition.interimResults = false;
  chatRecognition.maxAlternatives = 1;
  if (micBtn) micBtn.classList.add("ring-2", "ring-rose-500", "text-rose-500");
  chatRecognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || "";
    const input = document.getElementById("chatInput");
    if (input && transcript) {
      input.value = transcript;
      input.focus();
    }
  };
  chatRecognition.onerror = () => showToast("Could not capture voice input.");
  chatRecognition.onend = () => {
    chatRecognition = null;
    if (micBtn) micBtn.classList.remove("ring-2", "ring-rose-500", "text-rose-500");
  };
  chatRecognition.start();
}

function computeRoleReadiness(roleKey) {
  const roleObj = CAREER_ROLES[roleKey];
  if (!roleObj) return null;
  const required = roleObj.skills;
  const activeMappings = state.mappings.filter(mp => mp.status !== "rejected");
  const verifiedSet = new Set(activeMappings.filter(mp => mp.status === "verified").map(mp => mp.skillName));
  const activeSet = new Set(activeMappings.map(mp => mp.skillName));
  const distinctTypes = new Set(state.evidence.map(e => e.type)).size;
  const evScore = Math.min(100, Math.round((state.evidence.length / 5) * 70 + (distinctTypes / 3) * 30));
  let skillPts = 0;
  required.forEach(s => {
    if (verifiedSet.has(s)) skillPts += 1;
    else if (activeSet.has(s)) skillPts += 0.6;
  });
  const skillScore = required.length ? Math.round((skillPts / required.length) * 100) : 0;
  let actPts = 0;
  state.actions.forEach(a => {
    if (a.status === "Completed") actPts += 1;
    else if (a.status === "In Progress") actPts += 0.5;
  });
  const actScore = state.actions.length ? Math.round((actPts / state.actions.length) * 100) : 0;
  const total = Math.round(evScore * 0.35 + skillScore * 0.35 + actScore * 0.20 + 70 * 0.10);
  const gaps = required.filter(s => !activeSet.has(s));
  return { roleKey, label: roleObj.label, total, skillScore, evScore, actScore, gaps };
}

function simulateCloseSkills(skillsToClose) {
  const roleObj = CAREER_ROLES[state.targetRole];
  const required = roleObj.skills;
  const activeMappings = state.mappings.filter(mp => mp.status !== "rejected");
  const verifiedSet = new Set(activeMappings.filter(mp => mp.status === "verified").map(mp => mp.skillName));
  const activeSet = new Set(activeMappings.map(mp => mp.skillName));
  skillsToClose.forEach(s => { verifiedSet.add(s); activeSet.add(s); });

  const newEvCount = state.evidence.length + skillsToClose.length;
  const distinctTypes = Math.min(3, new Set(state.evidence.map(e => e.type)).size + (skillsToClose.length > 0 ? 1 : 0));
  const evScore = Math.min(100, Math.round((newEvCount / 5) * 70 + (distinctTypes / 3) * 30));

  let skillPts = 0;
  required.forEach(s => {
    if (verifiedSet.has(s)) skillPts += 1;
    else if (activeSet.has(s)) skillPts += 0.6;
  });
  const skillScore = required.length ? Math.round((skillPts / required.length) * 100) : 0;

  let actPts = 0;
  state.actions.forEach(a => {
    if (a.status === "Completed" || skillsToClose.includes(a.skillName)) actPts += 1;
    else if (a.status === "In Progress") actPts += 0.5;
  });
  const actScore = state.actions.length ? Math.round((actPts / state.actions.length) * 100) : 0;

  const total = Math.round(evScore * 0.35 + skillScore * 0.35 + actScore * 0.20 + 70 * 0.10);
  return { total, evScore, skillScore, actScore };
}

function findMentionedSkill(text) {
  const q = text.toLowerCase();
  if (/\bdsa\b/i.test(q)) return "Data Structures & Algorithms";
  if (/\b(ai\/ml|ml|ai)\b/i.test(q)) return "AI & Machine Learning";
  return Object.keys(APPROVED_SKILLS).find(skillName => {
    if (q.includes(skillName.toLowerCase())) return true;
    return APPROVED_SKILLS[skillName].some(kw =>
      new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(q)
    );
  }) || null;
}

function buildPulseBotContext(m) {
  const roleObj = CAREER_ROLES[state.targetRole] || { label: state.targetRole, skills: [] };
  const verifiedMappings = state.mappings.filter(x => x.status === "verified");
  const suggestedMappings = state.mappings.filter(x => x.status === "suggested");
  const rejectedMappings = state.mappings.filter(x => x.status === "rejected");
  const roleCompare = Object.keys(CAREER_ROLES).map(rk => {
    const r = computeRoleReadiness(rk);
    return `  - ${r.label}: ${r.total}% (${r.gaps.length} gap(s): ${r.gaps.join(", ") || "None"})`;
  }).join("\n");

  return [
    `Student Name: ${state.user?.name || "Student"}`,
    `Target Role: ${roleObj.label}`,
    `Required Skills for Target Role: ${roleObj.skills.join(", ") || "None"}`,
    `Readiness Index: ${m.total}%`,
    `Breakdown: 35% Evidence (${m.evScore}%) + 35% Verified Skills (${m.skillScore}%) + 20% Action Plans (${m.actScore}%) + 10% Consistency (70%)`,
    `Missing Skill Gaps (${m.gaps.length}): ${m.gaps.join(", ") || "None"}`,
    `All Roles Comparison:\n${roleCompare}`,
    `Verified Mappings (${verifiedMappings.length}):\n${verifiedMappings.map(x => `  - ${x.skillName} (from ${x.evidenceId}: ${x.basis})`).join("\n") || "  - None"}`,
    `Suggested Mappings (${suggestedMappings.length}):\n${suggestedMappings.map(x => `  - ${x.skillName} (from ${x.evidenceId}: ${x.basis})`).join("\n") || "  - None"}`,
    `Rejected Mappings (${rejectedMappings.length}):\n${rejectedMappings.map(x => `  - ${x.skillName} (from ${x.evidenceId})`).join("\n") || "  - None"}`,
    `Logged Evidence (${state.evidence.length}):\n${state.evidence.map(ev => `  - ${ev.id} | ${ev.type} | ${ev.title} (${ev.date}): ${ev.description}${sanitizeProofUrl(ev.proofUrl) ? ` [Proof: ${sanitizeProofUrl(ev.proofUrl)}]` : ""}`).join("\n") || "  - None"}`,
    `Action Plans (${state.actions.length}):\n${state.actions.map(a => `  - ${a.id} | ${a.title} | ${a.skillName} | ${a.priority} | ${a.status}`).join("\n") || "  - None"}`,
    `Visible Job Listings Count: ${Array.isArray(state.liveGoogleJobs) ? state.liveGoogleJobs.length : 0}`
  ].join("\n");
}

function getLocalPulseBotReply(text, m) {
  const q = text.toLowerCase().trim();
  const roleObj = CAREER_ROLES[state.targetRole] || { label: state.targetRole, skills: [] };
  const roleLabel = roleObj.label;

  // 0. Check answer to an active in-chat quiz
  if (activeChatQuiz && /^[1-4a-d]\b/i.test(q)) {
    const ch = q[0].toLowerCase();
    const mapIdx = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
    const picked = mapIdx[ch];
    const qObj = activeChatQuiz;
    activeChatQuiz = null;
    if (picked === qObj.answer) {
      return {
        text: `**Correct!** ${qObj.explain}`,
        actions: [
          { label: `Open Lab: ${qObj.skillName} →`, type: "lab", value: qObj.skillName },
          { label: "Another Question", type: "prompt", value: `Quiz me on ${qObj.skillName}` }
        ]
      };
    }
    return {
      text: `Not quite — the correct answer is **${qObj.answer + 1}. ${qObj.options[qObj.answer]}**.\n${qObj.explain}`,
      actions: [
        { label: `Review ${qObj.skillName} →`, type: "lab", value: qObj.skillName },
        { label: "Try Another Question", type: "prompt", value: `Quiz me on ${qObj.skillName}` }
      ]
    };
  }

  // 1. In-chat Interactive Quiz
  if (/quiz|test me|practice question/i.test(q)) {
    const skillName = findMentionedSkill(text) || m.gaps[0] || "Python Programming";
    const curr = SKILL_LAB_CURRICULUM[skillName];
    if (curr && curr.quiz.length) {
      const qObj = curr.quiz[Math.floor(Math.random() * curr.quiz.length)];
      activeChatQuiz = { ...qObj, skillName };
      const opts = qObj.options.map((o, i) => `${i + 1}. ${o}`).join("\n");
      return {
        text: `**Quick Quiz — ${skillName}**\n${qObj.q}\n${opts}\n\nReply with **1**, **2**, **3**, or **4**.`,
        actions: [{ label: `Full Quiz in Lab →`, type: "lab", value: skillName }]
      };
    }
  }

  // 2. Role comparison across all 3 tracks
  if (/compare|best role|which role|fit me|all roles|vs/i.test(q)) {
    const ranked = Object.keys(CAREER_ROLES).map(computeRoleReadiness).sort((a, b) => b.total - a.total);
    const lines = ranked.map((r, i) => `${i + 1}. **${r.label}**: **${r.total}%** (${r.gaps.length} gap(s): ${r.gaps.join(", ") || "None"})`);
    return {
      text: `**Readiness Comparison (Exact Math)**\n${lines.join("\n")}\n\nClosest match right now: **${ranked[0].label}** (${ranked[0].total}%).`,
      actions: [{ label: "Open Skill Matrix →", type: "view", value: "skills" }]
    };
  }

  // 3. What-If Score Simulator
  if (/what if|simulate|boost|how much|if i (close|finish|complete|verify)/i.test(q)) {
    if (/all/i.test(q) && m.gaps.length) {
      const sim = simulateCloseSkills(m.gaps);
      return {
        text: `**What-If Simulation (Closing All ${m.gaps.length} Gap(s))**\n- Current: **${m.total}%**\n- Projected: **${sim.total}%** (+${sim.total - m.total} pts)\n- Skills Score: **${m.skillScore}% → ${sim.skillScore}%** | Evidence Score: **${m.evScore}% → ${sim.evScore}%**`,
        actions: [{ label: "Open Skill Mastery Lab →", type: "view", value: "skill_lab" }]
      };
    }
    const targetSkill = findMentionedSkill(text) || m.gaps[0];
    if (!targetSkill) {
      return { text: `You have zero missing gaps for **${roleLabel}** (${m.total}%). Try logging a new evidence type to boost Evidence Diversity (${m.evScore}%).` };
    }
    const sim = simulateCloseSkills([targetSkill]);
    return {
      text: `**What-If Simulation (${targetSkill})**\nIf you verify **${targetSkill}** via the Skill Mastery Lab:\n- Readiness Index: **${m.total}% → ${sim.total}%** (+${sim.total - m.total} pts)\n- Verified Role Skills: **${m.skillScore}% → ${sim.skillScore}%**\n- Action Plan Execution: **${m.actScore}% → ${sim.actScore}%**`,
      actions: [{ label: `Master ${targetSkill} →`, type: "lab", value: targetSkill }]
    };
  }

  // 4. 7-Day Study Plan Generator
  if (/study plan|7-day|7 day|week plan|roadmap for|schedule/i.test(q)) {
    const skillName = findMentionedSkill(text) || m.gaps[0] || "Python Programming";
    const curr = SKILL_LAB_CURRICULUM[skillName];
    if (curr) {
      const l1 = curr.lessons[0]?.title || "Core concept 1";
      const l2 = curr.lessons[1]?.title || "Core concept 2";
      const l3 = curr.lessons[2]?.title || "Core patterns & edge cases";
      return {
        text: `**7-Day Plan — ${skillName}**\n- **Day 1–2:** Study *${l1}*\n- **Day 3:** Study *${l2}*\n- **Day 4:** Study *${l3}*\n- **Day 5:** Start mini-project: *${curr.challenge.title}*\n- **Day 6:** Finish mini-project & review quiz explanations\n- **Day 7:** Pass the **Skill Mastery Lab** quiz (≥67%) & click **Log Mastery & Close Gap**`,
        actions: [{ label: `Start ${skillName} in Lab →`, type: "lab", value: skillName }]
      };
    }
  }

  // 5. Direct lookup by Evidence ID
  const evIdMatch = text.match(/\bEV-\d+\b/i);
  if (evIdMatch) {
    const targetId = evIdMatch[0].toUpperCase();
    const ev = state.evidence.find(item => item.id.toUpperCase() === targetId);
    if (!ev) {
      return { text: `I don't see **${targetId}** in your logged evidence. Current IDs: ${state.evidence.map(e => `**${e.id}**`).join(", ") || "none"}.` };
    }
    const linked = state.mappings.filter(mp => mp.evidenceId === ev.id);
    return {
      text: `**${ev.id}: ${ev.title}** (${ev.type}, ${ev.date})\n${ev.description}\n- Mapped skills: ${linked.map(mp => `${mp.skillName} (${mp.status})`).join(", ") || "none yet"}`,
      actions: [{ label: "Open Evidence Hub →", type: "view", value: "evidence" }]
    };
  }

  // 6. Greetings
  if (/^(hi|hello|hey|namaste|yo|good (morning|afternoon|evening))\b[!.\s]*$/i.test(text.trim())) {
    return {
      text: `Hey! I'm tracking your **${roleLabel}** readiness (**${m.total}%**, **${m.gaps.length}** gap(s)). Try:\n- **"What if I close DSA?"**\n- **"Quiz me on AI & Machine Learning"**\n- **"Give me a 7-day study plan"**\n- **"Compare roles"**`,
      actions: m.gaps.length ? [{ label: `Open Lab: ${m.gaps[0]} →`, type: "lab", value: m.gaps[0] }] : []
    };
  }

  // 7. Score formula
  if (/formula|score|calculat|readiness|percent|index|breakdown/i.test(q)) {
    return {
      text: `**Readiness Index (${m.total}%) Breakdown**\n- **35%** Evidence Diversity (${m.evScore}%) = ${(m.evScore * 0.35).toFixed(1)}\n- **35%** Verified Role Skills (${m.skillScore}%) = ${(m.skillScore * 0.35).toFixed(1)}\n- **20%** Action Plan Execution (${m.actScore}%) = ${(m.actScore * 0.20).toFixed(1)}\n- **10%** Consistency baseline (70%) = ${(70 * 0.10).toFixed(1)}`,
      actions: [{ label: "Open Readiness Pulse →", type: "view", value: "readiness" }]
    };
  }

  // 8. Skill gaps
  if (/gap|missing|learn|next|improve/i.test(q)) {
    if (m.gaps.length) {
      return {
        text: `Your missing skills for **${roleLabel}** are: **${m.gaps.join(", ")}**.\nOpen **Skill Mastery Lab** to study modules, pass the quiz, and log verified evidence in 1 click.`,
        actions: m.gaps.slice(0, 2).map(g => ({ label: `Master ${g.split(" ")[0]} →`, type: "lab", value: g }))
      };
    }
    return { text: `You have **zero missing skills** for **${roleLabel}**!` };
  }

  // 9. Verified / suggested skills
  if (/verified|what skills|my skills|suggested/i.test(q)) {
    const suggested = [...new Set(state.mappings.filter(x => x.status === "suggested").map(x => x.skillName))];
    return {
      text: `**Verified (${m.verifiedSet.size}):** ${[...m.verifiedSet].join(", ") || "None"}\n**Suggested:** ${suggested.join(", ") || "None"}\n**Missing Gaps (${m.gaps.length}):** ${m.gaps.join(", ") || "None"}`,
      actions: [{ label: "Open Skill Matrix →", type: "view", value: "skills" }]
    };
  }

  // 10. Action plans
  if (/action|task|todo|plan|pending/i.test(q)) {
    const lines = state.actions.map(a => `- **${a.title}** (${a.skillName} • ${a.priority} • ${a.status})`);
    return {
      text: `**Action Plans (${state.actions.length}):**\n${lines.join("\n") || "None"}`,
      actions: [{ label: "Open Action Roadmap →", type: "view", value: "actions" }]
    };
  }

  // 11. Logged evidence
  if (/evidence|project|cert|assessment|logged/i.test(q)) {
    const lines = state.evidence.map(ev => `- **${ev.id} — ${ev.title}** (${ev.type}, ${ev.date})`);
    return {
      text: `**Logged Evidence (${state.evidence.length}):**\n${lines.join("\n") || "None yet"}`,
      actions: [{ label: "Open Evidence Hub →", type: "view", value: "evidence" }]
    };
  }

  // 12. Interview tip grounded in real evidence
  if (/interview|tip|prep/i.test(q)) {
    const matchedEv = state.evidence.find(ev => q.includes("fastapi") && /fastapi/i.test(ev.title + " " + ev.description))
      || state.evidence.find(ev => ev.type === "Project")
      || state.evidence[0];
    if (!matchedEv) return { text: `Log a project or assessment first so I can give you a grounded interview tip.` };
    return {
      text: `**Grounded Tip for ${matchedEv.id} — ${matchedEv.title}**\nWalk through: *"${matchedEv.description}"*\nExplain one design trade-off, one edge case you handled, and how you tested it.`,
      actions: [{ label: "Open Interview Studio →", type: "view", value: "interview" }]
    };
  }

  // 13. Specific skill lookup
  const mentioned = findMentionedSkill(text);
  if (mentioned) {
    const mp = state.mappings.filter(x => x.skillName === mentioned);
    if (mp.length) {
      return {
        text: `**${mentioned}** is mapped in your workspace: ${mp.map(x => `${x.status} via **${x.evidenceId}** ("${x.basis}")`).join("; ")}.`,
        actions: [{ label: `Practice ${mentioned.split(" ")[0]} in Lab →`, type: "lab", value: mentioned }]
      };
    }
    return {
      text: `I don't see any logged evidence for **${mentioned}** yet.${roleObj.skills.includes(mentioned) ? ` It **is required** for **${roleLabel}**.` : ""}`,
      actions: [{ label: `Start ${mentioned.split(" ")[0]} in Lab →`, type: "lab", value: mentioned }]
    };
  }

  // 14. Strict refusal instead of guessing
  return {
    text: `I don't see that in your StudentPulse workspace, so I won't guess.\nTry: **"What if I close DSA?"**, **"Compare roles"**, **"Quiz me on AI & Machine Learning"**, **"7-day study plan"**, or an evidence ID like \`${state.evidence[0]?.id || "EV-101"}\`.`
  };
}

function toggleChat() {
  const win = document.getElementById("chatWindow");
  if (!win) return;
  win.classList.toggle("hidden");
  if (!win.classList.contains("hidden")) {
    updateChatQuickChips();
    renderChatHistoryIntoDom();
    setTimeout(() => {
      const input = document.getElementById("chatInput");
      if (input) input.focus();
      const box = document.getElementById("chatMessages");
      if (box) box.scrollTop = box.scrollHeight;
    }, 50);
  }
}

function sendQuickChat(promptText) {
  const input = document.getElementById("chatInput");
  if (!input || isSendingChat) return;
  input.value = promptText;
  handleChatSubmit(new Event("submit"));
}

async function handleChatSubmit(e) {
  if (e && typeof e.preventDefault === "function") e.preventDefault();
  if (isSendingChat) return;

  const input = document.getElementById("chatInput");
  const sendBtn = document.getElementById("chatSendBtn");
  const text = (input?.value || "").trim();
  if (!text) return;

  input.value = "";
  appendChatBubble("user", text);
  chatHistory.push({ role: "User", text });
  saveChatHistory();

  isSendingChat = true;
  if (sendBtn) {
    sendBtn.disabled = true;
    sendBtn.textContent = "...";
  }

  const typingId = "pulsebotTyping_" + Date.now();
  appendChatBubble("assistant", "Checking your workspace...", { extraId: typingId });

  const m = computeMetrics();
  const isLocalServer = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  let result = { text: "", actions: [] };
  let badge = "Local Guard";

  // Keep interactive quiz, what-if math, and role compare strictly deterministic even when Gemini is online
  const forceLocal = Boolean(activeChatQuiz && /^[1-4a-d]\b/i.test(text.trim()))
    || /what if|simulate|compare roles|quiz me|test me/i.test(text);

  if (!forceLocal && state.useGeminiEngine && isLocalServer) {
    try {
      const recentTurns = chatHistory.slice(-8).map(t => `${t.role}: ${t.text}`).join("\n");
      const systemInstruction =
        "You are PulseBot AI Pro, a strictly grounded career readiness mentor inside StudentPulse AI (Team Chatur AI, KIET University).\n" +
        "ANTI-HALLUCINATION RULES:\n" +
        "1. Rely ONLY on facts explicitly present in Live Student Context below.\n" +
        "2. NEVER invent skills, scores, percentages, projects, evidence IDs, certifications, job listings, dates, or URLs.\n" +
        "3. If something isn't in Live Student Context, explicitly state you don't see it in their workspace instead of guessing.\n" +
        "4. Cite exact evidence IDs (e.g., EV-102) and exact percentages.\n" +
        "5. Recommend the Skill Mastery Lab when advising how to close gaps. Keep answers concise (under 160 words unless asked for a detailed plan).";
      const prompt = `Live Student Context:\n${buildPulseBotContext(m)}\n\nRecent Conversation:\n${recentTurns}\n\nRespond to the user's latest message using ONLY verified facts above.`;

      const resp = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          systemInstruction,
          generationConfig: { temperature: 0.1, topP: 0.8, maxOutputTokens: 380 }
        })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.text) throw new Error(data?.error || `HTTP ${resp.status}`);
      result = {
        text: String(data.text).trim(),
        actions: m.gaps.length ? [{ label: `Open Lab: ${m.gaps[0].split(" ")[0]} →`, type: "lab", value: m.gaps[0] }] : []
      };
      badge = "Gemini AI";
      logApi("POST", "/api/gemini", 200, "PulseBot AI Pro grounded response");
    } catch (err) {
      logApi("POST", "/api/gemini", 503, `PulseBot fallback: ${err?.message || "unavailable"}`);
      result = getLocalPulseBotReply(text, m);
      badge = "Offline Fallback";
    }
  } else {
    result = getLocalPulseBotReply(text, m);
    badge = forceLocal ? "Verified Engine" : (state.useGeminiEngine ? "Local Fallback" : "Rule Engine");
  }

  const typingEl = document.getElementById(typingId);
  if (typingEl) typingEl.remove();

  appendChatBubble("assistant", result.text, { badge, actions: result.actions || [] });
  chatHistory.push({ role: "PulseBot AI", text: result.text, badge, actions: result.actions || [] });
  saveChatHistory();
  updateChatQuickChips();

  isSendingChat = false;
  if (sendBtn) {
    sendBtn.disabled = false;
    sendBtn.textContent = "Send";
  }
  if (input) input.focus();
}

loadChatHistory();

(function ensureAppBootstrapped() {
  const savedTheme = localStorage.getItem("sp_theme");
  if (savedTheme === "light") document.documentElement.classList.remove("dark");
  else document.documentElement.classList.add("dark");

  try {
    const savedSession = localStorage.getItem(AUTH_SESSION_KEY);
    if (savedSession) {
      const parsedUser = JSON.parse(savedSession);
      if (parsedUser && parsedUser.email) launchWorkspace(parsedUser);
    }
  } catch (_e) {}

  setTimeout(() => {
    if (typeof window.dismissLaunchSplash === "function") window.dismissLaunchSplash();
  }, 2800);
})();

const COMMAND_PALETTE_ITEMS = [
  { label: "Command Center (Dashboard)", group: "Views", run: () => switchView("dashboard") },
  { label: "1. Evidence Hub", group: "Views", run: () => switchView("evidence") },
  { label: "2. AI Skill Matrix", group: "Views", run: () => switchView("skills") },
  { label: "3. Action Roadmap", group: "Views", run: () => switchView("actions") },
  { label: "4. Interview Studio", group: "Views", run: () => switchView("interview") },
  { label: "Skill Mastery Lab Pro", group: "Learn", run: () => switchView("skill_lab") },
  { label: "5. Readiness Pulse", group: "Views", run: () => switchView("readiness") },
  { label: "Nearby Job Opportunities", group: "Views", run: () => switchView("opportunities") },
  { label: "Student Profile & Certificates", group: "Views", run: () => switchView("profile") },
  { label: "Team & System Architecture", group: "Views", run: () => switchView("architecture") },
  { label: "Open / Toggle PulseBot AI Pro", group: "Actions", run: () => toggleChat() },
  { label: "Toggle Dark / Light Theme", group: "Actions", run: () => toggleTheme() },
  { label: "Download Readiness Summary (.md)", group: "Export", run: () => exportReadinessMarkdown() },
  { label: "Print / Save PDF Readiness Report", group: "Export", run: () => exportReadinessReport() }
];

function toggleCommandPalette(forceState) {
  const modal = document.getElementById("cmdPaletteModal");
  if (!modal) return;
  const shouldOpen = typeof forceState === "boolean" ? forceState : modal.classList.contains("hidden");
  modal.classList.toggle("hidden", !shouldOpen);
  if (shouldOpen) {
    const input = document.getElementById("cmdPaletteInput");
    if (input) {
      input.value = "";
      renderCommandPaletteList("");
      setTimeout(() => input.focus(), 30);
    }
  }
}

function renderCommandPaletteList(query) {
  const list = document.getElementById("cmdPaletteList");
  if (!list) return;
  const q = String(query || "").trim().toLowerCase();
  const matches = COMMAND_PALETTE_ITEMS
    .map((item, idx) => ({ ...item, idx }))
    .filter(item => !q || item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q));
  if (!matches.length) {
    list.innerHTML = `<p class="px-3 py-4 text-center text-slate-400">No matching view or action.</p>`;
    return;
  }
  list.innerHTML = matches.map(item => `
    <button type="button" onclick="runCommandPaletteItem(${item.idx})" class="w-full px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-left hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400 transition">
      <span class="font-medium">${escapeHtml(item.label)}</span>
      <span class="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">${escapeHtml(item.group)}</span>
    </button>
  `).join("");
}

function runCommandPaletteItem(idx) {
  toggleCommandPalette(false);
  const item = COMMAND_PALETTE_ITEMS[idx];
  if (item && typeof item.run === "function") item.run();
}

document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    toggleCommandPalette();
    return;
  }
  if (e.key === "Escape") {
    toggleCommandPalette(false);
    const chatWin = document.getElementById("chatWindow");
    if (chatWin && !chatWin.classList.contains("hidden")) chatWin.classList.add("hidden");
    const apiDrawer = document.getElementById("apiDrawer");
    if (apiDrawer && !apiDrawer.classList.contains("hidden")) apiDrawer.classList.add("hidden");
  }
});
