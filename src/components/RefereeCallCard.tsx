"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  Clock,
  Flag,
  MessageSquareText,
  Play,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useDialogFocus } from "@/lib/useDialogFocus";

export interface RefereeCallCardProps {
  open: boolean;
  visitedCount: number;
  totalSections: number;
  rallyCount: number;
  matchSync: number;
  matchStartMs: number | null;
  whistleMuted: boolean;
  lastCall: string;
  onClose: () => void;
  onToggleMute: () => void;
  onCallUnexplored: () => void;
  onOpenDossier: () => void;
  onAskCoach: () => void;
  onStartTour: () => void;
  onReplayMatch: () => void;
}

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// Isolated clock component so ticking NEVER re-renders the 3D arena!
function LiveMatchClock({ matchStartMs }: { matchStartMs: number | null }) {
  const [elapsed, setElapsed] = useState(() =>
    matchStartMs ? Math.max(0, Math.floor((Date.now() - matchStartMs) / 1000)) : 0
  );

  useEffect(() => {
    if (!matchStartMs) return;
    const interval = window.setInterval(() => {
      setElapsed(Math.max(0, Math.floor((Date.now() - matchStartMs) / 1000)));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [matchStartMs]);

  return <span>{formatClock(elapsed)}</span>;
}

export function RefereeCallCard({
  open,
  visitedCount,
  totalSections,
  rallyCount,
  matchSync,
  matchStartMs,
  whistleMuted,
  lastCall,
  onClose,
  onToggleMute,
  onCallUnexplored,
  onOpenDossier,
  onAskCoach,
  onStartTour,
  onReplayMatch,
}: RefereeCallCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  useDialogFocus({
    open,
    containerRef: cardRef,
    onClose,
    trapFocus: false,
  });

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("[data-ref-root], [data-ref-toggle]")) return;
      onClose();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, onClose]);

  const remaining = Math.max(0, totalSections - visitedCount);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={cardRef}
          tabIndex={-1}
          initial={{ opacity: 0, y: -12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          role="dialog"
          aria-labelledby="referee-dialog-title"
          data-ref-root=""
          className="flow-glass-strong fixed top-20 right-4 z-50 w-[calc(100vw-2rem)] max-w-xs overflow-hidden rounded-3xl border will-change-transform"
          style={{ borderColor: "var(--border-strong)" }}
        >
          {/* Classic Referee Striped Accent Bar */}
          <div
            aria-hidden="true"
            className="h-2 w-full"
            style={{
              background:
                "repeating-linear-gradient(90deg, #F8FAFC 0px, #F8FAFC 10px, #0F172A 10px, #0F172A 20px)",
            }}
          />

          <div className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-xl border"
                  style={{
                    background: "var(--accent-soft)",
                    borderColor: "var(--border-strong)",
                    color: "var(--accent-text)",
                  }}
                >
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <div id="referee-dialog-title" className="font-display text-sm font-bold" style={{ color: "var(--ink)" }}>
                    Head Official
                  </div>
                  <div className="font-mono text-[9px] uppercase tracking-widest" style={{ color: "var(--accent-2-text)" }}>
                    {lastCall}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onToggleMute}
                  title={whistleMuted ? "Unmute Whistle Audio" : "Mute Whistle Audio"}
                  aria-label="Toggle whistle sound"
                  className="flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-[var(--btn-hover)] cursor-pointer"
                  style={{ color: whistleMuted ? "var(--muted)" : "var(--accent-2-text)" }}
                >
                  {whistleMuted ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close referee card"
                  className="flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-[var(--btn-hover)] cursor-pointer"
                  style={{ color: "var(--ink)" }}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div
              className="mt-3.5 grid grid-cols-3 gap-2 rounded-2xl border p-2.5 text-center"
              style={{ background: "var(--card-sub)", borderColor: "var(--border)" }}
            >
              <div>
                <div className="font-mono text-base font-bold leading-none" style={{ color: "var(--accent-text)" }}>
                  {visitedCount}/{totalSections}
                </div>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                  Zones
                </div>
              </div>
              <div>
                <div className="font-mono text-base font-bold leading-none" style={{ color: "var(--ink)" }}>
                  {rallyCount}
                </div>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                  Rallies
                </div>
              </div>
              <div>
                <div className="flex items-center justify-center gap-0.5 font-mono text-base font-bold leading-none" style={{ color: "var(--accent-2-text)" }}>
                  <Clock className="h-3 w-3 opacity-75" />
                  <LiveMatchClock matchStartMs={matchStartMs} />
                </div>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                  Clock
                </div>
              </div>
            </div>

            <div
              className="mt-2.5 flex items-center justify-between rounded-xl px-3 py-2 font-mono text-xs"
              style={{ background: "var(--chip-bg)", color: "var(--muted)" }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Flag className="h-3 w-3" style={{ color: "var(--accent-2-text)" }} />
                <span>Match Sync: {matchSync}%</span>
              </span>
              <span style={{ color: remaining === 0 ? "var(--status-ok)" : "var(--accent-text)" }}>
                {remaining === 0 ? "ALL CLEAR" : `${remaining} LEFT`}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={onCallUnexplored}
                className="accent-btn flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider cursor-pointer"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>
                  {remaining > 0 ? "Toss to Unexplored Zone" : "Random Play Toss"}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={onOpenDossier}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 font-mono text-[10px] font-bold transition hover:bg-[var(--btn-hover)] cursor-pointer"
                  style={{ borderColor: "var(--border)", color: "var(--ink)" }}
                >
                  <Award className="h-3 w-3" style={{ color: "var(--accent-2-text)" }} />
                  <span>30s Pitch</span>
                </button>
                <button
                  type="button"
                  onClick={onAskCoach}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 font-mono text-[10px] font-bold transition hover:bg-[var(--btn-hover)] cursor-pointer"
                  style={{ borderColor: "var(--border)", color: "var(--ink)" }}
                >
                  <MessageSquareText className="h-3 w-3" style={{ color: "var(--accent-text)" }} />
                  <span>Ask Coach</span>
                </button>
                <button
                  type="button"
                  onClick={onStartTour}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 font-mono text-[10px] font-bold transition hover:bg-[var(--btn-hover)] cursor-pointer"
                  style={{ borderColor: "var(--border)", color: "var(--ink)" }}
                >
                  <Play className="h-3 w-3 fill-current" style={{ color: "var(--accent-2-text)" }} />
                  <span>Full Match</span>
                </button>
                <button
                  type="button"
                  onClick={onReplayMatch}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 font-mono text-[10px] font-bold transition hover:bg-[var(--btn-hover)] cursor-pointer"
                  style={{ borderColor: "var(--border)", color: "var(--muted)" }}
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
