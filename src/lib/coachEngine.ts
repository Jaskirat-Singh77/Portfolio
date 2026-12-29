import {
  COLOSSEUM_META,
  DeepDiveTarget,
  EXPERIENCE_TIMELINE,
  FigureId,
  GRAVE_PROJECTS,
  LEADERSHIP_RECORD,
  SKILL_CATEGORIES,
  TROPHY_VAULT,
} from "@/data/colosseumData";

export type CoachAction =
  | { label: string; kind: "section"; section: FigureId }
  | { label: string; kind: "deepDive"; section: FigureId; target: DeepDiveTarget }
  | { label: string; kind: "tour" }
  | { label: string; kind: "resume" }
  | { label: string; kind: "dossier" }
  | { label: string; kind: "referee" }
  | { label: string; kind: "github" };

export interface CoachReply {
  text: string;
  tag: string;
  actions: CoachAction[];
  suggestions: string[];
}

interface KnowledgeEntry {
  id: string;
  tag: string;
  keywords: string[];
  phrases: string[];
  answer: string;
  actions: CoachAction[];
  suggestions: string[];
}

const RESEARCH_GUARD = GRAVE_PROJECTS[0];
const HARMONI_HAND = GRAVE_PROJECTS[1];
const ENTERPRISE_ERP = GRAVE_PROJECTS[2];
const VELOCITY = EXPERIENCE_TIMELINE[0];
const GSSOC = EXPERIENCE_TIMELINE[1];

