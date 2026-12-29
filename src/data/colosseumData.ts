export type FigureId =
  | "PROJECTS"
  | "OVERVIEW"
  | "SKILLS"
  | "EXPERIENCE"
  | "LEADERSHIP"
  | "TROPHIES"
  | "ARSENAL"
  | "CONTACT";

export interface UndeadFigureNode {
  id: FigureId;
  index: string;
  label: string;
  code: string;
  title: string;
  archetype: string;
  jersey: string;
  pose:
    | "spiker"
    | "captain"
    | "setter"
    | "blocker"
    | "director"
    | "mvp"
    | "scout"
    | "server";
  side: "home" | "opposition";
  pos3d: [number, number, number];
  cameraPos: [number, number, number];
  cameraLook: [number, number, number];
}

export interface ArchNodeDetail {
  id: string;
  node: string;
  role: string;
  latency: string;
  detail: string;
  tradeoff: string;
}

export interface MetricComparison {
  label: string;
  beforeLabel: string;
  afterLabel: string;
  beforePct: number;
  afterPct: number;
  delta: string;
}

export interface GraveProject {
  id: string;
  rank: "S-RANK" | "A-RANK";
  timeline: string;
  role: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  overview: string;
  metricValue: string;
  metricLabel: string;
  metricHighlight: string;
  stack: string[];
  repoUrl: string;
  liveDemoUrl: string;
  architectureFlow: ArchNodeDetail[];
  metricsBars: MetricComparison[];
  tradeoffs: { title: string; note: string }[];
  steps: {
    receive: { label: string; title: string; text: string };
    set: { label: string; title: string; text: string };
    spike: { label: string; title: string; text: string };
  };
}

export interface TrophyItem {
  id: string;
  code: string;
  metric: string;
  title: string;
  detail: string;
  podiumHeight: string;
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  org: string;
  location: string;
  tag: string;
  metric: string;
  summary: string;
  overview: string;
  bullets: string[];
  metricsBars: MetricComparison[];
  tradeoffs: { title: string; note: string }[];
  stack: string[];
}

export type DeepDiveTarget =
  | { kind: "project"; id: string }
  | { kind: "experience"; id: string };

export const COLOSSEUM_META = {
  title: "JASKIRAT // SETTER",
  fullName: "Jaskirat Singh",
  subtitle:
    "Systems Architect & Software Developer — Distributed backends, Hybrid RAG & real-time IoT on a live 3D court.",
  bio: "Software Developer specializing in scalable web and backend architecture, Hybrid RAG pipelines, and real-time IoT systems. Driven by competitive problem-solving, critical analysis, and Agile team leadership.",
  email: "jaskirat.singh.dev@gmail.com",
  githubHandle: "Jaskirat-Singh77",
  githubUrl: "https://github.com/Jaskirat-Singh77",
  resumePath: "/Jaskirat_Singh_Resume.pdf",
};

export const COURT_3D_POINTS = {
  serveOrigin: [10.4, 0.85, 3.1] as [number, number, number],
  aceTarget: [-7.6, 0.28, -3.4] as [number, number, number],
  oobTarget: [-5.6, 0.28, -6.9] as [number, number, number],
};

