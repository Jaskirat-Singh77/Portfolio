"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Clapperboard,
  ClipboardList,
  ExternalLink,
  MessageSquareText,
  X,
} from "lucide-react";
import {
  DeepDiveTarget,
  EXPERIENCE_TIMELINE,
  GRAVE_PROJECTS,
} from "@/data/colosseumData";
import { useDialogFocus } from "@/lib/useDialogFocus";
import { VolleyballIcon } from "./VolleyballIcon";

type SheetTab = "overview" | "architecture" | "metrics" | "tradeoffs";

function GitHubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

const SHEET_TABS: {
  id: SheetTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "overview", label: "Scout", icon: ClipboardList },
  { id: "architecture", label: "Rally", icon: VolleyballIcon },
  { id: "metrics", label: "Box Score", icon: BarChart3 },
  { id: "tradeoffs", label: "Film Room", icon: Clapperboard },
];

// Coordinates on the SVG half-court tactical whiteboard (viewBox 0 0 420 156)
const PUCK_COORDS = [
  { cx: 74, cy: 112, code: "R", touch: "RECEIVE" },
  { cx: 210, cy: 48, code: "S", touch: "SET" },
  { cx: 346, cy: 94, code: "K", touch: "SPIKE" },
];

function DeepDiveSheetInner({
  target,
  onClose,
  onSelectTarget,
  onInspectStep,
  onAskCoach,
}: {
  target: DeepDiveTarget;
  onClose: () => void;
  onSelectTarget: (t: DeepDiveTarget) => void;
  onInspectStep: (token: string) => void;
  onAskCoach?: (prompt: string) => void;
}) {
  const [tab, setTab] = useState<SheetTab>("overview");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const sheetRef = useRef<HTMLElement>(null);

  useDialogFocus({
    open: true,
    containerRef: sheetRef,
    onClose,
    trapFocus: true,
  });

  const projectIdx =
    target.kind === "project"
      ? Math.max(
          0,
          GRAVE_PROJECTS.findIndex((p) => p.id === target.id)
        )
      : -1;
  const expIdx =
    target.kind === "experience"
      ? Math.max(
          0,
          EXPERIENCE_TIMELINE.findIndex((e) => e.id === target.id)
        )
      : -1;

  const project = target.kind === "project" ? GRAVE_PROJECTS[projectIdx] : null;
  const experience = target.kind === "experience" ? EXPERIENCE_TIMELINE[expIdx] : null;

  const jerseyNumber = project
    ? ["04", "09", "12"][projectIdx] ?? "04"
    : ["11", "07"][expIdx] ?? "11";

  const handleTab = (next: SheetTab) => {
    setTab(next);
    onInspectStep(`${target.kind}:${target.id}:tab:${next}`);
  };

  const handleCycle = (dir: -1 | 1) => {
    if (project) {
      const next =
        GRAVE_PROJECTS[(projectIdx + dir + GRAVE_PROJECTS.length) % GRAVE_PROJECTS.length];
      onSelectTarget({ kind: "project", id: next.id });
    } else if (experience) {
      const next =
        EXPERIENCE_TIMELINE[
          (expIdx + dir + EXPERIENCE_TIMELINE.length) % EXPERIENCE_TIMELINE.length
        ];
      onSelectTarget({ kind: "experience", id: next.id });
    }
  };

  const activeNodeIdx = project
    ? Math.max(
        0,
        project.architectureFlow.findIndex((n) => n.id === selectedNodeId)
      )
    : 0;
  const activeArchNode = project ? project.architectureFlow[activeNodeIdx] : null;
  const activePuck = PUCK_COORDS[activeNodeIdx] ?? PUCK_COORDS[0];

  const metricsBars = project?.metricsBars ?? experience?.metricsBars ?? [];
  const tradeoffs = project?.tradeoffs ?? experience?.tradeoffs ?? [];
  const stack = project?.stack ?? experience?.stack ?? [];

  const coachPrompt = project
    ? `Explain ${project.shortTitle}`
    : `Tell me about ${experience?.org}`;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deepdive-sheet-title"
    >
      {/* Flat dark dim backdrop — zero blur overhead over WebGL */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
        onClick={onClose}
        className="absolute inset-0"
        style={{ background: "var(--overlay-backdrop)" }}
      />

      {/* Silky 60fps Solid Editorial Match Sheet (zero backdrop-filter lag on scroll!) */}
      <motion.aside
        ref={sheetRef}
        tabIndex={-1}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "tween", duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        className="clipboard-surface relative z-10 flex h-full w-full max-w-[640px] flex-col overflow-hidden border-l will-change-transform sm:rounded-l-[24px]"
        style={{ borderColor: "var(--border)" }}
      >
        {/* Crisp single 2px top accent bar (refined broadcast line) */}
        <div
          aria-hidden="true"
          className="h-[2px] w-full shrink-0"
          style={{
            background: "linear-gradient(90deg, var(--accent), var(--accent-2), transparent)",
          }}
        />

        {/* Refined Editorial Header */}
        <div
          className="relative z-10 shrink-0 border-b px-6 pt-6 pb-5 sm:px-8"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              {/* Sleek Jersey Number Stamp */}
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-mono text-lg font-bold tracking-tight"
                style={{
                  background: "var(--accent-soft)",
                  color: "var(--accent-text)",
                  border: "1px solid var(--border-strong)",
                }}
              >
                #{jerseyNumber}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em]">
                  <span className="font-bold" style={{ color: "var(--accent-2-text)" }}>
                    {project
                      ? `SET 0${projectIdx + 1} · ${project.rank === "S-RANK" ? "FLAGSHIP" : "PRODUCTION"}`
                      : `MATCH LOG 0${expIdx + 1}`}
                  </span>
                  <span style={{ color: "var(--muted)" }}>·</span>
                  <span style={{ color: "var(--muted)" }}>
                    {project ? project.timeline : experience?.period}
                  </span>
                </div>

                <h2
                  id="deepdive-sheet-title"
                  className="mt-1 font-display text-2xl font-bold leading-tight tracking-tight sm:text-[28px]"
                  style={{ color: "var(--ink)" }}
                >
                  {project ? project.shortTitle : `${experience?.role}`}
                </h2>
                <p className="mt-0.5 text-xs" style={{ color: "var(--muted)" }}>
                  {project
                    ? `${project.subtitle} — ${project.role}`
                    : `${experience?.org} · ${experience?.location}`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close match sheet"
              className="ui-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Clean Keyboard-Accessible Tab Strip + Impact Stat */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Playbook views"
              className="flex items-center gap-1"
              onKeyDown={(e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                e.preventDefault();
                const idx = SHEET_TABS.findIndex((t) => t.id === tab);
                const dir = e.key === "ArrowRight" ? 1 : -1;
                const next = SHEET_TABS[(idx + dir + SHEET_TABS.length) % SHEET_TABS.length];
                handleTab(next.id);
              }}
            >
              {SHEET_TABS.map(({ id, label, icon: Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    tabIndex={active ? 0 : -1}
                    onClick={() => handleTab(id)}
                    className="relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold transition-colors cursor-pointer"
                    style={{
                      color: active ? "var(--accent-ink)" : "var(--muted)",
                    }}
                  >
                    {active && (
                      <motion.span
                        layoutId="match-sheet-tab"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full"
                        style={{
                          background: "linear-gradient(135deg, var(--accent), var(--accent-cta-end))",
                        }}
                      />
                    )}
                    <Icon className="relative z-10 h-3 w-3" />
                    <span className="relative z-10 hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-baseline gap-2">
              <span
                className="font-mono text-2xl font-bold leading-none tracking-tight"
                style={{ color: "var(--accent-text)" }}
              >
                {project ? project.metricValue : experience?.metric}
              </span>
              {project && (
                <span className="font-mono text-[9px] uppercase tracking-widest" style={{ color: "var(--muted)" }}>
                  {project.metricLabel}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Ultra-Smooth Isolated Scroll Body */}
        <div className="smooth-scroll relative z-10 flex-1 px-6 py-6 sm:px-8">
          <AnimatePresence mode="wait">
            {/* 01 // SCOUT */}
            {tab === "overview" && (
              <motion.div
                key="tab-scout"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="space-y-6"
              >
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--accent-2-text)" }}>
                    Scouting Report
                  </div>
                  <p className="mt-2.5 text-[15px] leading-relaxed" style={{ color: "var(--ink)" }}>
                    {project ? project.overview : experience?.overview}
                  </p>
                </div>

                <div className="h-px w-full" style={{ background: "var(--border)" }} />

                {project ? (
                  <div className="space-y-3">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--accent-2-text)" }}>
                      3-Touch Match Play
                    </div>
                    {(["receive", "set", "spike"] as const).map((k, i) => {
                      const s = project.steps[k];
                      return (
                        <div
                          key={k}
                          className="flex gap-4 rounded-2xl p-4"
                          style={{ background: "var(--card-sub)" }}
                        >
                          <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold"
                            style={{
                              background: i === 2 ? "var(--accent)" : "var(--chip-bg)",
                              color: i === 2 ? "var(--accent-ink)" : "var(--accent-2)",
                            }}
                          >
                            {i === 0 ? "R" : i === 1 ? "S" : "K"}
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--accent-text)" }}>
                                {s.label}
                              </span>
                              <span className="font-display text-sm font-bold" style={{ color: "var(--ink)" }}>
                                {s.title}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                              {s.text}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--accent-2-text)" }}>
                      Key Contributions
                    </div>
                    {experience?.bullets.map((b, i) => (
                      <div
                        key={b}
                        className="flex items-start gap-3.5 rounded-2xl p-4 text-sm"
                        style={{ background: "var(--card-sub)", color: "var(--ink)" }}
                      >
                        <span className="font-mono text-xs font-bold" style={{ color: "var(--accent-text)" }}>
                          0{i + 1}
                        </span>
                        <span className="leading-relaxed">{b}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--accent-2-text)" }}>
                    Lineup &amp; Stack
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg px-2.5 py-1 font-mono text-[11px]"
                        style={{
                          background: "var(--chip-bg)",
                          color: "var(--ink)",
                          border: "1px solid var(--border)",
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* 02 // RALLY (Interactive Half-Court Play Diagram) */}
            {tab === "architecture" && (
              <motion.div
                key="tab-rally"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="space-y-5"
              >
                {project && activeArchNode ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--accent-2-text)" }}>
                        Tactical Play · Select a Stage Puck
                      </span>
                    </div>

                    <div
                      className="overflow-hidden rounded-2xl p-3"
                      style={{
                        background: "var(--card-sub)",
                        border: "1px solid var(--border)",
                      }}
                    >
                      <svg viewBox="0 0 420 156" className="w-full">
                        <rect x="14" y="14" width="392" height="128" rx="12" fill="none" stroke="var(--border)" strokeWidth="1.25" />
                        <line x1="14" y1="62" x2="406" y2="62" stroke="var(--border)" strokeWidth="1.25" strokeDasharray="5 6" />
                        <line x1="210" y1="14" x2="210" y2="142" stroke="var(--border)" strokeWidth="1" />

                        {/* Smooth parabolic rally arcs */}
                        <path
                          d="M 74 112 Q 130 22 210 48"
                          fill="none"
                          stroke="var(--accent-2)"
                          strokeWidth="2"
                          strokeDasharray="5 6"
                          opacity="0.65"
                        />
                        <path
                          d="M 210 48 Q 290 12 346 94"
                          fill="none"
                          stroke="var(--accent)"
                          strokeWidth="2"
                          strokeDasharray="5 6"
                          opacity="0.85"
                        />

                        {/* Animated active ring marker */}
                        <motion.g
                          animate={{ x: activePuck.cx, y: activePuck.cy }}
                          transition={{ type: "spring", stiffness: 260, damping: 24 }}
                        >
                          <circle r="24" fill="var(--accent-soft)" />
                          <circle r="24" fill="none" stroke="var(--accent)" strokeWidth="1.5" opacity="0.85" />
                        </motion.g>

                        {project.architectureFlow.map((node, idx) => {
                          const coord = PUCK_COORDS[idx] ?? PUCK_COORDS[0];
                          const isSelected = idx === activeNodeIdx;
                          return (
                            <g
                              key={node.id}
                              onClick={() => {
                                setSelectedNodeId(node.id);
                                onInspectStep(`project:${project.id}:node:${node.id}`);
                              }}
                              className="cursor-pointer"
                            >
                              <circle
                                cx={coord.cx}
                                cy={coord.cy}
                                r="17"
                                fill={isSelected ? "var(--accent)" : "#141821"}
                                stroke={isSelected ? "#FFFFFF" : "var(--accent-2)"}
                                strokeWidth="2"
                              />
                              <text
                                x={coord.cx}
                                y={coord.cy + 4}
                                textAnchor="middle"
                                fontSize="12"
                                fontWeight="800"
                                fontFamily="monospace"
                                fill={isSelected ? "var(--accent-ink)" : "#F8FAFC"}
                              >
                                {coord.code}
                              </text>
                              <text
                                x={coord.cx}
                                y={coord.cy + 33}
                                textAnchor="middle"
                                fontSize="9"
                                fontWeight="600"
                                fontFamily="monospace"
                                fill={isSelected ? "var(--accent-2)" : "rgba(248,250,252,0.62)"}
                              >
                                {coord.touch} · {node.latency}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {project.architectureFlow.map((node, idx) => {
                        const isSelected = idx === activeNodeIdx;
                        return (
                          <button
                            key={node.id}
                            type="button"
                            onClick={() => {
                              setSelectedNodeId(node.id);
                              onInspectStep(`project:${project.id}:node:${node.id}`);
                            }}
                            className="rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer"
                            style={{
                              background: isSelected ? "var(--accent-soft)" : "var(--card-sub)",
                              border: `1px solid ${isSelected ? "var(--accent)" : "transparent"}`,
                            }}
                          >
                            <div className="font-mono text-[9px] font-bold tracking-widest" style={{ color: isSelected ? "var(--accent)" : "var(--accent-2)" }}>
                              0{idx + 1} · {node.latency}
                            </div>
                            <div className="mt-0.5 truncate font-display text-xs font-bold" style={{ color: "var(--ink)" }}>
                              {node.node}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeArchNode.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.14 }}
                        className="rounded-2xl p-5"
                        style={{
                          background: "var(--card-sub)",
                          border: "1px solid var(--border)",
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="font-mono text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--accent-2-text)" }}>
                              {activeArchNode.role}
                            </div>
                            <h4 className="mt-0.5 font-display text-lg font-bold" style={{ color: "var(--ink)" }}>
                              {activeArchNode.node}
                            </h4>
                          </div>
                          <span
                            className="rounded-full px-2.5 py-1 font-mono text-[11px] font-bold"
                            style={{
                              background: "var(--accent-soft)",
                              color: "var(--accent-text)",
                            }}
                          >
                            {activeArchNode.latency}
                          </span>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--ink)" }}>
                          {activeArchNode.detail}
                        </p>

                        <div
                          className="mt-4 border-l-2 pl-3.5"
                          style={{ borderColor: "var(--accent-2)" }}
                        >
                          <div className="font-mono text-[9px] font-bold uppercase tracking-widest" style={{ color: "var(--accent-2-text)" }}>
                            Design Trade-off
                          </div>
                          <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                            {activeArchNode.tradeoff}
                          </p>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl p-5" style={{ background: "var(--card-sub)" }}>
                      <div className="font-mono text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--accent-text)" }}>
                        Formation &amp; Model
                      </div>
                      <div className="mt-1.5 font-display text-lg font-bold" style={{ color: "var(--ink)" }}>
                        {experience?.location}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                        {experience?.summary}
                      </p>
                    </div>
                    <div className="rounded-2xl p-5" style={{ background: "var(--card-sub)" }}>
                      <div className="font-mono text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--accent-2-text)" }}>
                        Core Court Systems
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md px-2.5 py-1 font-mono text-[11px]"
                            style={{ background: "var(--chip-bg)", color: "var(--ink)" }}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* 03 // BOX SCORE */}
            {tab === "metrics" && (
              <motion.div
                key="tab-boxscore"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="space-y-4"
              >
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--accent-2-text)" }}>
                  Match Box Score · Before vs After
                </div>

                {metricsBars.map((bar) => (
                  <div
                    key={bar.label}
                    className="rounded-2xl p-5"
                    style={{ background: "var(--card-sub)" }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-display text-base font-bold" style={{ color: "var(--ink)" }}>
                        {bar.label}
                      </h4>
                      <span
                        className="rounded-full px-2.5 py-0.5 font-mono text-xs font-bold"
                        style={{ background: "var(--accent-soft)", color: "var(--accent-text)" }}
                      >
                        {bar.delta}
                      </span>
                    </div>

                    <div className="mt-4 space-y-3.5">
                      <div>
                        <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] tracking-wider" style={{ color: "var(--muted)" }}>
                          <span>BASELINE</span>
                          <span>{bar.beforeLabel}</span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full" style={{ background: "var(--chip-bg)" }}>
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: bar.beforePct / 100 }}
                            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                            className="h-full w-full origin-left rounded-full will-change-transform"
                            style={{ background: "var(--muted)", opacity: 0.45 }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] font-bold tracking-wider" style={{ color: "var(--accent-2-text)" }}>
                          <span>FINAL</span>
                          <span>{bar.afterLabel}</span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full" style={{ background: "var(--chip-bg)" }}>
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: bar.afterPct / 100 }}
                            transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                            className="h-full w-full origin-left rounded-full will-change-transform"
                            style={{ background: "linear-gradient(90deg, var(--accent), var(--accent-2))" }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {/* 04 // FILM ROOM */}
            {tab === "tradeoffs" && (
              <motion.div
                key="tab-film"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="space-y-4"
              >
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--accent-2-text)" }}>
                  Film Room · Engineering Notes
                </div>

                {tradeoffs.map((item, i) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border-l-2 p-5"
                    style={{
                      background: "var(--card-sub)",
                      borderColor: i === 0 ? "var(--accent)" : "var(--accent-2)",
                    }}
                  >
                    <div className="font-mono text-[10px] font-bold tracking-widest" style={{ color: i === 0 ? "var(--accent)" : "var(--accent-2)" }}>
                      CLIP 0{i + 1} · 00:{String(24 + i * 31).padStart(2, "0")}
                    </div>
                    <h4 className="mt-1.5 font-display text-base font-bold" style={{ color: "var(--ink)" }}>
                      {item.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                      {item.note}
                    </p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Clean Persistent Footer */}
        <div
          className="relative z-10 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t px-6 py-4 sm:px-8"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleCycle(-1)}
              className="ui-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 font-mono text-xs font-bold cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Prev Set</span>
            </button>
            <button
              type="button"
              onClick={() => handleCycle(1)}
              className="ui-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 font-mono text-xs font-bold cursor-pointer"
            >
              <span className="hidden sm:inline">Next Set</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            {onAskCoach && (
              <button
                type="button"
                onClick={() => onAskCoach(coachPrompt)}
                className="card-cta-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 font-mono text-xs font-bold cursor-pointer"
              >
                <MessageSquareText className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Ask Coach</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {project && (
              <>
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="accent-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-bold"
                >
                  <span>Live</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] font-semibold transition hover:bg-[var(--btn-hover)]"
                  style={{ border: "1px solid var(--border)", color: "var(--ink)" }}
                >
                  <GitHubMark className="h-3.5 w-3.5" />
                </a>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="ui-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 font-mono text-xs font-bold cursor-pointer"
              style={{ borderColor: "var(--border-strong)", color: "var(--accent-2-text)" }}
            >
              <VolleyballIcon className="h-3.5 w-3.5" />
              <span>Court</span>
            </button>
          </div>
        </div>
      </motion.aside>
    </div>
  );
}

export function DeepDiveSheet({
  target,
  onClose,
  onSelectTarget,
  onInspectStep,
  onAskCoach,
}: {
  target: DeepDiveTarget | null;
  onClose: () => void;
  onSelectTarget: (t: DeepDiveTarget) => void;
  onInspectStep: (token: string) => void;
  onAskCoach?: (prompt: string) => void;
}) {
  return (
    <AnimatePresence>
      {target && (
        <DeepDiveSheetInner
          key={`${target.kind}:${target.id}`}
          target={target}
          onClose={onClose}
          onSelectTarget={onSelectTarget}
          onInspectStep={onInspectStep}
          onAskCoach={onAskCoach}
        />
      )}
    </AnimatePresence>
  );
}