const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    id: "greeting",
    tag: "HEAD COACH // BRIEFING",
    keywords: ["hi", "hello", "hey", "yo", "sup", "morning", "evening", "start"],
    phrases: ["who are you", "what can you do", "help me", "what is this"],
    answer:
      "Coach on the mic! I know the full scouting report on Jaskirat Singh — architecture decisions, latency budgets, hackathon wins, backend stack, internship impact, and how to drive this 3D court. Call a topic below or ask anything directly.",
    actions: [
      { label: "Start Full Match Tour", kind: "tour" },
      { label: "Open Dossier", kind: "dossier" },
      { label: "Explore Projects", kind: "section", section: "PROJECTS" },
    ],
    suggestions: [
      "Explain ResearchGuard",
      "What are his hackathon wins?",
      "Backend & database stack?",
      "What does the Referee do?",
    ],
  },
  {
    id: "identity",
    tag: "PLAYER PROFILE // #01",
    keywords: ["jaskirat", "who", "about", "bio", "background", "intro", "summary", "profile", "developer", "engineer", "hire", "why", "strength", "student", "university", "chandigarh", "college"],
    phrases: ["who is jaskirat", "tell me about", "why hire", "what does he do"],
    answer: `${COLOSSEUM_META.fullName} is a systems-minded Software Developer (${COLOSSEUM_META.bio}) Standout numbers: 600+ DSA problems solved, 2× MLH Hackathon Champion (DTU & IIITDM), 2× 1st Place at CU Project Expo (1,000+ entries), and ~40% manual delay reduction shipped at Velocity Venture.`,
    actions: [
      { label: "Fly to Overview", kind: "section", section: "OVERVIEW" },
      { label: "Download Resume", kind: "resume" },
      { label: "Open Dossier", kind: "dossier" },
    ],
    suggestions: [
      "Explain ResearchGuard",
      "Show Velocity Venture impact",
      "How to contact him?",
    ],
  },
  {
    id: "researchguard",
    tag: "PLAYBOOK // S-RANK",
    keywords: ["researchguard", "research", "rag", "hybrid", "fact", "checker", "biomedical", "europe", "pmc", "bm25", "bge", "rrf", "reciprocal", "groq", "hallucination", "streamlit", "paper", "papers", "chunk"],
    phrases: ["fact checker", "hybrid rag", "anti hallucination", "73%", "ai project"],
    answer: `${RESEARCH_GUARD.title}: ${RESEARCH_GUARD.overview} Pipeline: Europe PMC ingestion (~1.2s) → BM25 + BGE + RRF hybrid fusion (~180ms) → Groq LLM + deterministic Anti-Hallucination Guard (~420ms). Result: 73%+ chunk reduction (15 papers → top 4 chunks).`,
    actions: [
      {
        label: "Open ResearchGuard Clipboard",
        kind: "deepDive",
        section: "PROJECTS",
        target: { kind: "project", id: RESEARCH_GUARD.id },
      },
      { label: "Go to Projects", kind: "section", section: "PROJECTS" },
    ],
    suggestions: [
      "Why RRF instead of cross-encoder?",
      "Explain Harmoni Hand",
      "Compare all 3 projects",
    ],
  },
  {
    id: "researchguard-tradeoff",
    tag: "FILM ROOM // TRADE-OFF",
    keywords: ["cross", "encoder", "rerank", "reranking", "tradeoff", "trade-off", "why", "broke"],
    phrases: ["why rrf", "what broke", "design choice"],
    answer:
      "In ResearchGuard, Jaskirat chose Reciprocal Rank Fusion (RRF) over cross-encoder reranking because cross-encoders added too much CPU latency for interactive Streamlit sessions, while RRF kept exact medical terms sharp. What broke first: dense embeddings ranked background abstracts over trial dosages — weighting BM25 keywords fixed it immediately.",
    actions: [
      {
        label: "Inspect Film Room",
        kind: "deepDive",
        section: "PROJECTS",
        target: { kind: "project", id: RESEARCH_GUARD.id },
      },
    ],
    suggestions: ["Explain Harmoni Hand", "Explain Enterprise ERP"],
  },
  {
    id: "harmoni-hand",
    tag: "PLAYBOOK // S-RANK",
    keywords: ["harmoni", "hand", "glove", "music", "iot", "arduino", "imu", "flex", "tof", "sensor", "sensors", "gesture", "audio", "elevenlabs", "gemini", "openai", "wearable", "hardware", "latency", "100ms"],
    phrases: ["iot project", "music glove", "hardware project", "sensor fusion", "500+"],
    answer: `${HARMONI_HAND.title}: ${HARMONI_HAND.overview} Edge loop: Arduino C++ captures IMU, Flex & ToF streams (~12ms, 500+ readings/min) → Python classifier (~28ms, 90%+ accuracy across 3 datasets) → OpenAI, Gemini & ElevenLabs audio (~55ms). End-to-end latency stays under 100ms.`,
    actions: [
      {
        label: "Open Harmoni Hand Clipboard",
        kind: "deepDive",
        section: "PROJECTS",
        target: { kind: "project", id: HARMONI_HAND.id },
      },
      { label: "Go to Projects", kind: "section", section: "PROJECTS" },
    ],
    suggestions: ["Explain ResearchGuard", "Explain Enterprise ERP", "Web & IoT stack?"],
  },
  {
    id: "enterprise-erp",
    tag: "PLAYBOOK // A-RANK",
    keywords: ["erp", "enterprise", "backend", "postgresql", "postgres", "sql", "rest", "api", "apis", "inventory", "workflow", "sync", "40%", "database", "relational", "3nf", "nosql"],
    phrases: ["erp backend", "rest api", "database schema", "workflow delay"],
    answer: `${ENTERPRISE_ERP.title}: ${ENTERPRISE_ERP.overview} Delivered 10+ versioned REST APIs (~45ms), reusable Python service layer (~60ms), and normalized 3NF PostgreSQL schemas (~18ms) across 6+ business modules — cutting manual workflow delays by ~40%.`,
    actions: [
      {
        label: "Open ERP Clipboard",
        kind: "deepDive",
        section: "PROJECTS",
        target: { kind: "project", id: ENTERPRISE_ERP.id },
      },
      {
        label: "Open Velocity Experience",
        kind: "deepDive",
        section: "EXPERIENCE",
        target: { kind: "experience", id: VELOCITY.id },
      },
    ],
    suggestions: ["Velocity Venture details?", "Backend & database stack?", "Explain Harmoni Hand"],
  },
  {
    id: "projects-overview",
    tag: "SIGNATURE PLAYS // 01",
    keywords: ["project", "projects", "build", "builds", "portfolio", "work", "best", "compare", "all"],
    phrases: ["all projects", "compare all", "flagship builds", "what did he build"],
    answer:
      "Jaskirat has 3 flagship plays on the Wing Spiker deck:\n• ResearchGuard (S-Rank): Hybrid RAG fact-checker, 73%+ chunk reduction.\n• Harmoni Hand (S-Rank): AI IoT music glove, <100ms latency & 90%+ accuracy.\n• Enterprise ERP (A-Rank): Normalized PostgreSQL + 10+ REST APIs, ~40% faster workflows.",
    actions: [
      { label: "Fly to Projects Deck", kind: "section", section: "PROJECTS" },
      { label: "Start Full Match Tour", kind: "tour" },
    ],
    suggestions: ["Explain ResearchGuard", "Explain Harmoni Hand", "Explain Enterprise ERP"],
  },
  {
    id: "experience",
    tag: "MATCH HISTORY // 04",
    keywords: ["experience", "intern", "internship", "velocity", "venture", "gssoc", "open", "source", "opensource", "agile", "sdlc", "job", "company", "pr", "prs"],
    phrases: ["work experience", "velocity venture", "open source", "summer 2025"],
    answer: `Work History:\n• ${VELOCITY.role} @ ${VELOCITY.org} (${VELOCITY.period}): Full Agile SDLC delivering 10+ REST APIs, normalized PostgreSQL schemas, and 6+ ERP modules — ~40% less manual delay.\n• ${GSSOC.role} @ ${GSSOC.org}: Shipped clean, focused pull requests under peer code reviews across distributed repos.`,
    actions: [
      {
        label: "Open Velocity Clipboard",
        kind: "deepDive",
        section: "EXPERIENCE",
        target: { kind: "experience", id: VELOCITY.id },
      },
      {
        label: "Open GSSoC’25 Clipboard",
        kind: "deepDive",
        section: "EXPERIENCE",
        target: { kind: "experience", id: GSSOC.id },
      },
    ],
    suggestions: ["Backend & database stack?", "Explain Enterprise ERP", "Unstop leadership role?"],
  },
  {
    id: "skills",
    tag: "SETTER ENGINE // 03",
    keywords: ["skill", "skills", "tech", "stack", "language", "languages", "c++", "cpp", "python", "java", "mongodb", "mongo", "tools", "framework", "frameworks", "know", "knows"],
    phrases: ["tech stack", "backend stack", "ai tools", "iot stack", "what languages"],
    answer: SKILL_CATEGORIES.map((c) => `• ${c.title}: ${c.items.join(", ")}`).join("\n"),
    actions: [
      { label: "View Overhead Tactical Stack", kind: "section", section: "SKILLS" },
      { label: "Explore Projects", kind: "section", section: "PROJECTS" },
    ],
    suggestions: ["Explain ResearchGuard", "Explain Harmoni Hand", "600+ DSA stats?"],
  },
  {
    id: "trophies",
    tag: "PODIUM HONORS // 06",
    keywords: ["trophy", "trophies", "award", "awards", "win", "wins", "won", "hackathon", "hackathons", "mlh", "dtu", "brainwave", "iiitdm", "hackbyte", "expo", "dsa", "leetcode", "codolio", "600", "academic", "achiever", "rank", "achievement", "achievements"],
    phrases: ["hackathon wins", "600+ dsa", "project expo", "academic achiever"],
    answer: TROPHY_VAULT.map((t) => `• ${t.metric} ${t.title} — ${t.detail}`).join("\n"),
    actions: [
      { label: "Fly to Podium Trophies", kind: "section", section: "TROPHIES" },
      { label: "Open Executive Dossier", kind: "dossier" },
    ],
    suggestions: ["Unstop leadership role?", "GitHub & Resume?", "Explain Harmoni Hand"],
  },
  {
    id: "leadership",
    tag: "FLOOR GENERAL // 05",
    keywords: ["leadership", "lead", "leader", "unstop", "ambassador", "campus", "team", "teams", "manage", "delegate", "event", "events", "community"],
    phrases: ["unstop campus", "leadership role", "team management"],
    answer: `${LEADERSHIP_RECORD.role} — ${LEADERSHIP_RECORD.headline}. ${LEADERSHIP_RECORD.summary} Pillars: ${LEADERSHIP_RECORD.pillars.map((p) => p.title).join(", ")}.`,
    actions: [
      { label: "Fly to Leadership", kind: "section", section: "LEADERSHIP" },
      { label: "View Trophies", kind: "section", section: "TROPHIES" },
    ],
    suggestions: ["Work experience?", "What are his hackathon wins?", "How to contact him?"],
  },
  {
    id: "contact-resume",
    tag: "SERVICE LINE // 07–08",
    keywords: ["contact", "email", "mail", "reach", "message", "resume", "cv", "pdf", "download", "github", "linkedin", "links", "social", "hire", "connect", "available"],
    phrases: ["how to contact", "download resume", "send message", "github link"],
    answer: `Reach ${COLOSSEUM_META.fullName} at ${COLOSSEUM_META.email}, check GitHub (@${COLOSSEUM_META.githubHandle}), or launch a Service Ace straight from the Contact court zone! You can also download the PDF resume right here.`,
    actions: [
      { label: "Go to Contact Serve Line", kind: "section", section: "CONTACT" },
      { label: "Download Resume PDF", kind: "resume" },
      { label: "Open GitHub", kind: "github" },
    ],
    suggestions: ["Who is Jaskirat?", "Start Full Match Tour"],
  },
  {
    id: "controls-referee",
    tag: "ARENA GUIDE // CONTROLS",
    keywords: ["ref", "referee", "whistle", "chair", "tour", "orbit", "camera", "free", "cam", "theme", "themes", "color", "colors", "command", "palette", "shortcut", "controls", "navigate", "play", "how"],
    phrases: ["what does the referee do", "how to navigate", "play tour", "free cam", "keyboard shortcuts"],
    answer:
      "Quick court guide:\n• Referee on the high chair: Click him for live match telemetry (chapters scouted, rally count, time on court), whistle sound toggle, 1-click Unexplored Play toss, and 30s Dossier pitch. He also signals POINT on Service Ace and OUT on form errors!\n• Play Tour: Plays the entire match automatically from opening serve through all 8 zones + finale Ace.\n• Cmd/Ctrl+K: Call a Play search palette.\n• Camera: Smoothly glides automatically to each court zone with gentle pointer parallax.\n• Arrow keys / 1–8 jump chapters, and the header toggle switches Dark / Light mode.",
    actions: [
      { label: "Call the Referee", kind: "referee" },
      { label: "Start Full Match Tour", kind: "tour" },
    ],
    suggestions: ["Who is Jaskirat?", "Explain ResearchGuard", "Show Velocity Venture impact"],
  },
  {
    id: "thanks",
    tag: "HEAD COACH // OUTRO",
    keywords: ["thanks", "thank", "awesome", "cool", "nice", "great", "bye", "cheers"],
    phrases: ["thank you", "good job"],
    answer:
      "Anytime! Ready to take it to the next set? Hit the Contact service line to send a message, or grab the Resume PDF before you head out.",
    actions: [
      { label: "Serve Contact Message", kind: "section", section: "CONTACT" },
      { label: "Download Resume PDF", kind: "resume" },
    ],
    suggestions: ["Start Full Match Tour", "Open Executive Dossier"],
  },
];