export const UNDEAD_FIGURES: Record<FigureId, UndeadFigureNode> = {
  OVERVIEW: {
    id: "OVERVIEW",
    index: "01",
    label: "OVERVIEW",
    code: "OVR",
    title: "Team Captain — Identity",
    archetype: "Team Captain",
    jersey: "01",
    pose: "captain",
    side: "home",
    pos3d: [-6.1, 0, -2.15],
    cameraPos: [-8.6, 6.8, 12.4],
    cameraLook: [-2.8, 0.2, -0.4],
  },
  PROJECTS: {
    id: "PROJECTS",
    index: "02",
    label: "PROJECTS",
    code: "PRJ",
    title: "Wing Spiker — Featured Builds",
    archetype: "Signature Plays",
    jersey: "04",
    pose: "spiker",
    side: "opposition",
    pos3d: [2.1, 0, -2.15],
    cameraPos: [2.4, 5.2, 12.6],
    cameraLook: [1.4, 0.1, -0.6],
  },
  SKILLS: {
    id: "SKILLS",
    index: "03",
    label: "SKILLS",
    code: "SKL",
    title: "Setter Engine — Core Stack",
    archetype: "Tactical Blueprint",
    jersey: "09",
    pose: "setter",
    side: "home",
    pos3d: [-6.1, 0, 2.15],
    cameraPos: [-1.0, 15.8, 5.8],
    cameraLook: [-0.8, -0.6, 1.4],
  },
  EXPERIENCE: {
    id: "EXPERIENCE",
    index: "04",
    label: "EXPERIENCE",
    code: "EXP",
    title: "Middle Blocker — Track Record",
    archetype: "Work History",
    jersey: "11",
    pose: "blocker",
    side: "home",
    pos3d: [-2.1, 0, -2.15],
    cameraPos: [-4.2, 4.4, 11.2],
    cameraLook: [-1.4, 0.1, -0.8],
  },
  LEADERSHIP: {
    id: "LEADERSHIP",
    index: "05",
    label: "LEADERSHIP",
    code: "LDR",
    title: "Floor General — Leadership",
    archetype: "Command & Ops",
    jersey: "07",
    pose: "director",
    side: "home",
    pos3d: [-2.1, 0, 2.15],
    cameraPos: [-0.4, 9.6, 13.8],
    cameraLook: [-0.8, 0.0, 1.0],
  },
  TROPHIES: {
    id: "TROPHIES",
    index: "06",
    label: "TROPHIES",
    code: "MVP",
    title: "MVP Honors — Scoreboard",
    archetype: "Achievements",
    jersey: "10",
    pose: "mvp",
    side: "opposition",
    pos3d: [2.1, 0, 2.15],
    cameraPos: [6.4, 5.8, 12.2],
    cameraLook: [1.6, 0.1, 0.6],
  },
  ARSENAL: {
    id: "ARSENAL",
    index: "07",
    label: "ARSENAL",
    code: "LNK",
    title: "Scouting Pass — Links & CV",
    archetype: "Profiles & Ticket",
    jersey: "05",
    pose: "scout",
    side: "opposition",
    pos3d: [6.1, 0, -2.15],
    cameraPos: [10.6, 7.6, 10.8],
    cameraLook: [2.2, 0.1, -0.4],
  },
  CONTACT: {
    id: "CONTACT",
    index: "08",
    label: "CONTACT",
    code: "SRV",
    title: "Service Line — Contact",
    archetype: "Over-the-Shoulder Serve",
    jersey: "12",
    pose: "server",
    side: "opposition",
    pos3d: [6.1, 0, 2.15],
    cameraPos: [13.0, 4.1, 3.6],
    cameraLook: [-3.8, 0.2, -0.8],
  },
};

export const FIGURE_ORDER: FigureId[] = [
  "OVERVIEW",
  "PROJECTS",
  "SKILLS",
  "EXPERIENCE",
  "LEADERSHIP",
  "TROPHIES",
  "ARSENAL",
  "CONTACT",
];

export interface TourBeat {
  id: string;
  section: FigureId;
  durationMs: number;
  label: string;
  caption: string;
  deepDive?: DeepDiveTarget;
  serveAceFinale?: boolean;
}

