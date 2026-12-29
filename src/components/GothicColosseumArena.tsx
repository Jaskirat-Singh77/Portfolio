"use client";

import dynamic from "next/dynamic";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Moon,
  MousePointerClick,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sun,
  X,
} from "lucide-react";
import {
  COLOSSEUM_META,
  COURT_3D_POINTS,
  DeepDiveTarget,
  FIGURE_ORDER,
  FigureId,
  TOUR_SCRIPT,
  UNDEAD_FIGURES,
} from "@/data/colosseumData";
import {
  ARENA_THEMES,
  ArenaThemeId,
} from "@/data/themes";
import { CoachAction } from "@/lib/coachEngine";
import { playWhistleChirp } from "@/lib/whistleAudio";
import type {
  BallFlight3D,
  CrowdExcitement,
  Project3DToScreenFn,
  RefereeSignalState,
  ScoreboardData,
} from "./StadiumCourt3D";
import {
  ArsenalStage,
  ContactStage,
  ExperienceStage,
  LeadershipStage,
  OverviewStage,
  ProjectsStage,
  SkillsStage,
  TrophiesStage,
} from "./ArenaSections";
import { CoachChatbot } from "./CoachChatbot";
import { CommandPlaybook } from "./CommandPlaybook";
import { DeepDiveSheet } from "./DeepDiveSheet";
import { RefereeCallCard } from "./RefereeCallCard";
import { SovereignDossierModal } from "./SovereignDossierModal";
import {
  ViewportBallFlight,
  ViewportBallOverlay,
} from "./ViewportBallOverlay";
import { VolleyballIcon } from "./VolleyballIcon";

// Attacker zones whose cross-net shots become explosive Jump Spikes!
const SPIKER_ZONES = new Set<FigureId>([
  "PROJECTS",
  "EXPERIENCE",
  "TROPHIES",
  "LEADERSHIP",
]);

// Deduplicated scoreboard ticker text (never echoes specific KPI numbers shown on the cards!)
const SECTION_TICKERS: Record<FigureId, string> = {
  OVERVIEW: "TEAM CAPTAIN · BACKEND, AI & IOT SYSTEMS",
  PROJECTS: "SIGNATURE PLAYS · SELECT A CARD TO INSPECT",
  SKILLS: "TACTICAL STACK · TOOLS MAPPED BY COURT ZONE",
  EXPERIENCE: "MATCH HISTORY · AGILE SPRINT & OPEN SOURCE",
  LEADERSHIP: "FLOOR GENERAL · TEAM & EVENT ORCHESTRATION",
  TROPHIES: "PODIUM HONORS · COMPETITIVE & ACADEMIC",
  ARSENAL: "SCOUTING PASS · RESUME & PROFILES",
  CONTACT: "SERVICE LINE · SEND A MESSAGE TO CONNECT",
};

const StadiumCourt3D = dynamic(
  () => import("./StadiumCourt3D").then((m) => m.StadiumCourt3D),
  {
    ssr: false,
    loading: () => <div className="fixed inset-0 z-0 bg-[#080E1C]" />,
  }
);

const SPARK_OFFSETS = [
  { x: -26, y: -18 },
  { x: 24, y: -20 },
  { x: -30, y: 6 },
  { x: 30, y: 4 },
  { x: -18, y: 24 },
  { x: 20, y: 22 },
  { x: 0, y: -26 },
  { x: 2, y: 28 },
];

