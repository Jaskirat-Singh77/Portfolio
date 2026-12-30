"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUp,
  Award,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Mail,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import {
  ARSENAL_LINKS,
  COLOSSEUM_META,
  DeepDiveTarget,
  EXPERIENCE_TIMELINE,
  GRAVE_PROJECTS,
  LEADERSHIP_RECORD,
  SKILL_CATEGORIES,
  TROPHY_VAULT,
} from "@/data/colosseumData";
import { ArenaThemeId } from "@/data/themes";
import { useDialogFocus } from "@/lib/useDialogFocus";
import { VolleyballIcon } from "./VolleyballIcon";

const NAV_ITEMS = [
  { href: "#overview", label: "Overview" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
  { href: "#honors", label: "Honors" },
  { href: "#contact", label: "Contact" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function GitHubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export interface RecruiterViewProps {
  themeId: ArenaThemeId;
  webglAvailable: boolean;
  webglFallbackNotice: boolean;
  onDismissFallbackNotice: () => void;
  onToggleTheme: () => void;
  onEnterCourt: () => void;
  onBackHome: () => void;
  onOpenDeepDive: (target: DeepDiveTarget) => void;
  onOpenDossier: () => void;
}

export function RecruiterView({
  themeId,
  webglAvailable,
  webglFallbackNotice,
  onDismissFallbackNotice,
  onToggleTheme,
  onEnterCourt,
  onBackHome,
  onOpenDeepDive,
  onOpenDossier,
}: RecruiterViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Contact form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});
  const [submitStatus, setSubmitStatus] = useState<"idle" | "sent" | "error">("idle");

  useDialogFocus({
    open: mobileNavOpen,
    containerRef: mobileMenuRef,
    onClose: () => setMobileNavOpen(false),
    trapFocus: true,
  });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(COLOSSEUM_META.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; email?: string; message?: string } = {};
    if (!name.trim()) nextErrors.name = "Please enter your name.";
    if (!EMAIL_RE.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!message.trim()) nextErrors.message = "Please enter a brief message.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSubmitStatus("error");
      return;
    }

    setErrors({});
    setSubmitStatus("sent");
    setName("");
    setEmail("");
    setMessage("");
  };

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div
      ref={scrollRef}
      className="fixed inset-0 z-10 overflow-y-auto overflow-x-hidden"
      style={{
        backgroundColor: "var(--bg)",
        color: "var(--ink)",
        backgroundImage:
          themeId === "light"
            ? "radial-gradient(circle at 12% 0%, rgba(0, 71, 168, 0.08), transparent 40%), radial-gradient(circle at 92% 8%, rgba(185, 58, 12, 0.08), transparent 36%)"
            : "radial-gradient(circle at 12% 0%, rgba(28, 142, 255, 0.14), transparent 42%), radial-gradient(circle at 92% 8%, rgba(255, 110, 26, 0.12), transparent 38%)",
      }}
    >
      <a href="#recruiter-main" className="skip-link">
        Skip to main content
      </a>

      {/* Sticky Top Header */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          background: "var(--bar-bg)",
          borderColor: "var(--bar-border)",
        }}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={onBackHome}
            className="flex shrink-0 items-center gap-2.5 rounded-full px-2 py-1.5 font-mono text-xs font-bold tracking-wider transition hover:opacity-80 cursor-pointer"
            style={{ color: "var(--ink)" }}
            aria-label="Back to opening screen"
            title="Back to opening screen"
          >
            <VolleyballIcon className="h-4 w-4 shrink-0" style={{ color: "var(--accent-text)" }} />
            <span className="whitespace-nowrap">{COLOSSEUM_META.title}</span>
          </button>

          {/* Desktop Section Navigation */}
          <nav aria-label="Portfolio sections" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-1.5 font-mono text-xs font-semibold transition hover:bg-[var(--btn-hover)]"
                style={{ color: "var(--muted)" }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="View mode"
              className="flex items-center rounded-full p-0.5"
              style={{ background: "var(--chip-bg)", border: "1px solid var(--border)" }}
            >
              <button
                type="button"
                aria-pressed="false"
                onClick={onEnterCourt}
                title={webglAvailable ? "Switch to 3D Court Mode" : "Try switching to 3D Court Mode"}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 font-mono text-xs font-semibold transition hover:bg-[var(--btn-hover)] cursor-pointer"
                style={{ color: "var(--ink)", opacity: webglAvailable ? 1 : 0.7 }}
              >
                <VolleyballIcon className="h-3.5 w-3.5" style={{ color: "var(--accent-text)" }} />
                <span>Court</span>
              </button>
              <button
                type="button"
                aria-pressed="true"
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 font-mono text-xs font-bold cursor-pointer"
                style={{
                  background: "linear-gradient(135deg, var(--accent), var(--accent-cta-end))",
                  color: "var(--accent-ink)",
                }}
              >
                <span>Recruiter</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={themeId === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              title={themeId === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="ui-btn inline-flex h-9 w-9 items-center justify-center rounded-full cursor-pointer"
            >
              {themeId === "dark" ? (
                <Sun className="h-4 w-4" style={{ color: "var(--accent-2-text)" }} />
              ) : (
                <Moon className="h-4 w-4" style={{ color: "var(--accent-text)" }} />
              )}
            </button>

            <a
              href={COLOSSEUM_META.resumePath}
              download="Jaskirat_Singh_Resume.pdf"
              className="accent-btn hidden items-center gap-1.5 rounded-full px-4 py-2 font-mono text-xs font-bold sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Résumé</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-expanded={mobileNavOpen}
              aria-controls="recruiter-mobile-drawer"
              aria-label="Open navigation menu"
              className="ui-btn inline-flex h-9 w-9 items-center justify-center rounded-full lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div
          id="recruiter-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
        >
          <div
            onClick={() => setMobileNavOpen(false)}
            className="absolute inset-0"
            style={{ background: "var(--overlay-backdrop)" }}
          />
          <div
            ref={mobileMenuRef}
            className="clipboard-surface relative z-10 flex h-full w-full max-w-xs flex-col p-5"
          >
            <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: "var(--border)" }}>
              <span className="font-mono text-xs font-bold tracking-wider" style={{ color: "var(--ink)" }}>
                NAVIGATION
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation menu"
                className="ui-btn flex h-9 w-9 items-center justify-center rounded-full cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label="Mobile portfolio sections" className="mt-4 flex flex-col gap-1">
              {NAV_ITEMS.map((item, i) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3.5 py-3 font-mono text-sm font-semibold transition hover:bg-[var(--btn-hover)]"
                  style={{ color: "var(--ink)" }}
                >
                  <span>{item.label}</span>
                  <span className="text-xs" style={{ color: "var(--accent-text)" }}>
                    0{i + 1}
                  </span>
                </a>
              ))}
            </nav>

            <div className="mt-auto space-y-2.5 border-t pt-4" style={{ borderColor: "var(--border)" }}>
              {webglAvailable && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onEnterCourt();
                  }}
                  className="ui-btn flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 font-mono text-xs font-bold cursor-pointer"
                >
                  <VolleyballIcon className="h-4 w-4" style={{ color: "var(--accent-text)" }} />
                  <span>Explore the 3D Court</span>
                </button>
              )}
              <a
                href={COLOSSEUM_META.resumePath}
                download="Jaskirat_Singh_Resume.pdf"
                className="accent-btn flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 font-mono text-xs font-bold"
              >
                <Download className="h-4 w-4" />
                <span>Download Résumé</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main id="recruiter-main" tabIndex={-1} className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6 sm:pt-10 focus:outline-none">
        {/* Auto-Fallback Notice Banner */}
        {webglFallbackNotice && (
          <div
            role="status"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 font-mono text-xs"
            style={{
              background: "var(--accent-2-soft)",
              borderColor: "var(--border)",
              color: "var(--ink)",
            }}
          >
            <span>
              <strong style={{ color: "var(--accent-2-text)" }}>2D Mode Active:</strong>{" "}
              WebGL is unavailable on this device or browser, so you&apos;re viewing the full responsive recruiter portfolio.
            </span>
            <button
              type="button"
              onClick={onDismissFallbackNotice}
              aria-label="Dismiss WebGL notice"
              className="ui-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-full cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* HERO */}
        <section
          id="overview"
          aria-labelledby="recruiter-hero-heading"
          className="scroll-mt-24 rounded-3xl border p-6 sm:p-10"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          {/* Subtle volleyball court accent strip */}
          <div
            aria-hidden="true"
            className="mb-6 h-1 w-24 rounded-full"
            style={{
              background: "linear-gradient(90deg, var(--accent), var(--accent-2))",
            }}
          />

          <div className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-widest"
            style={{
              background: "var(--accent-soft)",
              borderColor: "var(--border-strong)",
              color: "var(--accent-text)",
            }}
          >
            <VolleyballIcon className="h-3.5 w-3.5" />
            <span>Quick Recruiter View · 2D Portfolio</span>
          </div>

          <h1
            id="recruiter-hero-heading"
            className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-6xl"
            style={{ color: "var(--ink)" }}
          >
            {COLOSSEUM_META.fullName}
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--muted)" }}>
            {COLOSSEUM_META.bio}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="accent-btn inline-flex items-center gap-2 rounded-full px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider"
            >
              <VolleyballIcon className="h-4 w-4" />
              <span>View Projects</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>

            <a
              href={COLOSSEUM_META.resumePath}
              download="Jaskirat_Singh_Resume.pdf"
              className="solid-pill inline-flex items-center gap-2 rounded-full px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider"
            >
              <Download className="h-4 w-4" />
              <span>Download Résumé</span>
            </a>

            <a
              href="#contact"
              className="ui-btn inline-flex items-center gap-2 rounded-full px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider"
            >
              <Mail className="h-4 w-4" style={{ color: "var(--accent-2-text)" }} />
              <span>Contact</span>
            </a>

            {webglAvailable && (
              <button
                type="button"
                onClick={onEnterCourt}
                className="ui-btn inline-flex items-center gap-2 rounded-full px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                <VolleyballIcon className="h-4 w-4" style={{ color: "var(--accent-text)" }} />
                <span>Explore the 3D Court</span>
              </button>
            )}
          </div>

          {/* 3 Engineering Pillars */}
          <div className="mt-8 grid grid-cols-1 gap-3 border-t pt-6 sm:grid-cols-3" style={{ borderColor: "var(--border)" }}>
            {[
              { k: "01", title: "Distributed Backends", desc: "PostgreSQL schemas, 10+ REST APIs & modular services." },
              { k: "02", title: "Hybrid RAG Pipelines", desc: "BM25 + BGE RRF fusion with anti-hallucination guards." },
              { k: "03", title: "Real-Time IoT Edge", desc: "Sub-100ms Arduino IMU, Flex & ToF telemetry." },
            ].map((p) => (
              <div
                key={p.k}
                className="rounded-2xl border p-4"
                style={{ background: "var(--card-sub)", borderColor: "var(--border)" }}
              >
                <span className="font-mono text-xs font-bold" style={{ color: "var(--accent-text)" }}>
                  {p.k}
                </span>
                <div className="mt-1 font-display text-base font-bold" style={{ color: "var(--ink)" }}>
                  {p.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* IMPACT SCOREBOARD */}
        <section id="honors" aria-labelledby="recruiter-honors-heading" className="mt-14 scroll-mt-24">
          <div className="mb-5">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-2-text)" }}>
              06 {"//"} Podium Honors &amp; Scoreboard
            </span>
            <h2 id="recruiter-honors-heading" className="mt-1 font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--ink)" }}>
              Verified Impact
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {TROPHY_VAULT.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl border p-5"
                style={{ background: "var(--surface)", borderColor: "var(--border)" }}
              >
                <div className="font-mono text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                  Honor {t.code}
                </div>
                <div className="mt-2 font-mono text-3xl font-bold sm:text-4xl" style={{ color: "var(--accent-text)" }}>
                  {t.metric}
                </div>
                <div className="mt-2 font-display text-base font-bold" style={{ color: "var(--ink)" }}>
                  {t.title}
                </div>
                <div className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
                  {t.detail}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FEATURED PROJECTS */}
        <section id="projects" aria-labelledby="recruiter-projects-heading" className="mt-14 scroll-mt-24">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-2-text)" }}>
                02 {"//"} Signature Plays
              </span>
              <h2 id="recruiter-projects-heading" className="mt-1 font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--ink)" }}>
                Featured Projects
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {GRAVE_PROJECTS.map((project, idx) => (
              <article
                key={project.id}
                className="flex flex-col rounded-2xl border p-6"
                style={{ background: "var(--surface)", borderColor: "var(--border)" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded-full border px-3 py-1 font-mono text-xs font-bold"
                    style={{
                      background: idx < 2 ? "var(--accent-soft)" : "var(--accent-2-soft)",
                      borderColor: idx < 2 ? "var(--border-strong)" : "var(--border)",
                      color: idx < 2 ? "var(--accent-text)" : "var(--accent-2-text)",
                    }}
                  >
                    #{["04", "09", "12"][idx] ?? "04"} · {project.rank === "S-RANK" ? "Flagship" : "Production"}
                  </span>
                  <span className="font-mono text-xs" style={{ color: "var(--muted)" }}>
                    {project.timeline}
                  </span>
                </div>

                <div className="mt-4 font-mono text-3xl font-bold leading-none" style={{ color: "var(--accent-text)" }}>
                  {project.metricValue}
                </div>
                <div className="mt-1 font-mono text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                  {project.metricLabel}
                </div>

                <h3 className="mt-4 font-display text-xl font-bold" style={{ color: "var(--ink)" }}>
                  {project.shortTitle}
                </h3>
                <p className="mt-1 text-sm font-medium" style={{ color: "var(--accent-2-text)" }}>
                  {project.subtitle}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                  {project.overview}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t pt-3" style={{ borderColor: "var(--border)" }}>
                  {project.stack.map((t) => (
                    <span
                      key={t}
                      className="rounded-md px-2.5 py-1 font-mono text-xs"
                      style={{ background: "var(--chip-bg)", color: "var(--ink)" }}
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                  <button
                    type="button"
                    onClick={() => onOpenDeepDive({ kind: "project", id: project.id })}
                    className="card-cta-btn flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    <VolleyballIcon className="h-3.5 w-3.5" />
                    <span>Open Playbook</span>
                  </button>
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.shortTitle} source code on GitHub`}
                    className="ui-btn inline-flex h-10 w-10 items-center justify-center rounded-xl"
                  >
                    <GitHubMark className="h-4 w-4" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* SKILLS */}
        <section id="skills" aria-labelledby="recruiter-skills-heading" className="mt-14 scroll-mt-24">
          <div className="mb-5">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-2-text)" }}>
              03 {"//"} Tactical Stack
            </span>
            <h2 id="recruiter-skills-heading" className="mt-1 font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--ink)" }}>
              Skills by Court Role
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {SKILL_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="rounded-2xl border p-6"
                style={{ background: "var(--surface)", borderColor: "var(--border)" }}
              >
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
                      className="rounded-full border px-3 py-1 font-mono text-xs font-medium"
                      style={{
                        background: "var(--accent-soft)",
                        borderColor: "var(--border)",
                        color: "var(--ink)",
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* EXPERIENCE & LEADERSHIP */}
        <section id="experience" aria-labelledby="recruiter-experience-heading" className="mt-14 scroll-mt-24">
          <div className="mb-5">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-2-text)" }}>
              04 {"//"} Match History &amp; Leadership
            </span>
            <h2 id="recruiter-experience-heading" className="mt-1 font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--ink)" }}>
              Experience
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {EXPERIENCE_TIMELINE.map((item) => (
              <article
                key={item.id}
                className="flex flex-col rounded-2xl border p-6"
                style={{ background: "var(--surface)", borderColor: "var(--border)" }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold tracking-wider" style={{ color: "var(--accent-2-text)" }}>
                    {item.period}
                  </span>
                  <span
                    className="rounded-full border px-3 py-1 font-mono text-xs font-bold"
                    style={{
                      background: "var(--accent-soft)",
                      borderColor: "var(--border-strong)",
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

                <ul className="mt-4 space-y-2 border-t pt-4" style={{ borderColor: "var(--border)" }}>
                  {item.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-sm leading-snug" style={{ color: "var(--ink)" }}>
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--accent)" }} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-5">
                  <button
                    type="button"
                    onClick={() => onOpenDeepDive({ kind: "experience", id: item.id })}
                    className="card-cta-btn flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    <VolleyballIcon className="h-3.5 w-3.5" />
                    <span>View Role Playbook</span>
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Leadership card */}
          <div
            className="mt-4 rounded-2xl border p-6"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-text)" }}>
                  05 {"//"} Leadership
                </span>
                <h3 className="mt-1 font-display text-xl font-bold" style={{ color: "var(--ink)" }}>
                  {LEADERSHIP_RECORD.role}
                </h3>
                <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
                  {LEADERSHIP_RECORD.summary}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
              {LEADERSHIP_RECORD.pillars.map((p) => (
                <div
                  key={p.title}
                  className="rounded-xl border p-4"
                  style={{ background: "var(--card-sub)", borderColor: "var(--border)" }}
                >
                  <span className="font-mono text-xs font-bold" style={{ color: "var(--accent-text)" }}>
                    {p.code}
                  </span>
                  <div className="mt-1 font-display text-base font-bold" style={{ color: "var(--ink)" }}>
                    {p.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                    {p.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* LINKS & RESUME + CONTACT */}
        <section id="contact" aria-labelledby="recruiter-contact-heading" className="mt-14 scroll-mt-24">
          <div className="mb-5">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-2-text)" }}>
              08 {"//"} Next Set &amp; Profiles
            </span>
            <h2 id="recruiter-contact-heading" className="mt-1 font-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--ink)" }}>
              Get in Touch
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Links & Résumé Card */}
            <div
              className="flex flex-col rounded-2xl border p-6 lg:col-span-5"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}
            >
              <div className="font-mono text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-text)" }}>
                Direct Contact &amp; Profiles
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-semibold break-all" style={{ color: "var(--ink)" }}>
                  {COLOSSEUM_META.email}
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="ui-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5" style={{ color: "var(--status-ok)" }} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {ARSENAL_LINKS.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border p-3 transition hover:bg-[var(--btn-hover)]"
                    style={{ background: "var(--card-sub)", borderColor: "var(--border)" }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-display text-sm font-bold" style={{ color: "var(--ink)" }}>
                        {link.label}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent-2-text)" }} />
                    </div>
                    <div className="mt-1 truncate font-mono text-xs" style={{ color: "var(--muted)" }}>
                      {link.handle}
                    </div>
                  </a>
                ))}
              </div>

              <div className="mt-auto flex flex-wrap gap-2.5 pt-5">
                <a
                  href={COLOSSEUM_META.resumePath}
                  download="Jaskirat_Singh_Resume.pdf"
                  className="accent-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs font-bold"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Résumé</span>
                </a>
                <button
                  type="button"
                  onClick={onOpenDossier}
                  className="solid-pill inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-mono text-xs font-bold cursor-pointer"
                >
                  <Award className="h-4 w-4" />
                  <span>Executive Summary</span>
                </button>
              </div>
            </div>

            {/* Contact Form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-4 rounded-2xl border p-6 lg:col-span-7"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="recruiter-name" className="mb-1.5 block font-mono text-xs font-bold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                    Name
                  </label>
                  <input
                    id="recruiter-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                    }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "recruiter-name-err" : undefined}
                    placeholder="Your name"
                    className="flow-input w-full rounded-xl px-4 py-3 text-sm"
                  />
                  {errors.name && (
                    <p id="recruiter-name-err" role="alert" className="mt-1 font-mono text-xs font-semibold" style={{ color: "var(--status-err)" }}>
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="recruiter-email" className="mb-1.5 block font-mono text-xs font-bold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                    Email
                  </label>
                  <input
                    id="recruiter-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                    }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "recruiter-email-err" : undefined}
                    placeholder="you@domain.com"
                    className="flow-input w-full rounded-xl px-4 py-3 text-sm"
                  />
                  {errors.email && (
                    <p id="recruiter-email-err" role="alert" className="mt-1 font-mono text-xs font-semibold" style={{ color: "var(--status-err)" }}>
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="recruiter-message" className="mb-1.5 block font-mono text-xs font-bold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                  Message
                </label>
                <textarea
                  id="recruiter-message"
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
                  }}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? "recruiter-message-err" : undefined}
                  placeholder="Role, project idea, or system challenge..."
                  className="flow-input w-full resize-none rounded-xl px-4 py-3 text-sm"
                />
                {errors.message && (
                  <p id="recruiter-message-err" role="alert" className="mt-1 font-mono text-xs font-semibold" style={{ color: "var(--status-err)" }}>
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-1">
                <div>
                  {submitStatus === "sent" && (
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
                      Service Ace · Message ready
                    </span>
                  )}
                  {submitStatus === "error" && (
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
                      Please check highlighted fields
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  className="accent-btn inline-flex items-center gap-2 rounded-full px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  <VolleyballIcon className="h-4 w-4" />
                  <span>Send Message</span>
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Footer */}
        <footer
          className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t pt-6 font-mono text-xs"
          style={{ borderColor: "var(--border)", color: "var(--muted)" }}
        >
          <span>{COLOSSEUM_META.fullName} · {COLOSSEUM_META.title}</span>
          <div className="flex items-center gap-2">
            {webglAvailable && (
              <button
                type="button"
                onClick={onEnterCourt}
                className="ui-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-xs font-bold cursor-pointer"
              >
                <VolleyballIcon className="h-3.5 w-3.5" style={{ color: "var(--accent-text)" }} />
                <span>3D Court</span>
              </button>
            )}
            <button
              type="button"
              onClick={scrollToTop}
              className="ui-btn inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-mono text-xs font-bold cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Top</span>
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}