// Complete cinematic match script: serves over the net to Overview, passes across all 8 court zones,
// opens a live tactical clipboard showcase, and closes with a Service Ace finale.
export const TOUR_SCRIPT: TourBeat[] = [
  {
    id: "beat-overview",
    section: "OVERVIEW",
    durationMs: 3600,
    label: "OPENING PLAY // CAPTAIN",
    caption: "Ball served over the net to Team Captain — distributed backends, Hybrid RAG & real-time IoT.",
  },
  {
    id: "beat-projects",
    section: "PROJECTS",
    durationMs: 3400,
    label: "SET TO SPIKER // PROJECTS",
    caption: "3 flagship builds loaded on the fanned deck.",
  },
  {
    id: "beat-rg-sheet",
    section: "PROJECTS",
    durationMs: 5200,
    label: "SPOTLIGHT // RESEARCHGUARD",
    caption: "Opening coach's clipboard: Hybrid RAG cutting 15 papers to top 4 chunks (73%+ reduction).",
    deepDive: { kind: "project", id: "researchguard" },
  },
  {
    id: "beat-skills",
    section: "SKILLS",
    durationMs: 3600,
    label: "OVERHEAD // TACTICAL STACK",
    caption: "Top-down tactical view: Backend & DBs, AI/RAG pipelines, and Web/IoT edge tools.",
  },
  {
    id: "beat-experience",
    section: "EXPERIENCE",
    durationMs: 3600,
    label: "MIDDLE BLOCK // EXPERIENCE",
    caption: "Velocity Venture ERP internship & GSSoC’25 open-source contributions.",
  },
  {
    id: "beat-exp-sheet",
    section: "EXPERIENCE",
    durationMs: 4600,
    label: "SPOTLIGHT // VELOCITY VENTURE",
    caption: "Normalized PostgreSQL schemas & 10+ REST APIs cutting manual delays by ~40%.",
    deepDive: { kind: "experience", id: "velocity-venture" },
  },
  {
    id: "beat-leadership",
    section: "LEADERSHIP",
    durationMs: 3200,
    label: "FLOOR GENERAL // LEADERSHIP",
    caption: "Unstop Campus Ambassador — team management, delegation & campus tech ops.",
  },
  {
    id: "beat-trophies",
    section: "TROPHIES",
    durationMs: 3600,
    label: "PODIUM // TROPHIES",
    caption: "600+ DSA solved · 2× MLH Champion · 2× 1st @ CU Project Expo · 2× Academic Achiever.",
  },
  {
    id: "beat-arsenal",
    section: "ARSENAL",
    durationMs: 3400,
    label: "SCOUTING PASS // LINKS & CV",
    caption: "All-access match pass with PDF Resume download & GitHub/LeetCode/Codolio links.",
  },
  {
    id: "beat-contact",
    section: "CONTACT",
    durationMs: 4200,
    label: "MATCH POINT // SERVICE ACE",
    caption: "Closing out the set with a Service Ace — ready to connect or collaborate!",
    serveAceFinale: true,
  },
];