export const COACH_STARTER_PROMPTS = [
  "Who is Jaskirat?",
  "Explain ResearchGuard",
  "Show IoT project",
  "Hackathon wins?",
  "Backend & DB stack?",
  "What does the Referee do?",
];

export function askCoach(rawQuery: string): CoachReply {
  const cleaned = rawQuery.trim().toLowerCase();
  if (!cleaned) {
    return {
      text: "Call a question! Ask about Jaskirat's projects, trade-offs, internship impact, skills, hackathons, resume, or arena controls.",
      tag: "HEAD COACH // READY",
      actions: [
        { label: "Start Full Match Tour", kind: "tour" },
        { label: "Explore Projects", kind: "section", section: "PROJECTS" },
      ],
      suggestions: COACH_STARTER_PROMPTS.slice(0, 4),
    };
  }

  const tokens = cleaned
    .replace(/[^a-z0-9+.#\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  let best: KnowledgeEntry | null = null;
  let bestScore = 0;

  for (const entry of KNOWLEDGE_BASE) {
    let score = 0;

    for (const phrase of entry.phrases) {
      if (cleaned.includes(phrase)) score += 6;
    }

    for (const kw of entry.keywords) {
      if (tokens.includes(kw)) {
        score += 3;
      } else if (cleaned.includes(kw) && kw.length >= 4) {
        score += 1.8;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }

  if (best && bestScore >= 2) {
    return {
      text: best.answer,
      tag: best.tag,
      actions: best.actions,
      suggestions: best.suggestions,
    };
  }

  return {
    text: `I don't have that exact play in the scouting binder yet — try asking about ResearchGuard (Hybrid RAG), Harmoni Hand (IoT Glove), Enterprise ERP, Velocity Venture, GSSoC’25, Jaskirat's tech stack, MLH wins, Unstop leadership, resume, or the Referee.`,
    tag: "HEAD COACH // TIMEOUT",
    actions: [
      { label: "Open Dossier", kind: "dossier" },
      { label: "Start Full Match Tour", kind: "tour" },
      { label: "Call the Referee", kind: "referee" },
    ],
    suggestions: [
      "Explain ResearchGuard",
      "Show Velocity Venture impact",
      "Hackathon wins?",
      "How to contact him?",
    ],
  };
}
