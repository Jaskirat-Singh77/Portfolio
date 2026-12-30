"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  ExternalLink,
} from "lucide-react";
import {
  ARSENAL_LINKS,
  COLOSSEUM_META,
  DeepDiveTarget,
  EXPERIENCE_TIMELINE,
  FigureId,
  GRAVE_PROJECTS,
  LEADERSHIP_RECORD,
  SKILL_CATEGORIES,
  TROPHY_VAULT,
} from "@/data/colosseumData";
import { SpotlightCard } from "./SpotlightCard";
import { VolleyballIcon } from "./VolleyballIcon";

const containerStagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.055, delayChildren: 0.04 },
  },
};

const cardSpring = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.44, ease: [0.16, 1, 0.3, 1] as const },
  },
};

function GitHubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

// ============================================================
// 02 // PROJECTS — Even Flat Aligned Deck -> Slide-Over Playbook
// ============================================================
export function ProjectsStage({
  onOpenDeepDive,
  onPassTo,
}: {
  onOpenDeepDive: (target: DeepDiveTarget) => void;
  onPassTo: (target: FigureId) => void;
}) {
  return (
    <motion.div
      key="fanned-deck"
      variants={containerStagger}
      initial="hidden"
      animate="show"
      exit={{ opacity: 0, y: 12 }}
      className="mx-auto w-full max-w-5xl"
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-2-text)" }}>
            02 {"//"} Signature Plays
          </span>
          <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--ink)" }}>
            Pick a play from the deck.
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onPassTo("SKILLS")}
          className="solid-pill hidden items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs font-bold sm:inline-flex cursor-pointer"
        >
          <VolleyballIcon className="h-4 w-4" />
          <span>Next: Skills</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Even flat aligned grid with equal-height cards & aligned bottom buttons */}
      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
        {GRAVE_PROJECTS.map((project, idx) => (
          <motion.div key={project.id} variants={cardSpring} className="h-full">
            <SpotlightCard
              onClick={() => onOpenDeepDive({ kind: "project", id: project.id })}
              role="button"
              tabIndex={0}
              className="p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className="rounded-full px-3 py-1 font-mono text-xs font-bold tracking-wide"
                  style={{
                    background: idx < 2 ? "var(--accent-soft)" : "var(--accent-2-soft)",
                    color: idx < 2 ? "var(--accent-text)" : "var(--accent-2-text)",
                    border: "1px solid var(--border)",
                  }}
                >
                  {project.rank === "S-RANK" ? "Flagship" : "Production"}
                </span>
                <ArrowUpRight className="h-4 w-4 opacity-80" style={{ color: "var(--accent-2-text)" }} />
              </div>

              <div className="mt-4 font-mono text-3xl font-bold leading-none" style={{ color: "var(--accent-text)" }}>
                {project.metricValue}
              </div>
              <div className="mt-1 font-mono text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                {project.metricLabel}
              </div>

              <h3 className="mt-4 font-display text-xl font-bold leading-snug" style={{ color: "var(--ink)" }}>
                {project.shortTitle}
              </h3>
              <p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                {project.subtitle}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t pt-3" style={{ borderColor: "var(--border)" }}>
                {project.stack.slice(0, 3).map((t) => (
                  <span
                    key={t}
                    className="rounded-md px-2.5 py-1 font-mono text-xs"
                    style={{ background: "var(--chip-bg)", color: "var(--ink)" }}
                  >
                    {t}
                  </span>
                ))}
                {project.stack.length > 3 && (
                  <span className="px-1.5 py-1 font-mono text-xs" style={{ color: "var(--muted)" }}>
                    +{project.stack.length - 3}
                  </span>
                )}
              </div>

              <div className="mt-auto pt-4">
                <span className="card-cta-btn flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider">
                  <VolleyballIcon className="h-4 w-4" />
                  <span>Open Playbook</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ============================================================
// 01 // OVERVIEW — Editorial Identity & Pillars
// ============================================================
export function OverviewStage({ onPassTo }: { onPassTo: (t: FigureId) => void }) {
  return (
    <motion.div
      variants={containerStagger}
      initial="hidden"
      animate="show"
      className="mx-auto grid w-full max-w-5xl grid-cols-1 items-end gap-6 lg:grid-cols-12"
    >
      <motion.div variants={cardSpring} className="lg:col-span-7">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-2-text)" }}>
          01 {"//"} Team Captain
        </span>
        <h2 className="mt-2 font-display text-4xl font-bold leading-[1.06] tracking-tight sm:text-5xl" style={{ color: "var(--ink)" }}>
          Orchestrating systems{" "}
          <span style={{ color: "var(--accent-text)" }}>built to perform.</span>
        </h2>
        <p className="mt-4 max-w-xl text-sm leading-relaxed sm:text-base" style={{ color: "var(--muted)" }}>
          {COLOSSEUM_META.bio}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onPassTo("PROJECTS")}
            className="accent-btn inline-flex items-center gap-2 rounded-full px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            <VolleyballIcon className="h-4 w-4" />
            <span>Inspect Projects</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <a
            href={COLOSSEUM_META.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="solid-pill inline-flex items-center gap-2 rounded-full px-5 py-3 font-mono text-xs font-bold"
          >
            <GitHubMark className="h-4 w-4" />
            <span>@{COLOSSEUM_META.githubHandle}</span>
          </a>
        </div>
      </motion.div>

      <div className="flex flex-col gap-3 lg:col-span-5">
        {[
          { k: "01", title: "Distributed Backends", desc: "PostgreSQL schemas, 10+ REST APIs & modular services." },
          { k: "02", title: "Hybrid RAG Pipelines", desc: "BM25 + BGE RRF fusion with anti-hallucination guards." },
          { k: "03", title: "Real-Time IoT Edge", desc: "Sub-100ms Arduino IMU, Flex & ToF telemetry." },
        ].map((item) => (
          <motion.div key={item.k} variants={cardSpring}>
            <SpotlightCard className="px-5 py-4">
              <div className="flex items-center gap-3.5">
                <span className="font-mono text-xs font-bold" style={{ color: "var(--accent-text)" }}>
                  {item.k}
                </span>
                <div>
                  <div className="font-display text-sm font-bold" style={{ color: "var(--ink)" }}>
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-xs" style={{ color: "var(--muted)" }}>
                    {item.desc}
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ============================================================
// 03 // SKILLS — Flat Even Tactical Bento Clusters
// ============================================================
export function SkillsStage({ onPassTo }: { onPassTo: (t: FigureId) => void }) {
  return (
    <motion.div
      variants={containerStagger}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-5xl"
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-2-text)" }}>
            03 {"//"} Tactical Stack
          </span>
          <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--ink)" }}>
            Tools mapped by court zone.
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onPassTo("EXPERIENCE")}
          className="solid-pill hidden items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs font-bold sm:inline-flex cursor-pointer"
        >
          <VolleyballIcon className="h-4 w-4" />
          <span>Next: Experience</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
        {SKILL_CATEGORIES.map((cat) => (
          <motion.div key={cat.id} variants={cardSpring} className="h-full">
            <SpotlightCard className="p-5 sm:p-6">
              <div className="font-mono text-xs font-bold tracking-wider" style={{ color: "var(--accent-text)" }}>
                {cat.code}
              </div>
              <h3 className="mt-1 font-display text-xl font-bold" style={{ color: "var(--ink)" }}>
                {cat.title}
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {cat.items.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full px-3 py-1 font-mono text-xs font-medium"
                    style={{
                      background: "var(--accent-soft)",
                      border: "1px solid var(--border)",
                      color: "var(--ink)",
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ============================================================
// 04 // EXPERIENCE — Equal-Height Cards, Zero Redundant Copy
// ============================================================
export function ExperienceStage({
  onOpenDeepDive,
  onPassTo,
}: {
  onOpenDeepDive: (target: DeepDiveTarget) => void;
  onPassTo: (t: FigureId) => void;
}) {
  return (
    <motion.div
      variants={containerStagger}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-5xl"
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-2-text)" }}>
            04 {"//"} Match History
          </span>
          <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--ink)" }}>
            Production sprints &amp; open source.
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onPassTo("LEADERSHIP")}
          className="solid-pill hidden items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs font-bold sm:inline-flex cursor-pointer"
        >
          <VolleyballIcon className="h-4 w-4" />
          <span>Next: Leadership</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Horizontal Glowing Timeline Rail */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-6 left-6 hidden h-[2px] md:block"
          style={{ background: "linear-gradient(90deg, var(--accent), var(--accent-2), transparent)" }}
        />

        <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 md:pt-5">
          {EXPERIENCE_TIMELINE.map((item, idx) => (
            <motion.div key={item.id} variants={cardSpring} className="relative h-full">
              <span
                aria-hidden="true"
                className="hidden h-3 w-3 rounded-full md:absolute md:-top-[25px] md:left-6 md:block"
                style={{ background: idx === 0 ? "var(--accent)" : "var(--accent-2)" }}
              />
              <SpotlightCard
                onClick={() => onOpenDeepDive({ kind: "experience", id: item.id })}
                role="button"
                tabIndex={0}
                className="p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold tracking-wider" style={{ color: "var(--accent-2-text)" }}>
                    {item.period}
                  </span>
                  <span
                    className="rounded-full px-3 py-1 font-mono text-xs font-bold"
                    style={{
                      background: "var(--accent-soft)",
                      border: "1px solid var(--border-strong)",
                      color: "var(--accent-text)",
                    }}
                  >
                    {item.metric}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-xl font-bold" style={{ color: "var(--ink)" }}>
                  {item.role}
                </h3>
                <div className="mt-0.5 font-mono text-xs" style={{ color: "var(--muted)" }}>
                  {item.org} · {item.location}
                </div>

                {/* Concise bullets directly (no repeated summary paragraph!) */}
                <ul className="mt-4 space-y-2 border-t pt-4" style={{ borderColor: "var(--border)" }}>
                  {item.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-sm leading-snug" style={{ color: "var(--ink)" }}>
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--accent)" }} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-5">
                  <span className="card-cta-btn flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider">
                    <VolleyballIcon className="h-4 w-4" />
                    <span>View Role Playbook</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================
// 05 // LEADERSHIP — Clean Equal-Height Command Trio
// ============================================================
export function LeadershipStage({ onPassTo }: { onPassTo: (t: FigureId) => void }) {
  return (
    <motion.div
      variants={containerStagger}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-5xl text-center"
    >
      <motion.div variants={cardSpring} className="mb-5">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-2-text)" }}>
          05 {"//"} Floor General
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl" style={{ color: "var(--ink)" }}>
          {LEADERSHIP_RECORD.role}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm" style={{ color: "var(--muted)" }}>
          {LEADERSHIP_RECORD.summary}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
        {LEADERSHIP_RECORD.pillars.map((p) => (
          <motion.div key={p.title} variants={cardSpring} className="h-full">
            <SpotlightCard className="p-5 text-left">
              <span className="font-mono text-xs font-bold" style={{ color: "var(--accent-text)" }}>
                {p.code}
              </span>
              <h3 className="mt-2 font-display text-lg font-bold" style={{ color: "var(--ink)" }}>
                {p.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                {p.detail}
              </p>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>

      <motion.div variants={cardSpring} className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={() => onPassTo("TROPHIES")}
          className="solid-pill inline-flex items-center gap-2 rounded-full px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
        >
          <VolleyballIcon className="h-4 w-4" />
          <span>See Podium Trophies</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// 06 // TROPHIES — Flat Even Podium Grid
// ============================================================
export function TrophiesStage({ onPassTo }: { onPassTo: (t: FigureId) => void }) {
  return (
    <motion.div
      variants={containerStagger}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-5xl"
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-2-text)" }}>
            06 {"//"} Podium Honors
          </span>
          <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--ink)" }}>
            Numbers on the scoreboard.
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onPassTo("ARSENAL")}
          className="solid-pill hidden items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs font-bold sm:inline-flex cursor-pointer"
        >
          <VolleyballIcon className="h-4 w-4" />
          <span>Next: Scouting Pass</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-4 lg:grid-cols-4">
        {TROPHY_VAULT.map((t) => (
          <motion.div key={t.id} variants={cardSpring} className="h-full">
            <SpotlightCard className="p-5">
              <div className="font-mono text-xs tracking-wider" style={{ color: "var(--muted)" }}>
                Honor {t.code}
              </div>
              <div className="mt-3 font-mono text-4xl font-bold leading-none sm:text-5xl" style={{ color: "var(--accent-text)" }}>
                {t.metric}
              </div>
              <div className="mt-3 font-display text-base font-bold" style={{ color: "var(--ink)" }}>
                {t.title}
              </div>
              <div className="mt-1 font-mono text-xs" style={{ color: "var(--muted)" }}>
                {t.detail}
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ============================================================
// 07 // ARSENAL — Perforated Match-Ticket Resume + Link Tiles
// ============================================================
export function ArsenalStage({
  onOpenDossier,
  onPassTo,
}: {
  onOpenDossier: () => void;
  onPassTo: (t: FigureId) => void;
}) {
  return (
    <motion.div
      variants={containerStagger}
      initial="hidden"
      animate="show"
      className="mx-auto grid w-full max-w-5xl grid-cols-1 items-stretch gap-4 lg:grid-cols-12"
    >
      <motion.div variants={cardSpring} className="lg:col-span-7">
        <SpotlightCard className="p-6">
          <div className="flex flex-1 flex-col gap-5 sm:flex-row sm:items-stretch">
            <div className="flex flex-1 flex-col">
              <div className="font-mono text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-2-text)" }}>
                All-Access Match Pass · Resume
              </div>
              <h2 className="mt-1.5 font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--ink)" }}>
                {COLOSSEUM_META.fullName}
              </h2>
              <p className="mt-1 font-mono text-xs" style={{ color: "var(--muted)" }}>
                Backend · Hybrid RAG · Real-Time IoT
              </p>

              <div className="mt-auto flex flex-wrap gap-2.5 pt-5">
                <a
                  href={COLOSSEUM_META.resumePath}
                  download="Jaskirat_Singh_Resume.pdf"
                  className="accent-btn inline-flex items-center gap-2 rounded-full px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider"
                >
                  <Download className="h-4 w-4" />
                  <span>Download PDF</span>
                </a>
                <button
                  type="button"
                  onClick={onOpenDossier}
                  className="solid-pill inline-flex items-center gap-2 rounded-full px-5 py-3 font-mono text-xs font-bold uppercase tracking-wide cursor-pointer"
                >
                  <VolleyballIcon className="h-4 w-4" />
                  <span>Open Dossier</span>
                </button>
              </div>
            </div>

            <div
              className="flex flex-row items-center justify-between gap-4 border-t pt-4 sm:w-32 sm:flex-col sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5"
              style={{ borderColor: "var(--border)", borderStyle: "dashed" }}
            >
              <div className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                <div>Setter</div>
                <div className="mt-0.5 font-bold" style={{ color: "var(--accent-text)" }}>
                  #09
                </div>
              </div>
              <div className="barcode-strip h-10 w-24 sm:h-16 sm:w-full" />
              <button
                type="button"
                onClick={() => onPassTo("CONTACT")}
                className="card-cta-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-xs font-bold uppercase cursor-pointer"
              >
                <VolleyballIcon className="h-3.5 w-3.5" />
                <span>Contact</span>
              </button>
            </div>
          </div>
        </SpotlightCard>
      </motion.div>

      <div className="grid grid-cols-2 items-stretch gap-3 lg:col-span-5">
        {ARSENAL_LINKS.map((link) => (
          <motion.a
            key={link.id}
            variants={cardSpring}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="block h-full"
          >
            <SpotlightCard className="p-4">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold" style={{ color: "var(--ink)" }}>
                  {link.label}
                </span>
                <ExternalLink className="h-3.5 w-3.5" style={{ color: "var(--accent-2-text)" }} />
              </div>
              <div className="mt-auto pt-3 font-mono text-xs" style={{ color: "var(--muted)" }}>
                {link.handle}
              </div>
            </SpotlightCard>
          </motion.a>
        ))}
      </div>
    </motion.div>
  );
}

// ============================================================
// 08 // CONTACT — Behind-the-Server Floating Service Desk
// ============================================================
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactStage({
  onServeAce,
  onOutOfBounds,
  isPassing,
}: {
  onServeAce: () => void;
  onOutOfBounds: () => void;
  isPassing: boolean;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ name?: boolean; email?: boolean; message?: boolean }>({});
  const [status, setStatus] = useState<"idle" | "ace" | "oob">("idle");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPassing) return;

    const badName = name.trim().length === 0;
    const badEmail = !EMAIL_RE.test(email.trim());
    const badMsg = message.trim().length === 0;

    if (badName || badEmail || badMsg) {
      setErrors({ name: badName, email: badEmail, message: badMsg });
      setStatus("oob");
      onOutOfBounds();
      return;
    }

    setErrors({});
    setStatus("ace");
    onServeAce();
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <motion.div
      variants={containerStagger}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-4xl"
    >
      <motion.div variants={cardSpring} className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-2-text)" }}>
            08 {"//"} Behind the Service Line
          </span>
          <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--ink)" }}>
            Ready for the next set?
          </h2>
        </div>

        {status === "ace" && (
          <span
            role="status"
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs font-bold"
            style={{
              background: "var(--status-ok-bg)",
              borderColor: "var(--status-ok)",
              color: "var(--status-ok)",
            }}
          >
            <CheckCircle2 className="h-4 w-4" />
            Service Ace · Sent
          </span>
        )}
        {status === "oob" && (
          <span
            role="alert"
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs font-bold"
            style={{
              background: "var(--status-err-bg)",
              borderColor: "var(--status-err)",
              color: "var(--status-err)",
            }}
          >
            <AlertTriangle className="h-4 w-4" />
            Out of Bounds · Check Fields
          </span>
        )}
      </motion.div>

      <motion.form
        variants={cardSpring}
        onSubmit={handleSubmit}
        noValidate
        className="flow-glass-strong rounded-3xl p-4 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((p) => ({ ...p, name: false }));
            }}
            placeholder="Your Name"
            aria-label="Name"
            aria-invalid={Boolean(errors.name)}
            className={`flow-input rounded-2xl px-4 py-3 text-sm sm:col-span-3 ${
              errors.name ? "!border-[var(--status-err)]" : ""
            }`}
          />
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: false }));
            }}
            placeholder="you@domain.com"
            aria-label="Email"
            aria-invalid={Boolean(errors.email)}
            className={`flow-input rounded-2xl px-4 py-3 text-sm sm:col-span-3 ${
              errors.email ? "!border-[var(--status-err)]" : ""
            }`}
          />
          <input
            type="text"
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errors.message) setErrors((p) => ({ ...p, message: false }));
            }}
            placeholder="Role, idea, or system challenge..."
            aria-label="Message"
            aria-invalid={Boolean(errors.message)}
            className={`flow-input rounded-2xl px-4 py-3 text-sm sm:col-span-4 ${
              errors.message ? "!border-[var(--status-err)]" : ""
            }`}
          />
          <button
            type="submit"
            disabled={isPassing}
            className="accent-btn inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 font-mono text-xs font-bold uppercase tracking-wider disabled:opacity-60 sm:col-span-2 cursor-pointer"
          >
            <VolleyballIcon className="h-4 w-4" />
            <span>Serve</span>
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