export const GRAVE_PROJECTS: GraveProject[] = [
  {
    id: "researchguard",
    rank: "S-RANK",
    timeline: "2025",
    role: "Sole Systems Architect",
    title: "ResearchGuard (Hybrid RAG Fact-Checker)",
    shortTitle: "ResearchGuard",
    subtitle: "Biomedical Claim Verification Engine",
    overview:
      "Built to verify scientific and biomedical claims directly against peer-reviewed Europe PMC literature without falling prey to dense-context LLM hallucinations. Combines lexical precision with semantic recall and enforces deterministic citation gating before showing any verdict.",
    metricValue: "73%+",
    metricLabel: "Chunk Reduction",
    metricHighlight: "73%+ Chunk Reduction",
    stack: ["Python", "Streamlit", "Groq API", "BM25", "BGE Embeddings"],
    repoUrl: "https://github.com/Jaskirat-Singh77",
    liveDemoUrl: "https://github.com/Jaskirat-Singh77",
    architectureFlow: [
      {
        id: "ingest",
        node: "Europe PMC Ingestion",
        role: "Corpus Loader",
        latency: "~1.2s",
        detail: "Fetches & segments 15 peer-reviewed biomedical papers into overlapping semantic chunks.",
        tradeoff: "Fixed overlap increased index size slightly (~15%) but prevented sentence splits across clinical dosages.",
      },
      {
        id: "rrf",
        node: "BM25 + BGE + RRF Fusion",
        role: "Hybrid Ranker",
        latency: "~180ms",
        detail: "Combines sparse BM25 exact-term matching with dense BGE semantic embeddings via Reciprocal Rank Fusion.",
        tradeoff: "Chosen over pure vector search because exact drug names, gene IDs, and acronyms frequently miss in embedding space.",
      },
      {
        id: "guard",
        node: "Groq LLM + Anti-Hallucination Guard",
        role: "Verifier Gate",
        latency: "~420ms",
        detail: "Evaluates only the top 4 chunks and deterministically blocks any assertion lacking verbatim evidence.",
        tradeoff: "Slightly stricter rejection rate on ambiguous claims in exchange for near-zero unsupported outputs.",
      },
    ],
    metricsBars: [
      {
        label: "Retrieved Context Load",
        beforeLabel: "15 full papers",
        afterLabel: "Top 4 chunks",
        beforePct: 100,
        afterPct: 27,
        delta: "-73%",
      },
      {
        label: "Citation Grounding",
        beforeLabel: "Unchecked LLM",
        afterLabel: "Deterministic Guard",
        beforePct: 48,
        afterPct: 96,
        delta: "HIGH",
      },
    ],
    tradeoffs: [
      {
        title: "Why Hybrid RRF instead of Cross-Encoder Reranking?",
        note: "Cross-encoders added noticeable CPU latency for interactive Streamlit sessions. Reciprocal Rank Fusion preserved strong precision across medical terms at a fraction of the compute cost.",
      },
      {
        title: "What Broke First",
        note: "Dense embeddings initially ranked abstract-style background paragraphs ahead of concrete trial results. Weighting BM25 terms for dosage/outcome keywords fixed ranking immediately.",
      },
    ],
    steps: {
      receive: {
        label: "01 Receive",
        title: "Dense Biomedical Context Overload",
        text: "15 dense Europe PMC biomedical papers causing LLM hallucinations, noisy retrieval, and ungrounded medical summaries.",
      },
      set: {
        label: "02 Set",
        title: "Hybrid RRF + Anti-Hallucination Guard",
        text: "Fused BM25 lexical matching with BGE dense embeddings using Reciprocal Rank Fusion (RRF), paired with Groq API inference and a deterministic Anti-Hallucination Guard in Python and Streamlit.",
      },
      spike: {
        label: "03 Spike",
        title: "73%+ Chunk Reduction & Grounded Output",
        text: "73%+ chunk reduction (filtering 15 papers down to the top 4 high-signal chunks) with deterministic citation verification.",
      },
    },
  },
  {
    id: "harmoni-hand",
    rank: "S-RANK",
    title: "Harmoni Hand (AI IoT Music Glove)",
    shortTitle: "Harmoni Hand",
    timeline: "2025",
    role: "Embedded & AI Lead",
    subtitle: "Real-Time Gesture-to-Audio Telemetry",
    overview:
      "A wearable AI musical instrument translating hand orientation, finger bend, and proximity gestures into expressive real-time audio. Engineered for live stage demos where end-to-end latency above 100ms breaks the player's sense of physical rhythm.",
    metricValue: "<100ms",
    metricLabel: "Latency · 90%+ Acc",
    metricHighlight: "<100ms Latency · 90%+ Accuracy",
    stack: [
      "C++",
      "Arduino",
      "Python",
      "IMU Sensors",
      "Flex Sensors",
      "ToF Sensors",
      "OpenAI API",
      "Gemini API",
      "ElevenLabs",
    ],
    repoUrl: "https://github.com/Jaskirat-Singh77",
    liveDemoUrl: "https://github.com/Jaskirat-Singh77",
    architectureFlow: [
      {
        id: "sensors",
        node: "Arduino Sensor Array",
        role: "Edge Capture",
        latency: "~12ms",
        detail: "Samples IMU acceleration/gyro, finger Flex resistance, and Time-of-Flight (ToF) distance at 500+ readings/min.",
        tradeoff: "Used lightweight moving-average smoothing on-device instead of heavy FFT to keep serial buffers deterministic.",
      },
      {
        id: "classifier",
        node: "Python Gesture Decoder",
        role: "Signal Classifier",
        latency: "~28ms",
        detail: "Normalizes sensor telemetry across 3 curated motion datasets, achieving 90%+ gesture detection accuracy.",
        tradeoff: "Multi-sensor fusion eliminated false triggers from incidental wrist shakes compared to single-IMU prototypes.",
      },
      {
        id: "audio",
        node: "AI Audio Synthesis",
        role: "Output Engine",
        latency: "~55ms",
        detail: "Routes decoded gesture intents through OpenAI, Gemini, and ElevenLabs for expressive sound generation.",
        tradeoff: "Pre-warmed sound templates and cached stems handled network jitter cleanly during live hackathon demos.",
      },
    ],
    metricsBars: [
      {
        label: "End-to-End Response Latency",
        beforeLabel: "Naive loop (~240ms)",
        afterLabel: "Pipelined (<100ms)",
        beforePct: 100,
        afterPct: 38,
        delta: "-60%",
      },
      {
        label: "Gesture Detection Accuracy",
        beforeLabel: "Single sensor (~68%)",
        afterLabel: "IMU+Flex+ToF (90%+)",
        beforePct: 68,
        afterPct: 92,
        delta: "+24%",
      },
    ],
    tradeoffs: [
      {
        title: "Why Combine IMU, Flex & ToF Together?",
        note: "Flex sensors alone misread rotated gestures, while IMU alone missed subtle finger curls. Adding ToF depth gave clean separation across 3 datasets at >90% accuracy.",
      },
      {
        title: "What Broke First",
        note: "Raw serial framing dropped packets during fast hand flicks. Switching to compact fixed-width delimited frames kept 500+ readings/min rock steady.",
      },
    ],
    steps: {
      receive: {
        label: "01 Receive",
        title: "High-Frequency Wearable Telemetry",
        text: "Need real-time gesture-to-audio translation from noisy physical sensors without perceptible musical lag.",
      },
      set: {
        label: "02 Set",
        title: "Embedded Sensor Fusion + AI Audio Pipeline",
        text: "Arduino C++ firmware fusing IMU, Flex, and ToF sensor streams into a Python classifier integrated with OpenAI API, Gemini API, and ElevenLabs audio generation.",
      },
      spike: {
        label: "03 Spike",
        title: "<100ms Response & 90%+ Accuracy",
        text: "Processes 500+ sensor readings/min across 3 datasets with <100 ms latency and 90%+ gesture detection accuracy.",
      },
    },
  },
  {
    id: "enterprise-erp",
    rank: "A-RANK",
    timeline: "SUMMER 2025",
    role: "Software Developer Intern",
    title: "Enterprise ERP Backend",
    shortTitle: "Enterprise ERP",
    subtitle: "Multi-Module Relational Service Architecture",
    overview:
      "Production ERP backend powering inventory management and employee operational workflows at Velocity Venture. Replaced fragmented manual spreadsheets and repetitive status syncs with normalized PostgreSQL persistence and clean RESTful service contracts.",
    metricValue: "~40%",
    metricLabel: "Delay Reduction",
    metricHighlight: "~40% Workflow Delay Reduction",
    stack: ["PostgreSQL", "SQL", "Python", "REST APIs", "Agile SDLC"],
    repoUrl: "https://github.com/Jaskirat-Singh77",
    liveDemoUrl: "https://github.com/Jaskirat-Singh77",
    architectureFlow: [
      {
        id: "api",
        node: "10+ REST API Contracts",
        role: "HTTP Gateway",
        latency: "~45ms",
        detail: "Versioned REST endpoints serving 6+ operational business modules with strict schema validation.",
        tradeoff: "Strict request validation added minor boilerplate upfront but prevented malformed writes from corrupting inventory ledgers.",
      },
      {
        id: "service",
        node: "Reusable Service Layer",
        role: "Domain Logic",
        latency: "~60ms",
        detail: "Encapsulates shared workflow rules and automated cross-module data synchronization jobs.",
        tradeoff: "Decoupling logic from route handlers cut duplicated SQL across modules and sped up Agile sprint reviews.",
      },
      {
        id: "pg",
        node: "Normalized PostgreSQL",
        role: "Source of Truth",
        latency: "~18ms",
        detail: "Indexed 3NF relational tables enforcing referential integrity across inventory & staff tables.",
        tradeoff: "Chose normalized schemas over quick JSON blobs to guarantee consistent cross-department reporting.",
      },
    ],
    metricsBars: [
      {
        label: "Manual Workflow Delays",
        beforeLabel: "Manual sync baseline",
        afterLabel: "Automated sync",
        beforePct: 100,
        afterPct: 60,
        delta: "-40%",
      },
      {
        label: "API Module Coverage",
        beforeLabel: "Fragmented scripts",
        afterLabel: "10+ APIs / 6+ modules",
        beforePct: 30,
        afterPct: 95,
        delta: "UNIFIED",
      },
    ],
    tradeoffs: [
      {
        title: "Why Normalized PostgreSQL over NoSQL?",
        note: "ERP inventory and employee approvals depend on atomic transactions and strict foreign keys. PostgreSQL prevented silent drift across 6+ business modules.",
      },
      {
        title: "What I Learned",
        note: "Working inside Agile sprint ceremonies taught me to design reusable service boundaries early so feature additions never trigger cascading schema rewrites.",
      },
    ],
    steps: {
      receive: {
        label: "01 Receive",
        title: "Fragmented Operational Workflows",
        text: "Fragmented manual data sync and unnormalized records slowing down 6+ core business workflows.",
      },
      set: {
        label: "02 Set",
        title: "Normalized Relational Core & Service Layer",
        text: "Architected normalized PostgreSQL schemas, 10+ REST APIs, and a reusable Python backend service layer powering inventory management and employee workflows under Agile SDLC.",
      },
      spike: {
        label: "03 Spike",
        title: "~40% Manual Delay Reduction",
        text: "Automated cross-module synchronization cutting manual workflow delays by ~40% across 6+ ERP modules.",
      },
    },
  },
];