// Labeled Match Sync Badge (replaces bare mystery "36" ring, retains manaVialRef for 100% Strike!)
function MatchSyncBadge({
  percent,
  manaVialRef,
  impactKey,
}: {
  percent: number;
  manaVialRef: React.RefObject<HTMLDivElement | null>;
  impactKey: number;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 11;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - clamped / 100);

  return (
    <motion.div
      ref={manaVialRef}
      key={`sync-ring-${impactKey}`}
      animate={
        impactKey > 0
          ? { scale: [1, 1.16, 0.96, 1.06, 1] }
          : { scale: 1 }
      }
      transition={{ duration: 0.42, ease: "easeOut" }}
      className="relative flex items-center gap-2 rounded-full px-2.5 py-1"
      style={{ background: "rgba(255,255,255,0.06)", border: "1px solid var(--border)" }}
      title="Progress: percentage of portfolio explored. Reach 100% to unlock the Executive Dossier!"
    >
      {impactKey > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center"
        >
          <motion.span
            initial={{ scale: 0.5, opacity: 0.9 }}
            animate={{ scale: 2.3, opacity: 0 }}
            transition={{ duration: 0.52, ease: "easeOut" }}
            className="absolute h-8 w-8 rounded-full border-2"
            style={{ borderColor: "var(--accent)" }}
          />
          {SPARK_OFFSETS.map((s, i) => (
            <motion.span
              key={i}
              initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
              animate={{ x: s.x, y: s.y, scale: 0.2, opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="absolute h-1.5 w-1.5 rounded-full"
              style={{ background: i % 2 === 0 ? "var(--accent)" : "var(--accent-2)" }}
            />
          ))}
        </div>
      )}

      <svg viewBox="0 0 28 28" className="h-6 w-6 -rotate-90">
        <circle
          cx="14"
          cy="14"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="2.8"
        />
        <motion.circle
          cx="14"
          cy="14"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeDasharray={circ}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </svg>
      <span className="font-mono text-xs font-bold whitespace-nowrap" style={{ color: "var(--ink)" }}>
        <span className="hidden sm:inline" style={{ color: "var(--muted)" }}>
          Sync{" "}
        </span>
        {clamped}%
      </span>
    </motion.div>
  );
}

export function GothicColosseumArena() {
  const [themeId, setThemeId] = useState<ArenaThemeId>("dark");
  const stage1DownRef = useRef<{ x: number; y: number } | null>(null);
  const [isAwakened, setIsAwakened] = useState(false);
  const [isServing, setIsServing] = useState(false);
  const [figuresRaised, setFiguresRaised] = useState(false);
  const [activeFigure, setActiveFigure] = useState<FigureId>("OVERVIEW");

  const [serveBonus, setServeBonus] = useState(0);
  const [visitedFigures, setVisitedFigures] = useState<Set<FigureId>>(
    () => new Set()
  );
  const [inspectedSteps, setInspectedSteps] = useState<Set<string>>(
    () => new Set()
  );
  const [dossierOpen, setDossierOpen] = useState(false);
  const [deepDive, setDeepDive] = useState<DeepDiveTarget | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [cameraResetKey, setCameraResetKey] = useState(0);

  // Full-Match Broadcast Tour Director
  const [tourActive, setTourActive] = useState(false);
  const [tourPaused, setTourPaused] = useState(false);
  const [tourStepIdx, setTourStepIdx] = useState(0);
  const [tourRunId, setTourRunId] = useState(0);
  const tourPendingServeRef = useRef(false);
  const tourTimerRef = useRef<number | null>(null);
  const tourSubTimerRef = useRef<number | null>(null);

  // Coach AI Chatbot & 3D Referee State
  const [coachOpen, setCoachOpen] = useState(false);
  const [coachInitialPrompt, setCoachInitialPrompt] = useState<{
    id: number;
    text: string;
  } | null>(null);
  const [refereeOpen, setRefereeOpen] = useState(false);
  const [whistleMuted, setWhistleMuted] = useState(false);
  const [refSignal, setRefSignal] = useState<RefereeSignalState>({
    id: 0,
    kind: "idle",
  });
  const [lastRefCall, setLastRefCall] = useState("FAIR PLAY · WATCHING");
  const [rallyCount, setRallyCount] = useState(0);
  const [matchStartMs, setMatchStartMs] = useState<number | null>(null);
  const [guideOpen, setGuideOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCamHint, setShowCamHint] = useState(true);
  const refSignalSeqRef = useRef(0);
  const refResetTimerRef = useRef<number | null>(null);
  const promptSeqRef = useRef(0);

  const [ballFlight, setBallFlight] = useState<BallFlight3D | null>(null);
  const [restingBallPos, setRestingBallPos] = useState<[number, number, number]>(
    COURT_3D_POINTS.serveOrigin
  );
  const [shockwave, setShockwave] = useState<{
    id: number;
    pos: [number, number, number];
    kind: "normal" | "spike" | "ace" | "oob";
  } | null>(null);
  const [crowdExcitement, setCrowdExcitement] = useState<CrowdExcitement | null>(null);
  const [courtBanner, setCourtBanner] = useState<{
    text: string;
    tone: "tempo" | "ace" | "oob";
  } | null>(null);

  const manaVialRef = useRef<HTMLDivElement | null>(null);
  const projectorRef = useRef<Project3DToScreenFn | null>(null);
  const hasStruckManaRef = useRef(false);
  const [viewportFlight, setViewportFlight] =
    useState<ViewportBallFlight | null>(null);
  const [vialImpactKey, setVialImpactKey] = useState(0);
  const [highlightDossier, setHighlightDossier] = useState(false);

  const activeFlightRef = useRef<{
    id: number;
    kind: BallFlight3D["kind"];
    targetId?: FigureId;
    landingPos: [number, number, number];
    returnPos?: [number, number, number];
  } | null>(null);

  const timersRef = useRef<number[]>([]);
  const seqRef = useRef(0);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const clearTourTimers = useCallback(() => {
    if (tourTimerRef.current !== null) {
      window.clearTimeout(tourTimerRef.current);
      tourTimerRef.current = null;
    }
    if (tourSubTimerRef.current !== null) {
      window.clearTimeout(tourSubTimerRef.current);
      tourSubTimerRef.current = null;
    }
  }, []);

  useEffect(
    () => () => {
      clearTimers();
      clearTourTimers();
      if (refResetTimerRef.current !== null) {
        window.clearTimeout(refResetTimerRef.current);
      }
    },
    [clearTourTimers]
  );

  const hasPopupOpen = Boolean(
    deepDive ||
      coachOpen ||
      refereeOpen ||
      commandOpen ||
      dossierOpen ||
      guideOpen ||
      menuOpen
  );

  // Close Menu dropdown or Quick Court Guide whenever clicking outside
  useEffect(() => {
    if (!menuOpen && !guideOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null;
      if (menuOpen && !el?.closest("[data-menu-root]")) {
        setMenuOpen(false);
      }
      if (guideOpen && !el?.closest("[data-guide-root]")) {
        setGuideOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [menuOpen, guideOpen]);

  // Auto-dismiss one-time startup guide after 9 seconds
  useEffect(() => {
    if (!guideOpen) return;
    const t = window.setTimeout(() => setGuideOpen(false), 9000);
    return () => window.clearTimeout(t);
  }, [guideOpen]);

  const triggerRefSignal = useCallback(
    (
      kind: "whistle" | "ace" | "oob",
      label: string,
      opts?: { sound?: boolean }
    ) => {
      refSignalSeqRef.current += 1;
      setRefSignal({ id: refSignalSeqRef.current, kind });
      setLastRefCall(label);
      if (opts?.sound !== false) {
        playWhistleChirp(
          kind === "ace" ? "ace" : kind === "oob" ? "fault" : "call",
          whistleMuted
        );
      }
      if (refResetTimerRef.current !== null) {
        window.clearTimeout(refResetTimerRef.current);
      }
      refResetTimerRef.current = window.setTimeout(() => {
        setRefSignal((prev) => ({ id: prev.id, kind: "idle" }));
      }, 2800);
    },
    [whistleMuted]
  );

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const soulMana = Math.min(
    100,
    serveBonus + visitedFigures.size * 8 + inspectedSteps.size * 6
  );
  const highTempo = Boolean(ballFlight) || Boolean(viewportFlight);
  const isPassing =
    Boolean(ballFlight) || Boolean(viewportFlight) || isServing;

  const currentTheme = ARENA_THEMES[themeId];
  const activeNode = UNDEAD_FIGURES[activeFigure];
  const activeIdx = FIGURE_ORDER.indexOf(activeFigure);
  const prevFigure =
    FIGURE_ORDER[(activeIdx - 1 + FIGURE_ORDER.length) % FIGURE_ORDER.length];
  const nextFigure = FIGURE_ORDER[(activeIdx + 1) % FIGURE_ORDER.length];

  // Trigger 100% Match Sync cross-boundary strike into the top-right ring
  useEffect(() => {
    if (soulMana < 100 || !isAwakened || hasStruckManaRef.current || isServing) {
      return;
    }
    hasStruckManaRef.current = true;

    const launchTimer = window.setTimeout(() => {
      const vialEl = manaVialRef.current;
      const project = projectorRef.current;
      if (!vialEl) return;

      const rect = vialEl.getBoundingClientRect();
      const vialPt = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
      const projected = project?.(UNDEAD_FIGURES[activeFigure].pos3d);
      const originPt = projected ?? {
        x: window.innerWidth * 0.48,
        y: window.innerHeight * 0.35,
      };

      seqRef.current += 1;
      setCourtBanner({ text: "100% MATCH SYNC // DOSSIER UNLOCKED", tone: "ace" });
      setViewportFlight({
        id: seqRef.current,
        from: originPt,
        to: vialPt,
        duration: 0.56,
        arcLift: 95,
      });

      schedule(() => {
        setVialImpactKey((k) => k + 1);
        setHighlightDossier(true);

        seqRef.current += 1;
        setViewportFlight({
          id: seqRef.current,
          from: vialPt,
          to: originPt,
          duration: 0.52,
          arcLift: 100,
        });

        schedule(() => {
          setViewportFlight(null);
          setCourtBanner(null);
        }, 540);
        schedule(() => setHighlightDossier(false), 5200);
      }, 560);
    }, 180);

    timersRef.current.push(launchTimer);
  }, [soulMana, isAwakened, isServing, activeFigure]);

  const handleBallFlightComplete = useCallback((flightId: number) => {
    const meta = activeFlightRef.current;
    if (!meta || meta.id !== flightId) return;
    activeFlightRef.current = null;

    setBallFlight(null);
    setShockwave({
      id: flightId,
      pos: meta.landingPos,
      kind:
        meta.kind === "oob"
          ? "oob"
          : meta.kind === "ace"
            ? "ace"
            : meta.kind === "spike"
              ? "spike"
              : "normal",
    });
    setCrowdExcitement({
      id: flightId,
      kind:
        meta.kind === "ace"
          ? "ace"
          : meta.kind === "spike"
            ? "spike"
            : meta.kind === "oob"
              ? "oob"
              : meta.kind === "serve"
                ? "serve"
                : "pass",
      x: meta.landingPos[0],
      z: meta.landingPos[2],
    });

    if (meta.kind === "serve") {
      setRestingBallPos(meta.landingPos);
      setFiguresRaised(true);
      setServeBonus(20);
      setVisitedFigures(new Set(["OVERVIEW"]));
      setActiveFigure("OVERVIEW");
      setRallyCount((c) => c + 1);
      setCourtBanner(null);
      setIsAwakened(true);
      setIsServing(false);
      setMatchStartMs((prev) => prev ?? Date.now());
      triggerRefSignal("whistle", "PLAY BALL · MATCH LIVE");

      if (tourPendingServeRef.current) {
        tourPendingServeRef.current = false;
        setTourStepIdx(0);
        setTourPaused(false);
        setTourRunId((n) => n + 1);
        setTourActive(true);
      }
    } else if (meta.kind === "pass" || meta.kind === "spike") {
      // UI, dock & camera already blended smoothly mid-flight!
      setRestingBallPos(meta.landingPos);
      setRallyCount((c) => c + 1);
      if (meta.kind === "spike") {
        triggerRefSignal("ace", "BOOM · SPIKE KILL!", { sound: false });
        setCourtBanner({ text: "SPIKE LANDED! · CROWD ROARS", tone: "ace" });
        schedule(() => setCourtBanner(null), 1300);
      } else {
        setCourtBanner(null);
      }
    } else if (meta.kind === "ace") {
      if (meta.returnPos) setRestingBallPos(meta.returnPos);
      setRallyCount((c) => c + 1);
      setCourtBanner({ text: "SERVICE ACE // MESSAGE SENT", tone: "ace" });
      triggerRefSignal("ace", "POINT · SERVICE ACE!");
    } else if (meta.kind === "oob") {
      if (meta.returnPos) setRestingBallPos(meta.returnPos);
      setCourtBanner({ text: "OUT OF BOUNDS // TRY AGAIN", tone: "oob" });
      triggerRefSignal("oob", "FAULT · OUT OF BOUNDS");
    }
  }, [triggerRefSignal]);

  const handleServeToAwaken = useCallback(() => {
    if (isServing || isAwakened) return;
    clearTimers();
    setGuideOpen(false);
    setIsServing(true);
    setCourtBanner({ text: "SERVING INTO ARENA...", tone: "tempo" });

    seqRef.current += 1;
    const id = seqRef.current;
    const targetPos = UNDEAD_FIGURES.OVERVIEW.pos3d;
    activeFlightRef.current = {
      id,
      kind: "serve",
      targetId: "OVERVIEW",
      landingPos: targetPos,
    };

    setBallFlight({
      id,
      from: COURT_3D_POINTS.serveOrigin,
      to: targetPos,
      duration: 0.72,
      arcHeight: 3.0,
      kind: "serve",
    });
  }, [isServing, isAwakened]);

  const handleSkipRitual = () => {
    clearTimers();
    activeFlightRef.current = null;
    setGuideOpen(false);
    setIsServing(false);
    setBallFlight(null);
    setViewportFlight(null);
    setShockwave(null);
    setCourtBanner(null);
    setFiguresRaised(true);
    setIsAwakened(true);
    setActiveFigure("OVERVIEW");
    setServeBonus(20);
    setVisitedFigures(new Set(["OVERVIEW"]));
    setMatchStartMs(Date.now());
    setRestingBallPos(UNDEAD_FIGURES.OVERVIEW.pos3d);
  };

  const handleResetRitual = () => {
    clearTimers();
    clearTourTimers();
    tourPendingServeRef.current = false;
    activeFlightRef.current = null;
    setIsServing(false);
    setIsAwakened(false);
    setFiguresRaised(false);
    setBallFlight(null);
    setViewportFlight(null);
    setShockwave(null);
    setCourtBanner(null);
    setDeepDive(null);
    setCommandOpen(false);
    setCoachOpen(false);
    setRefereeOpen(false);
    setCameraResetKey((k) => k + 1);
    setGuideOpen(false);
    setTourActive(false);
    setTourPaused(false);
    setTourStepIdx(0);
    setRallyCount(0);
    setMatchStartMs(null);
    setLastRefCall("FAIR PLAY · WATCHING");
    setRestingBallPos(COURT_3D_POINTS.serveOrigin);
    setActiveFigure("OVERVIEW");
  };

  const launchPassTo = useCallback(
    (targetId: FigureId, options?: { fromTour?: boolean; force?: boolean }) => {
      if (!options?.fromTour) {
        setGuideOpen(false);
        setTourActive(false);
        setTourPaused(false);
        clearTourTimers();
      }
      setCameraResetKey((k) => k + 1);

      if (!isAwakened) {
        clearTimers();
        activeFlightRef.current = null;
        setIsServing(false);
        setBallFlight(null);
        setViewportFlight(null);
        setFiguresRaised(true);
        setIsAwakened(true);
        setActiveFigure(targetId);
        setServeBonus(20);
        setVisitedFigures(new Set([targetId]));
        setRallyCount((c) => c + 1);
        setMatchStartMs((prev) => prev ?? Date.now());
        setRestingBallPos(UNDEAD_FIGURES[targetId].pos3d);
        return;
      }

      if (targetId === activeFigure) return;
      clearTimers();

      const fromNode = UNDEAD_FIGURES[activeFigure];
      const toNode = UNDEAD_FIGURES[targetId];
      const fromPos = fromNode.pos3d;
      const toPos = toNode.pos3d;
      const dist = Math.hypot(toPos[0] - fromPos[0], toPos[2] - fromPos[2]);
      const isSpike =
        fromNode.side !== toNode.side && SPIKER_ZONES.has(activeFigure);

      // Transition dock, camera & dissolving cards IMMEDIATELY so UI blends seamlessly while ball flies!
      setActiveFigure(targetId);
      setVisitedFigures((prev) => {
        if (prev.has(targetId)) return prev;
        const next = new Set(prev);
        next.add(targetId);
        return next;
      });

      seqRef.current += 1;
      const id = seqRef.current;
      activeFlightRef.current = {
        id,
        kind: isSpike ? "spike" : "pass",
        targetId,
        landingPos: toPos,
      };

      if (isSpike) {
        setCourtBanner({ text: `SPIKE!! → ${toNode.label}`, tone: "tempo" });
      }

      setBallFlight({
        id,
        from: fromPos,
        to: toPos,
        duration: isSpike
          ? Math.min(0.64, Math.max(0.46, dist * 0.045))
          : Math.min(1.02, Math.max(0.72, dist * 0.072)),
        arcHeight: isSpike ? 1.95 : Math.max(2.0, Math.min(3.3, dist * 0.25)),
        kind: isSpike ? "spike" : "pass",
      });
    },
    [isAwakened, activeFigure, clearTourTimers]
  );

  const handleSelectFigure = useCallback(
    (targetId: FigureId) => {
      launchPassTo(targetId);
    },
    [launchPassTo]
  );

  const handleOpenDeepDive = useCallback(
    (target: DeepDiveTarget, options?: { fromTour?: boolean }) => {
      if (!options?.fromTour) {
        setGuideOpen(false);
        setTourActive(false);
        setTourPaused(false);
        clearTourTimers();
      }
      setDeepDive(target);
      setInspectedSteps((prev) => {
        const token = `${target.kind}:${target.id}:open`;
        if (prev.has(token)) return prev;
        const next = new Set(prev);
        next.add(token);
        return next;
      });
    },
    [clearTourTimers]
  );

  const handleCommandOpenDeepDive = useCallback(
    (section: FigureId, target: DeepDiveTarget) => {
      setTourActive(false);
      setTourPaused(false);
      clearTourTimers();
      setCameraResetKey((k) => k + 1);
      if (!isAwakened || activeFigure === section) {
        launchPassTo(section);
        handleOpenDeepDive(target);
      } else {
        launchPassTo(section);
        schedule(() => handleOpenDeepDive(target), 420);
      }
    },
    [isAwakened, activeFigure, launchPassTo, handleOpenDeepDive, clearTourTimers]
  );

  const fireDemoAce = useCallback(() => {
    const origin = UNDEAD_FIGURES.CONTACT.pos3d;
    seqRef.current += 1;
    const id = seqRef.current;
    activeFlightRef.current = {
      id,
      kind: "ace",
      landingPos: COURT_3D_POINTS.aceTarget,
      returnPos: origin,
    };
    setBallFlight({
      id,
      from: origin,
      to: COURT_3D_POINTS.aceTarget,
      duration: 0.65,
      arcHeight: 3.1,
      kind: "ace",
    });
  }, []);

  const executeTourBeat = useCallback(
    (idx: number) => {
      const beat = TOUR_SCRIPT[idx];
      if (!beat) return;
      clearTourTimers();
      setTourStepIdx(idx);
      setTourRunId((n) => n + 1);
      setCameraResetKey((k) => k + 1);
      setCommandOpen(false);
      setDossierOpen(false);
      setRefereeOpen(false);
      setCoachOpen(false);

      // Move ball & camera straight to this beat's court zone
      if (activeFigure !== beat.section) {
        launchPassTo(beat.section, { fromTour: true, force: true });
      }

      if (beat.deepDive) {
        const target = beat.deepDive;
        const delay = activeFigure === beat.section ? 260 : 760;
        tourSubTimerRef.current = window.setTimeout(() => {
          handleOpenDeepDive(target, { fromTour: true });
        }, delay);
      } else {
        setDeepDive(null);
      }

      if (beat.serveAceFinale) {
        const aceDelay = activeFigure === beat.section ? 550 : 950;
        tourSubTimerRef.current = window.setTimeout(() => {
          fireDemoAce();
        }, aceDelay);
      }
    },
    [activeFigure, launchPassTo, handleOpenDeepDive, fireDemoAce, clearTourTimers]
  );

  const handleStopTour = useCallback(() => {
    clearTourTimers();
    tourPendingServeRef.current = false;
    setTourActive(false);
    setTourPaused(false);
  }, [clearTourTimers]);

  const handleToggleTour = useCallback(() => {
    if (tourActive) {
      handleStopTour();
      return;
    }

    setDeepDive(null);
    setCameraResetKey((k) => k + 1);
    setCommandOpen(false);
    setDossierOpen(false);
    setRefereeOpen(false);
    setCoachOpen(false);

    if (!isAwakened) {
      // Play the REAL opening serve into the arena, then automatically kick off Beat 0!
      tourPendingServeRef.current = true;
      handleServeToAwaken();
      return;
    }

    setTourPaused(false);
    setTourActive(true);
    executeTourBeat(0);
  }, [tourActive, isAwakened, handleStopTour, handleServeToAwaken, executeTourBeat]);

  const handleTourPrev = useCallback(() => {
    const prevIdx = (tourStepIdx - 1 + TOUR_SCRIPT.length) % TOUR_SCRIPT.length;
    setTourPaused(false);
    executeTourBeat(prevIdx);
  }, [tourStepIdx, executeTourBeat]);

  const handleTourNext = useCallback(() => {
    const nextIdx = (tourStepIdx + 1) % TOUR_SCRIPT.length;
    setTourPaused(false);
    executeTourBeat(nextIdx);
  }, [tourStepIdx, executeTourBeat]);

  const handleDownloadResume = useCallback(() => {
    const a = document.createElement("a");
    a.href = COLOSSEUM_META.resumePath;
    a.download = "Jaskirat_Singh_Resume.pdf";
    a.click();
  }, []);

  const handleClickReferee = useCallback(() => {
    if (!refereeOpen) {
      triggerRefSignal("whistle", "OFFICIAL REVIEW · OPEN");
    }
    setCoachOpen(false);
    setCommandOpen(false);
    setRefereeOpen((prev) => !prev);
  }, [refereeOpen, triggerRefSignal]);

  const handleClickCoach = useCallback(() => {
    setRefereeOpen(false);
    setCommandOpen(false);
    setCoachOpen((prev) => !prev);
  }, []);

  const scoreboardData = useMemo<ScoreboardData>(
    () => ({
      visitedCount: visitedFigures.size,
      totalSections: FIGURE_ORDER.length,
      rallyCount,
      matchSync: soulMana,
      statusText: isAwakened
        ? courtBanner?.text ?? SECTION_TICKERS[activeFigure]
        : "PRESS WATCH TOUR OR CLICK SERVE TO BEGIN",
    }),
    [visitedFigures.size, rallyCount, soulMana, isAwakened, courtBanner, activeFigure]
  );

  const handleCallUnexplored = useCallback(() => {
    setRefereeOpen(false);
    const unexplored = FIGURE_ORDER.filter((id) => !visitedFigures.has(id));
    const pool =
      unexplored.length > 0
        ? unexplored
        : FIGURE_ORDER.filter((id) => id !== activeFigure);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? "PROJECTS";
    triggerRefSignal("whistle", `TOSS → ${pick}`);
    launchPassTo(pick);
  }, [visitedFigures, activeFigure, triggerRefSignal, launchPassTo]);

  const handleAskCoachFromPrompt = useCallback((prompt: string) => {
    setDeepDive(null);
    setRefereeOpen(false);
    setCommandOpen(false);
    handleStopTour();
    promptSeqRef.current += 1;
    setCoachInitialPrompt({ id: promptSeqRef.current, text: prompt });
    setCoachOpen(true);
  }, [handleStopTour]);

  const handleCoachAction = useCallback(
    (action: CoachAction) => {
      if (action.kind === "section") {
        launchPassTo(action.section);
      } else if (action.kind === "deepDive") {
        setCoachOpen(false);
        handleCommandOpenDeepDive(action.section, action.target);
      } else if (action.kind === "tour") {
        setCoachOpen(false);
        if (!tourActive) handleToggleTour();
      } else if (action.kind === "resume") {
        handleDownloadResume();
      } else if (action.kind === "dossier") {
        setCoachOpen(false);
        setDossierOpen(true);
      } else if (action.kind === "referee") {
        setCoachOpen(false);
        triggerRefSignal("whistle", "OFFICIAL CHECK");
        setRefereeOpen(true);
      } else if (action.kind === "github") {
        window.open(COLOSSEUM_META.githubUrl, "_blank", "noopener,noreferrer");
      }
    },
    [
      launchPassTo,
      handleCommandOpenDeepDive,
      tourActive,
      handleToggleTour,
      handleDownloadResume,
      triggerRefSignal,
    ]
  );

  // Full-Match Broadcast Tour Scheduler (separate ref so ball passes never cancel it!)
  useEffect(() => {
    if (!tourActive || tourPaused || !isAwakened) return;
    const beat = TOUR_SCRIPT[tourStepIdx];
    if (!beat) return;

    tourTimerRef.current = window.setTimeout(() => {
      if (tourStepIdx + 1 >= TOUR_SCRIPT.length) {
        // Complete the full match gracefully on the Contact serve line!
        setTourActive(false);
        setTourPaused(false);
        setCourtBanner({ text: "MATCH COMPLETE · READY FOR NEXT SET", tone: "ace" });
        return;
      }
      executeTourBeat(tourStepIdx + 1);
    }, beat.durationMs);

    return () => {
      if (tourTimerRef.current !== null) {
        window.clearTimeout(tourTimerRef.current);
        tourTimerRef.current = null;
      }
    };
  }, [tourActive, tourPaused, isAwakened, tourStepIdx, tourRunId, executeTourBeat]);

  // Global Cmd/Ctrl+K Command Palette & Priority Escape + Arena Keys/Wheel
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        handleStopTour();
        setCommandOpen((o) => !o);
        return;
      }

      if (e.key === "Escape") {
        if (commandOpen) {
          setCommandOpen(false);
        } else if (guideOpen) {
          setGuideOpen(false);
        } else if (coachOpen) {
          setCoachOpen(false);
        } else if (refereeOpen) {
          setRefereeOpen(false);
        } else if (deepDive) {
          handleStopTour();
          setDeepDive(null);
        } else if (dossierOpen) {
          setDossierOpen(false);
        } else if (tourActive) {
          handleStopTour();
        }
        return;
      }

      if (!isAwakened || guideOpen || commandOpen || coachOpen || refereeOpen || deepDive || dossierOpen) return;

      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "ArrowRight") {
        handleSelectFigure(nextFigure);
      } else if (e.key === "ArrowLeft") {
        handleSelectFigure(prevFigure);
      } else if (e.key >= "1" && e.key <= "8") {
        const target = FIGURE_ORDER[Number(e.key) - 1];
        if (target) handleSelectFigure(target);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [
    isAwakened,
    guideOpen,
    commandOpen,
    coachOpen,
    refereeOpen,
    deepDive,
    dossierOpen,
    tourActive,
    nextFigure,
    prevFigure,
    handleSelectFigure,
    handleStopTour,
  ]);

  // Deliberate, silky slow wheel scrolling across all scrollable panels & card decks
  useEffect(() => {
    const states = new WeakMap<
      HTMLElement,
      { target: number; raf: number | null }
    >();
    const activeRafs = new Set<number>();

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < 1) return;
      const targetEl = e.target as HTMLElement | null;
      const container = targetEl?.closest(
        ".smooth-scroll, .overflow-y-auto"
      ) as HTMLElement | null;
      if (!container) return;

      const maxScroll = container.scrollHeight - container.clientHeight;
      if (maxScroll <= 1) return;

      const deltaPx =
        e.deltaMode === 1
          ? e.deltaY * 18
          : e.deltaMode === 2
            ? e.deltaY * container.clientHeight
            : e.deltaY;

      // Ignore if already at boundary moving further out
      if (
        (deltaPx < 0 && container.scrollTop <= 0) ||
        (deltaPx > 0 && container.scrollTop >= maxScroll - 1)
      ) {
        return;
      }

      e.preventDefault();

      let state = states.get(container);
      if (!state) {
        state = { target: container.scrollTop, raf: null };
        states.set(container, state);
      } else if (state.raf === null) {
        state.target = container.scrollTop;
      }

      state.target = Math.max(
        0,
        Math.min(maxScroll, state.target + deltaPx * 0.42)
      );

      if (state.raf === null) {
        const s = state;
        const step = () => {
          const diff = s.target - container.scrollTop;
          if (Math.abs(diff) < 0.6) {
            container.scrollTop = s.target;
            if (s.raf !== null) activeRafs.delete(s.raf);
            s.raf = null;
            return;
          }
          container.scrollTop += diff * 0.14;
          const nextRaf = window.requestAnimationFrame(step);
          if (s.raf !== null) activeRafs.delete(s.raf);
          s.raf = nextRaf;
          activeRafs.add(nextRaf);
        };
        const firstRaf = window.requestAnimationFrame(step);
        s.raf = firstRaf;
        activeRafs.add(firstRaf);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      activeRafs.forEach((id) => window.cancelAnimationFrame(id));
      activeRafs.clear();
    };
  }, []);

  const handleInspectStep = (token: string) => {
    setInspectedSteps((prev) => {
      if (prev.has(token)) return prev;
      const next = new Set(prev);
      next.add(token);
      return next;
    });
  };

  const handleServeAce = () => {
    if (isPassing) return;
    clearTimers();
    setCourtBanner({ text: "SERVING ACE...", tone: "tempo" });

    const origin = UNDEAD_FIGURES.CONTACT.pos3d;
    seqRef.current += 1;
    const id = seqRef.current;
    activeFlightRef.current = {
      id,
      kind: "ace",
      landingPos: COURT_3D_POINTS.aceTarget,
      returnPos: origin,
    };

    setBallFlight({
      id,
      from: origin,
      to: COURT_3D_POINTS.aceTarget,
      duration: 0.65,
      arcHeight: 3.1,
      kind: "ace",
    });
  };

  const handleOutOfBounds = () => {
    if (isPassing) return;
    clearTimers();
    setCourtBanner({ text: "SERVING...", tone: "tempo" });

    const origin = UNDEAD_FIGURES.CONTACT.pos3d;
    seqRef.current += 1;
    const id = seqRef.current;
    activeFlightRef.current = {
      id,
      kind: "oob",
      landingPos: COURT_3D_POINTS.oobTarget,
      returnPos: origin,
    };

    setBallFlight({
      id,
      from: origin,
      to: COURT_3D_POINTS.oobTarget,
      duration: 0.58,
      arcHeight: 2.3,
      kind: "oob",
    });
  };

  return (
    <div
      style={currentTheme.cssVars as React.CSSProperties}
      className={`relative h-screen w-screen overflow-hidden ${
        !isAwakened && !isServing ? "cursor-pointer" : ""
      }`}
      onPointerDownCapture={(e) => {
        if (!isAwakened && !isServing) {
          stage1DownRef.current = { x: e.clientX, y: e.clientY };
        }
      }}
      onPointerUp={(e) => {
        if (
          isAwakened ||
          isServing ||
          guideOpen ||
          coachOpen ||
          commandOpen ||
          refereeOpen ||
          dossierOpen ||
          menuOpen
        ) {
          return;
        }
        const el = e.target as HTMLElement | null;
        if (el?.closest("button, a, input, textarea, [role='dialog'], header, [data-guide-root], [data-menu-root]")) {
          stage1DownRef.current = null;
          return;
        }
        const down = stage1DownRef.current;
        stage1DownRef.current = null;
        if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 7) {
          handleServeToAwaken();
        }
      }}
    >
      {/* Full-Bleed Live 3D Stadium (Adapts Colors & Camera Angle Per Section!) */}
      <StadiumCourt3D
        themeId={themeId}
        isAwakened={isAwakened}
        figuresRaised={figuresRaised}
        activeFigure={activeFigure}
        cameraResetKey={cameraResetKey}
        brightShowcase={!hasPopupOpen}
        ballFlight={ballFlight}
        restingBallPos={restingBallPos}
        hideBall={Boolean(viewportFlight)}
        shockwave={shockwave}
        crowdExcitement={crowdExcitement}
        refSignal={refSignal}
        scoreboard={scoreboardData}
        onClickReferee={handleClickReferee}
        onClickCoach={handleClickCoach}
        onUserOrbitStart={handleStopTour}
        onSelectFigure={handleSelectFigure}
        onBallFlightComplete={handleBallFlightComplete}
        projectorRef={projectorRef}
      />

      {/* Full-Match Tour Top-Edge Progress Rail */}
      {tourActive && isAwakened && TOUR_SCRIPT[tourStepIdx] && (
        <div className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[3px] bg-white/10">
          {!tourPaused && (
            <motion.div
              key={`tour-bar-${tourRunId}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: TOUR_SCRIPT[tourStepIdx].durationMs / 1000,
                ease: "linear",
              }}
              className="h-full origin-left"
              style={{ background: "linear-gradient(90deg, var(--accent), var(--accent-2))" }}
            />
          )}
        </div>
      )}

      {/* Adaptive daylight/night reading scrim — lighter when no popup is open */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-300"
        style={{
          opacity: isAwakened ? 1 : 0.65,
          background:
            currentTheme.id === "light"
              ? hasPopupOpen
                ? "linear-gradient(to top, rgba(130,147,170,0.72) 0%, rgba(130,147,170,0.34) 48%, rgba(130,147,170,0.12) 100%)"
                : isAwakened
                  ? "linear-gradient(to top, rgba(130,147,170,0.52) 0%, rgba(130,147,170,0.14) 36%, transparent 100%)"
                  : "linear-gradient(to top, rgba(122,140,164,0.62) 0%, rgba(122,140,164,0.16) 40%, transparent 100%)"
              : hasPopupOpen
                ? "linear-gradient(to top, rgba(6,10,20,0.86) 0%, rgba(6,10,20,0.52) 50%, rgba(6,10,20,0.24) 100%)"
                : isAwakened
                  ? "linear-gradient(to top, rgba(6,10,20,0.68) 0%, rgba(6,10,20,0.28) 38%, rgba(6,10,20,0.04) 100%)"
                  : "linear-gradient(to top, rgba(6,10,20,0.74) 0%, rgba(6,10,20,0.2) 44%, transparent 100%)",
        }}
      />

      {/* Subtle Calm Watermark Section Number (gentle fade, no sliding distraction) */}
      <AnimatePresence mode="wait">
        {isAwakened && (
          <motion.div
            key={`wm-${activeFigure}`}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.032 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed right-8 bottom-24 z-10 select-none font-display text-[18vw] font-bold leading-none"
            style={{ color: "var(--ink)" }}
          >
            {activeNode.index}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cross-Boundary 100% Match Sync Strike Ball */}
      <ViewportBallOverlay flight={viewportFlight} />

      {/* ========================================================
          DECLUTTERED TOP BAR (Brand | Tour + Coach | Sync + Menu)
          ======================================================== */}
      <header className="pointer-events-none fixed top-4 right-4 left-4 z-30 flex items-center justify-between gap-2">
        {/* Left: Clickable Brand returning to Homescreen */}
        <button
          type="button"
          onClick={handleResetRitual}
          title="Back to Home Screen"
          aria-label="Back to Jaskirat Home Screen"
          className="pointer-events-auto ui-bar flex items-center gap-2.5 rounded-full px-4 py-2.5 transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
        >
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: highTempo ? "var(--accent-2)" : "var(--accent)" }}
          />
          <span className="font-mono text-xs font-bold tracking-wider whitespace-nowrap" style={{ color: "var(--ink)" }}>
            {COLOSSEUM_META.title}
          </span>
        </button>

        {/* Center: Primary Two Controls (Desktop) */}
        <div className="pointer-events-auto ui-bar hidden items-center gap-2 rounded-full p-1.5 md:flex">
          <button
            type="button"
            onClick={handleToggleTour}
            className="accent-btn inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs font-bold tracking-wide cursor-pointer"
            title={tourActive ? "Stop Full Match Tour" : "Watch Full Match Tour (Serve → All 8 Zones → Ace!)"}
          >
            {tourActive ? (
              <Pause className="h-4 w-4" />
            ) : (
              <VolleyballIcon className="h-4 w-4" />
            )}
            <span>{tourActive ? "Stop Tour" : "Play Tour"}</span>
          </button>

          <button
            type="button"
            data-coach-toggle=""
            onClick={() => {
              setRefereeOpen(false);
              setCommandOpen(false);
              setMenuOpen(false);
              setGuideOpen(false);
              setCoachOpen((o) => !o);
            }}
            className="ui-btn inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-mono text-xs font-semibold tracking-wide cursor-pointer"
            style={
              coachOpen
                ? { borderColor: "var(--accent)", background: "var(--accent-soft)", color: "var(--accent-2)" }
                : undefined
            }
            title="Ask Coach AI anything about Jaskirat & the court"
          >
            <Headphones className="h-3.5 w-3.5" style={{ color: "var(--accent-2)" }} />
            <span>Ask Coach</span>
            <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
          </button>
        </div>

        {/* Right: Sync Badge + Secondary Controls Menu Dropdown */}
        <div
          data-menu-root=""
          className="pointer-events-auto relative flex items-center gap-2"
        >
          <div className="ui-bar flex items-center gap-2 rounded-full p-1.5">
            {/* Mobile compact primary buttons */}
            <button
              type="button"
              onClick={handleToggleTour}
              aria-label={tourActive ? "Stop Tour" : "Play Tour"}
              className="accent-btn inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-xs font-bold md:hidden cursor-pointer"
            >
              {tourActive ? <Pause className="h-3.5 w-3.5" /> : <VolleyballIcon className="h-3.5 w-3.5" />}
              <span>{tourActive ? "Stop" : "Tour"}</span>
            </button>

            {isAwakened && (
              <MatchSyncBadge
                percent={soulMana}
                manaVialRef={manaVialRef}
                impactKey={vialImpactKey}
              />
            )}

            {soulMana >= 100 && (
              <motion.button
                type="button"
                onClick={() => {
                  setHighlightDossier(false);
                  setDossierOpen(true);
                }}
                animate={highlightDossier ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                transition={highlightDossier ? { duration: 0.7, repeat: 3 } : undefined}
                className="accent-btn hidden items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-xs font-bold sm:inline-flex cursor-pointer"
              >
                <Award className="h-3.5 w-3.5" />
                <span>Dossier</span>
              </motion.button>
            )}

            {/* Quick Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={() => setThemeId((prev) => (prev === "dark" ? "light" : "dark"))}
              aria-label={themeId === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              title={themeId === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="ui-btn inline-flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
            >
              {themeId === "dark" ? (
                <Sun className="h-4 w-4" style={{ color: "var(--accent-2)" }} />
              ) : (
                <Moon className="h-4 w-4" style={{ color: "var(--accent)" }} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label="Open arena controls menu"
              className="ui-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-xs font-semibold cursor-pointer"
              title="Search, Referee, Theme & Reset"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" style={{ color: "var(--accent-2)" }} />
              <span className="hidden sm:inline">Menu</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${menuOpen ? "rotate-180" : ""}`} />
            </button>
          </div>

          {/* Compact Secondary Controls Dropdown */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.14 }}
                className="clipboard-surface absolute top-14 right-0 z-50 w-64 overflow-hidden rounded-2xl border p-2"
                style={{ borderColor: "var(--border-strong)" }}
              >
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      handleStopTour();
                      setCommandOpen(true);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-white/10 cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 font-mono text-xs font-semibold" style={{ color: "var(--ink)" }}>
                      <Search className="h-4 w-4" style={{ color: "var(--accent-2)" }} />
                      Search Plays
                    </span>
                    <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px]" style={{ color: "var(--muted)" }}>
                      ⌘K
                    </kbd>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setCoachOpen((o) => !o);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left font-mono text-xs font-semibold transition hover:bg-white/10 md:hidden cursor-pointer"
                    style={{ color: "var(--ink)" }}
                  >
                    <Headphones className="h-4 w-4" style={{ color: "var(--accent-2)" }} />
                    <span>Ask Coach AI</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      handleClickReferee();
                    }}
                    className="flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-white/10 cursor-pointer"
                  >
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} />
                    <div>
                      <div className="font-mono text-xs font-semibold" style={{ color: "var(--ink)" }}>
                        Referee · Match Stats
                      </div>
                      <div className="text-[11px]" style={{ color: "var(--muted)" }}>
                        Zones visited, clock &amp; random toss
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setDossierOpen(true);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left font-mono text-xs font-semibold transition hover:bg-white/10 cursor-pointer"
                    style={{ color: "var(--ink)" }}
                  >
                    <Award className="h-4 w-4" style={{ color: "var(--accent-2)" }} />
                    <span>Executive Dossier</span>
                  </button>

                  {isAwakened && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        handleResetRitual();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left font-mono text-xs font-semibold transition hover:bg-white/10 cursor-pointer"
                      style={{ color: "var(--muted)" }}
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Replay Opening Serve</span>
                    </button>
                  )}
                </div>

                <div className="my-2 h-px w-full" style={{ background: "var(--border)" }} />

                <div className="px-2 pb-1">
                  <div className="mb-1.5 font-mono text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                    Appearance
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["dark", "light"] as ArenaThemeId[]).map((mode) => {
                      const selected = themeId === mode;
                      const ModeIcon = mode === "dark" ? Moon : Sun;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setThemeId(mode)}
                          className="flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 font-mono text-xs font-semibold transition hover:opacity-90 cursor-pointer"
                          style={{
                            background: selected ? "var(--accent-soft)" : "var(--card-sub)",
                            color: selected ? "var(--ink)" : "var(--muted)",
                            border: `1px solid ${selected ? "var(--border-strong)" : "var(--border)"}`,
                          }}
                        >
                          <ModeIcon className="h-3.5 w-3.5" style={{ color: selected ? "var(--accent)" : undefined }} />
                          <span className="capitalize">{mode}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Subtle Dismissible Camera Control Hint (top-left below header) */}
      <AnimatePresence>
        {isAwakened && showCamHint && !tourActive && !guideOpen && !coachOpen && !deepDive && !menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="ui-bar fixed top-[74px] left-4 z-20 hidden items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-xs md:flex"
            style={{ color: "var(--muted)" }}
          >
            <MousePointerClick className="h-3.5 w-3.5" style={{ color: "var(--accent-2)" }} />
            <span>Drag to orbit · Scroll or use dock</span>
            <button
              type="button"
              onClick={() => setShowCamHint(false)}
              aria-label="Dismiss camera hint"
              className="ml-0.5 rounded-full p-0.5 hover:bg-white/15 cursor-pointer"
              style={{ color: "var(--ink)" }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Match Broadcast Director HUD Bar (visible during Play Tour) */}
      <AnimatePresence>
        {tourActive && isAwakened && TOUR_SCRIPT[tourStepIdx] && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            className={`flow-glass-strong fixed top-20 z-50 flex w-[calc(100vw-2rem)] max-w-xl flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 transition-all duration-300 ${
              deepDive
                ? "left-4 lg:max-w-md"
                : "left-1/2 -translate-x-1/2"
            }`}
            style={{ borderColor: "var(--border-strong)" }}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-widest">
                <span className="h-2 w-2 rounded-full bg-[#EF4444] animate-pulse" />
                <span style={{ color: "var(--accent)" }}>
                  LIVE {String(tourStepIdx + 1).padStart(2, "0")}/{String(TOUR_SCRIPT.length).padStart(2, "0")}
                </span>
                <span style={{ color: "var(--accent-2)" }}>
                  {TOUR_SCRIPT[tourStepIdx].label}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs" style={{ color: "var(--ink)" }}>
                {TOUR_SCRIPT[tourStepIdx].caption}
              </p>
              {/* Clickable Beat Pips */}
              <div className="mt-1.5 flex items-center gap-1">
                {TOUR_SCRIPT.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`Jump to ${b.label}`}
                    onClick={() => executeTourBeat(i)}
                    className="h-1.5 flex-1 rounded-full transition-all cursor-pointer"
                    style={{
                      background:
                        i === tourStepIdx
                          ? "var(--accent)"
                          : i < tourStepIdx
                            ? "var(--accent-2)"
                            : "rgba(255,255,255,0.16)",
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleTourPrev}
                aria-label="Previous tour beat"
                className="flex h-7 w-7 items-center justify-center rounded-full border transition hover:bg-white/10 cursor-pointer"
                style={{ borderColor: "var(--border)", color: "var(--ink)" }}
              >
                <SkipBack className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => setTourPaused((p) => !p)}
                aria-label={tourPaused ? "Resume tour" : "Pause tour"}
                className="accent-btn flex h-7 w-7 items-center justify-center rounded-full cursor-pointer"
              >
                {tourPaused ? (
                  <Play className="h-3 w-3 fill-current" />
                ) : (
                  <Pause className="h-3 w-3" />
                )}
              </button>
              <button
                type="button"
                onClick={handleTourNext}
                aria-label="Next tour beat"
                className="flex h-7 w-7 items-center justify-center rounded-full border transition hover:bg-white/10 cursor-pointer"
                style={{ borderColor: "var(--border)", color: "var(--ink)" }}
              >
                <SkipForward className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={handleStopTour}
                aria-label="Exit tour"
                className="ml-0.5 flex h-7 w-7 items-center justify-center rounded-full border transition hover:bg-white/10 cursor-pointer"
                style={{ borderColor: "var(--border)", color: "var(--muted)" }}
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Status Toast */}
      <AnimatePresence>
        {!tourActive && courtBanner && (
          <motion.div
            key={`banner-${courtBanner.text}`}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="flow-glass pointer-events-none fixed top-20 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1.5 font-mono text-[11px] font-bold tracking-widest"
            style={{
              color:
                courtBanner.tone === "oob"
                  ? "#EF4444"
                  : courtBanner.tone === "ace"
                    ? "#10B981"
                    : "var(--accent-2)",
              borderColor:
                courtBanner.tone === "oob"
                  ? "#EF4444"
                  : courtBanner.tone === "ace"
                    ? "#10B981"
                    : "var(--border-strong)",
            }}
          >
            {courtBanner.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================
          STAGE 1 — OPEN, BOXLESS HERO TYPOGRAPHY OVER 3D COURT
          ======================================================== */}
      <AnimatePresence>
        {!isAwakened && !isServing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-x-0 bottom-10 z-20 flex flex-col items-center px-6 text-center sm:bottom-14"
          >
            <div
              className="mb-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.2em]"
              style={{
                background: "var(--accent-soft)",
                border: "1px solid var(--border-strong)",
                color: "var(--accent-2)",
              }}
            >
              <span>Interactive 3D Volleyball Portfolio</span>
            </div>

            <h1
              className="font-display text-5xl font-bold tracking-tight drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)] sm:text-7xl"
              style={{ color: "var(--ink)" }}
            >
              {COLOSSEUM_META.fullName}
            </h1>

            <p
              className="mt-3 max-w-lg text-sm leading-relaxed sm:text-base"
              style={{ color: "var(--muted)" }}
            >
              {COLOSSEUM_META.subtitle}
            </p>

            {/* Click-Anywhere Serve Callout (no redundant Serve button!) */}
            <motion.div
              animate={{ opacity: [0.8, 1, 0.8], y: [0, -3, 0] }}
              transition={{ duration: 2.0, repeat: Infinity, ease: "easeInOut" }}
              className="mt-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.18em]"
              style={{
                background: "var(--bar-bg)",
                borderColor: "var(--border-strong)",
                color: "var(--accent-2)",
              }}
            >
              <VolleyballIcon className="h-4 w-4" style={{ color: "var(--accent)" }} />
              <span>Click Anywhere on Court to Serve</span>
            </motion.div>

            <div className="pointer-events-auto mt-5 flex flex-wrap items-center justify-center gap-3.5">
              <motion.button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleTour();
                }}
                animate={{
                  boxShadow: [
                    "0 0 0 0px var(--accent-soft)",
                    "0 0 0 10px rgba(0,0,0,0)",
                    "0 0 0 0px rgba(0,0,0,0)",
                  ],
                }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
                className="accent-btn inline-flex items-center gap-2.5 rounded-full px-8 py-4 font-mono text-sm font-bold uppercase tracking-wider cursor-pointer"
              >
                <VolleyballIcon className="h-5 w-5" />
                <span>Watch Full Match Tour</span>
              </motion.button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSkipRitual();
                }}
                className="ui-btn inline-flex items-center rounded-full px-5 py-4 font-mono text-xs font-bold uppercase tracking-wide cursor-pointer"
              >
                <span>Skip Intro</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================
          STAGE 2 — BESPOKE FLOWY CARDS FLOATING ACROSS LOWER ARENA
          (Upper 3D stadium stays completely open & clickable!)
          ======================================================== */}
      <AnimatePresence mode="wait">
        {isAwakened && (
          <motion.section
            key={activeFigure}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-none fixed inset-x-0 bottom-20 z-20 max-h-[66vh] overflow-y-auto px-4 pb-2 transition-[padding] duration-300 sm:px-6 lg:bottom-24 lg:max-h-[62vh] ${
              coachOpen ? "lg:pl-[410px]" : ""
            }`}
          >
            <div className="pointer-events-auto">
              {activeFigure === "PROJECTS" && (
                <ProjectsStage
                  onOpenDeepDive={handleOpenDeepDive}
                  onPassTo={handleSelectFigure}
                />
              )}
              {activeFigure === "OVERVIEW" && (
                <OverviewStage onPassTo={handleSelectFigure} />
              )}
              {activeFigure === "SKILLS" && (
                <SkillsStage onPassTo={handleSelectFigure} />
              )}
              {activeFigure === "EXPERIENCE" && (
                <ExperienceStage
                  onOpenDeepDive={handleOpenDeepDive}
                  onPassTo={handleSelectFigure}
                />
              )}
              {activeFigure === "LEADERSHIP" && (
                <LeadershipStage onPassTo={handleSelectFigure} />
              )}
              {activeFigure === "TROPHIES" && (
                <TrophiesStage onPassTo={handleSelectFigure} />
              )}
              {activeFigure === "ARSENAL" && (
                <ArsenalStage
                  onOpenDossier={() => setDossierOpen(true)}
                  onPassTo={handleSelectFigure}
                />
              )}
              {activeFigure === "CONTACT" && (
                <ContactStage
                  onServeAce={handleServeAce}
                  onOutOfBounds={handleOutOfBounds}
                  isPassing={isPassing}
                />
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* One-Time Startup Onboarding Guide Card (appears at the start once, auto-dismisses after 9s) */}
      <AnimatePresence>
        {guideOpen && !tourActive && !deepDive && !coachOpen && !refereeOpen && (
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            role="dialog"
            aria-label="Quick Court Guide"
            data-guide-root=""
            className="clipboard-surface fixed top-20 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-3xl border"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div
                    className="font-mono text-[10px] font-bold uppercase tracking-[0.22em]"
                    style={{ color: "var(--accent-2)" }}
                  >
                    How to Play · Shown Once
                  </div>
                  <h3
                    className="mt-0.5 font-display text-xl font-bold"
                    style={{ color: "var(--ink)" }}
                  >
                    Welcome to the 3D Court
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  aria-label="Dismiss guide"
                  className="ui-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div
                  className="rounded-2xl p-3.5"
                  style={{ background: "var(--card-sub)", border: "1px solid var(--border)" }}
                >
                  <VolleyballIcon className="h-5 w-5" style={{ color: "var(--accent)" }} />
                  <div className="mt-2 font-display text-sm font-bold" style={{ color: "var(--ink)" }}>
                    Serve &amp; Spike
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug" style={{ color: "var(--muted)" }}>
                    Tap anywhere to serve, then click players to rally or spike.
                  </p>
                </div>

                <div
                  className="rounded-2xl p-3.5"
                  style={{ background: "var(--card-sub)", border: "1px solid var(--border)" }}
                >
                  <MousePointerClick className="h-5 w-5" style={{ color: "var(--accent-2)" }} />
                  <div className="mt-2 font-display text-sm font-bold" style={{ color: "var(--ink)" }}>
                    Drag &amp; Zoom
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug" style={{ color: "var(--muted)" }}>
                    Orbit freely inside the stadium or use the dock &amp; ⌘K.
                  </p>
                </div>

                <div
                  className="rounded-2xl p-3.5"
                  style={{ background: "var(--card-sub)", border: "1px solid var(--border)" }}
                >
                  <Headphones className="h-5 w-5" style={{ color: "var(--accent)" }} />
                  <div className="mt-2 font-display text-sm font-bold" style={{ color: "var(--ink)" }}>
                    Ref &amp; Coach
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug" style={{ color: "var(--muted)" }}>
                    Click the high chair, benches, or Jaskirat to return home.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  className="accent-btn inline-flex items-center gap-2 rounded-full px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  <VolleyballIcon className="h-3.5 w-3.5" />
                  <span>Got It</span>
                </button>
              </div>
            </div>

            {/* Shrinking 9s Auto-Dismiss Timer Bar */}
            <div className="h-1 w-full" style={{ background: "var(--chip-bg)" }}>
              <motion.div
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 9, ease: "linear" }}
                className="h-full origin-left"
                style={{ background: "linear-gradient(90deg, var(--accent), var(--accent-2))" }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================
          FLOATING MAGNETIC BOTTOM DOCK (01..08 + Scroll Hint)
          ======================================================== */}
      <AnimatePresence>
        {isAwakened && (
          <motion.nav
            aria-label="Court Sections"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.3 }}
            className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-3"
          >
            <div className="pointer-events-auto ui-bar flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full p-2">
              <button
                type="button"
                aria-label="Previous Chapter"
                onClick={() => handleSelectFigure(prevFigure)}
                className="ui-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {FIGURE_ORDER.map((id) => {
                const node = UNDEAD_FIGURES[id];
                const active = activeFigure === id;
                const visited = visitedFigures.has(id);

                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectFigure(id)}
                    className={`relative flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-[11px] font-bold tracking-wider transition hover:scale-[1.03] cursor-pointer ${
                      active ? "" : "hover:bg-white/12"
                    }`}
                    style={{
                      color: active
                        ? "var(--accent-ink)"
                        : "var(--ink)",
                      opacity: active ? 1 : visited ? 0.94 : 0.78,
                      border: active
                        ? "1px solid transparent"
                        : visited
                          ? "1px solid rgba(255,255,255,0.2)"
                          : "1px solid rgba(255,255,255,0.1)",
                    }}
                  >
                    {active && (
                      <motion.span
                        layoutId="dock-active-capsule"
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-full"
                        style={{
                          background: "linear-gradient(135deg, var(--accent), var(--accent-2))",
                          boxShadow: "0 4px 18px -4px var(--accent-soft)",
                        }}
                      />
                    )}
                    <span className="relative z-10 opacity-75">{node.index}</span>
                    <span className="relative z-10 hidden sm:inline">{node.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                aria-label="Next Chapter"
                onClick={() => handleSelectFigure(nextFigure)}
                className="ui-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      <DeepDiveSheet
        target={deepDive}
        onClose={() => {
          if (tourActive) handleStopTour();
          setDeepDive(null);
        }}
        onSelectTarget={handleOpenDeepDive}
        onInspectStep={handleInspectStep}
        onAskCoach={handleAskCoachFromPrompt}
      />

      <CoachChatbot
        open={coachOpen}
        initialPrompt={coachInitialPrompt}
        onClose={() => setCoachOpen(false)}
        onExecuteAction={handleCoachAction}
      />

      <RefereeCallCard
        open={refereeOpen}
        visitedCount={visitedFigures.size}
        totalSections={FIGURE_ORDER.length}
        rallyCount={rallyCount}
        matchSync={soulMana}
        matchStartMs={matchStartMs}
        whistleMuted={whistleMuted}
        lastCall={lastRefCall}
        onClose={() => setRefereeOpen(false)}
        onToggleMute={() => setWhistleMuted((m) => !m)}
        onCallUnexplored={handleCallUnexplored}
        onOpenDossier={() => {
          setRefereeOpen(false);
          setDossierOpen(true);
        }}
        onAskCoach={() => {
          setRefereeOpen(false);
          setCoachOpen(true);
        }}
        onStartTour={() => {
          setRefereeOpen(false);
          if (!tourActive) handleToggleTour();
        }}
        onReplayMatch={handleResetRitual}
      />

      <CommandPlaybook
        open={commandOpen}
        tourActive={tourActive}
        onClose={() => setCommandOpen(false)}
        onJumpSection={handleSelectFigure}
        onOpenDeepDive={handleCommandOpenDeepDive}
        onDownloadResume={handleDownloadResume}
        onOpenDossier={() => setDossierOpen(true)}
        onToggleTour={handleToggleTour}
        onOpenCoach={() => {
          handleStopTour();
          setRefereeOpen(false);
          setCoachOpen(true);
        }}
        onOpenReferee={() => {
          handleStopTour();
          setCoachOpen(false);
          triggerRefSignal("whistle", "OFFICIAL REVIEW · OPEN");
          setRefereeOpen(true);
        }}
        onSwitchTheme={setThemeId}
      />

      <SovereignDossierModal
        open={dossierOpen}
        onClose={() => setDossierOpen(false)}
      />
    </div>
  );
}
