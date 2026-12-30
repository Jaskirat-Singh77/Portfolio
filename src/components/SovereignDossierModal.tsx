"use client";

import { useRef } from "react";
import { Award, Download, ExternalLink, Printer, X } from "lucide-react";
import {
  COLOSSEUM_META,
  EXPERIENCE_TIMELINE,
  GRAVE_PROJECTS,
  SKILL_CATEGORIES,
  TROPHY_VAULT,
} from "@/data/colosseumData";
import { useDialogFocus } from "@/lib/useDialogFocus";

interface SovereignDossierModalProps {
  open: boolean;
  onClose: () => void;
}

export function SovereignDossierModal({
  open,
  onClose,
}: SovereignDossierModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  useDialogFocus({ open, containerRef: panelRef, onClose });

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "var(--overlay-backdrop)" }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="clipboard-surface smooth-scroll max-h-[88vh] w-full max-w-3xl rounded-3xl p-6 sm:p-8"
        style={{ color: "var(--ink)", borderColor: "var(--border-strong)" }}
      >
        <div
          className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b pb-4"
          style={{ borderColor: "var(--border)" }}
        >
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-wider" style={{ color: "var(--accent-2-text)" }}>
              <Award className="h-4 w-4" style={{ color: "var(--accent-text)" }} />
              <span>100% MATCH SYNC // EXECUTIVE DOSSIER</span>
            </div>
            <h2 id="dossier-modal-title" className="mt-1 font-display text-2xl font-bold">
              {COLOSSEUM_META.fullName} — Summary &amp; Resume
            </h2>
            <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
              {COLOSSEUM_META.bio}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Executive Dossier"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:opacity-80 cursor-pointer"
            style={{ border: "1px solid var(--border)", color: "var(--muted)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-3">
          <a
            href={COLOSSEUM_META.resumePath}
            download="Jaskirat_Singh_Resume.pdf"
            className="accent-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider"
          >
            <Download className="h-4 w-4" />
            <span>Download Resume (PDF)</span>
          </a>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs font-semibold cursor-pointer"
            style={{ border: "1px solid var(--border-strong)", color: "var(--ink)" }}
          >
            <Printer className="h-4 w-4" />
            <span>Print Summary</span>
          </button>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {TROPHY_VAULT.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl p-3.5"
              style={{ background: "var(--card-sub)", border: "1px solid var(--border)" }}
            >
              <div className="font-mono text-xl font-bold" style={{ color: "var(--accent-text)" }}>
                {t.metric}
              </div>
              <div className="text-xs font-semibold">{t.title}</div>
              <div className="mt-0.5 text-[10px]" style={{ color: "var(--muted)" }}>
                {t.detail}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3 text-xs">
          <div className="rounded-2xl p-4" style={{ background: "var(--card-sub)", border: "1px solid var(--border)" }}>
            <h3 className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--accent-2-text)" }}>
              Experience
            </h3>
            <div className="mt-2 space-y-2">
              {EXPERIENCE_TIMELINE.map((exp) => (
                <div key={exp.id}>
                  <span className="font-semibold">{exp.role} @ {exp.org}</span>{" "}
                  <span className="font-mono" style={{ color: "var(--muted)" }}>({exp.period})</span>
                  <p style={{ color: "var(--muted)" }}>{exp.summary}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl p-4" style={{ background: "var(--card-sub)", border: "1px solid var(--border)" }}>
            <h3 className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--accent-2-text)" }}>
              Featured Projects
            </h3>
            <ul className="mt-2 space-y-1.5" style={{ color: "var(--muted)" }}>
              {GRAVE_PROJECTS.map((p) => (
                <li key={p.id}>
                  <span className="font-semibold" style={{ color: "var(--ink)" }}>{p.title}:</span>{" "}
                  {p.steps.spike.text}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl p-4" style={{ background: "var(--card-sub)", border: "1px solid var(--border)" }}>
            <h3 className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--accent-2-text)" }}>
              Technical Skills
            </h3>
            <div className="mt-2 space-y-1">
              {SKILL_CATEGORIES.map((g) => (
                <div key={g.id}>
                  <span className="font-mono">{g.title}: </span>
                  <span style={{ color: "var(--muted)" }}>{g.items.join(", ")}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-4 font-mono text-xs"
          style={{ borderColor: "var(--border)", color: "var(--muted)" }}
        >
          <span>{COLOSSEUM_META.email}</span>
          <a
            href={COLOSSEUM_META.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:underline"
            style={{ color: "var(--accent-2-text)" }}
          >
            GitHub (@{COLOSSEUM_META.githubHandle})
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