export const SKILL_CATEGORIES = [
  {
    id: "backend",
    title: "Backend & Databases",
    code: "01 // CORE",
    items: ["C++", "Python", "Java", "SQL", "PostgreSQL", "MongoDB", "REST APIs"],
  },
  {
    id: "ai-rag",
    title: "AI & RAG Pipelines",
    code: "02 // INTELLIGENCE",
    items: [
      "OpenAI API",
      "Gemini API",
      "Groq API",
      "BM25",
      "BGE Embeddings",
      "ElevenLabs",
    ],
  },
  {
    id: "web-iot",
    title: "Web & IoT Hardware",
    code: "03 // EDGE",
    items: [
      "Full-Stack Web Development",
      "Streamlit",
      "Arduino",
      "IMU/Flex/ToF Sensors",
    ],
  },
];

export const EXPERIENCE_TIMELINE: ExperienceItem[] = [
  {
    id: "velocity-venture",
    period: "SUMMER 2025",
    role: "Software Developer Intern",
    org: "Velocity Venture",
    location: "Agile Engineering Team",
    tag: "AGILE SDLC // PRODUCTION ERP",
    metric: "-40% DELAY",
    summary:
      "Full SDLC in an Agile team: normalized PostgreSQL schemas, 10+ REST APIs, 6+ ERP modules for inventory & employee workflows, automated data sync.",
    overview:
      "Owned end-to-end backend deliverables across the full software development lifecycle—gathering operational requirements, normalizing PostgreSQL schemas, implementing 10+ REST APIs, and coordinating QA/deployments across Agile sprints.",
    bullets: [
      "Delivered 10+ REST APIs & reusable service layers across 6+ ERP modules.",
      "Designed normalized PostgreSQL schemas for inventory & employee workflows.",
      "Automated cross-module data sync to eliminate manual handoffs.",
    ],
    metricsBars: [
      {
        label: "Manual Workflow Latency",
        beforeLabel: "Baseline manual sync",
        afterLabel: "Automated pipeline",
        beforePct: 100,
        afterPct: 60,
        delta: "-40%",
      },
      {
        label: "Module Integration",
        beforeLabel: "Ad-hoc tables",
        afterLabel: "6+ unified modules",
        beforePct: 35,
        afterPct: 95,
        delta: "10+ APIs",
      },
    ],
    tradeoffs: [
      {
        title: "Reusable Service Abstraction",
        note: "Shared validation and sync services initially took an extra sprint day to design, but cut delivery time for modules 4–6 dramatically.",
      },
    ],
    stack: ["PostgreSQL", "SQL", "Python", "REST APIs", "Agile SDLC"],
  },
  {
    id: "gssoc",
    period: "2025",
    role: "Open-Source Contributor",
    org: "GSSoC’25",
    location: "Remote · Distributed Repos",
    tag: "OPEN SOURCE // COLLABORATION",
    metric: "SHIPPED PRs",
    summary:
      "Contributed production pull requests and collaborated across distributed open-source repositories.",
    overview:
      "Collaborated asynchronously with maintainers and contributors across community repositories—triaging issues, isolating root causes, writing maintainable patches, and addressing peer code review feedback cleanly.",
    bullets: [
      "Shipped modular features and bug fixes under peer code reviews.",
      "Maintained clean Git histories and documentation across team workflows.",
    ],
    metricsBars: [
      {
        label: "Code Review Readiness",
        beforeLabel: "First draft",
        afterLabel: "Maintainer standards",
        beforePct: 60,
        afterPct: 94,
        delta: "CLEAN PRs",
      },
    ],
    tradeoffs: [
      {
        title: "Minimal Focused Diffs",
        note: "Learned to scope PRs tightly to the issue at hand rather than sneaking unrelated refactors in, making maintainer reviews faster and safer.",
      },
    ],
    stack: ["Git", "GitHub", "Python", "Web Dev", "Code Review"],
  },
];

export const LEADERSHIP_RECORD = {
  role: "Unstop Campus Ambassador",
  headline: "Squad Coordination & Campus Tech Orchestration",
  summary:
    "Managing teams, delegating roles and tasks efficiently, and orchestrating campus tech initiatives.",
  pillars: [
    {
      code: "01",
      title: "Team Management",
      detail: "Led cross-functional campus teams across technical campaigns and coding events.",
    },
    {
      code: "02",
      title: "Role Delegation",
      detail: "Structured clear ownership across logistics, outreach, and technical execution.",
    },
    {
      code: "03",
      title: "Event Orchestration",
      detail: "Coordinated hackathons, workshops, and competitive programming drives.",
    },
  ],
};

export const TROPHY_VAULT: TrophyItem[] = [
  {
    id: "dsa",
    code: "01",
    metric: "600+",
    title: "DSA Problems Solved",
    detail: "C++ / LeetCode / Codolio",
    podiumHeight: "lg:pb-12",
  },
  {
    id: "mlh",
    code: "02",
    metric: "2×",
    title: "MLH Hackathon Champ",
    detail: "1st @ Brainwave 2.0 DTU & HackByte 3.0 IIITDM",
    podiumHeight: "lg:pb-20",
  },
  {
    id: "expo",
    code: "03",
    metric: "2×",
    title: "1st @ CU Project Expo",
    detail: "Out of 1,000+ submissions",
    podiumHeight: "lg:pb-14",
  },
  {
    id: "academic",
    code: "04",
    metric: "2×",
    title: "Academic Achiever",
    detail: "Chandigarh University",
    podiumHeight: "lg:pb-8",
  },
];

export const ARSENAL_LINKS = [
  {
    id: "github",
    label: "GitHub",
    handle: "@Jaskirat-Singh77",
    href: "https://github.com/Jaskirat-Singh77",
  },
  {
    id: "leetcode",
    label: "LeetCode",
    handle: "600+ Solved",
    href: "https://leetcode.com/",
  },
  {
    id: "codolio",
    label: "Codolio",
    handle: "Competitive Profile",
    href: "https://codolio.com/",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "Jaskirat Singh",
    href: "https://www.linkedin.com/",
  },
];
