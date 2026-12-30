"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Briefcase,
  Code2,
  Compass,
  Download,
  Headphones,
  Palette,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import {
  DeepDiveTarget,
  EXPERIENCE_TIMELINE,
  FIGURE_ORDER,
  FigureId,
  GRAVE_PROJECTS,
  LEADERSHIP_RECORD,
  SKILL_CATEGORIES,
  TROPHY_VAULT,
  UNDEAD_FIGURES,
} from "@/data/colosseumData";
import { ArenaThemeId } from "@/data/themes";
import { useDialogFocus } from "@/lib/useDialogFocus";

interface PlayItem {
  id: string;
  group: "PLAY" | "PROJECT" | "EXPERIENCE" | "SKILL" | "HONOR" | "ACTION";
  title: string;
  subtitle: string;
  keywords: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
}

export interface CommandPlaybookProps {
  open: boolean;
  tourActive: boolean;
  onClose: () => void;
  onJumpSection: (id: FigureId) => void;
  onOpenDeepDive: (section: FigureId, target: DeepDiveTarget) => void;
  onDownloadResume: () => void;
  onOpenDossier: () => void;
  onToggleTour: () => void;
  onOpenCoach: () => void;
  onOpenReferee: () => void;
  onSwitchTheme: (id: ArenaThemeId) => void;
}

function CommandPlaybookInner({
  tourActive,
  onClose,
  onJumpSection,
  onOpenDeepDive,
  onDownloadResume,
  onOpenDossier,
  onToggleTour,
  onOpenCoach,
  onOpenReferee,
  onSwitchTheme,
}: Omit<CommandPlaybookProps, "open">) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useDialogFocus({
    open: true,
    containerRef: dialogRef,
    initialFocusRef: inputRef,
    onClose,
    trapFocus: true,
  });

  const allItems = useMemo<PlayItem[]>(() => {
    const items: PlayItem[] = [];

    // 1. Sections
    FIGURE_ORDER.forEach((id) => {
      const node = UNDEAD_FIGURES[id];
      items.push({
        id: `sec-${id}`,
        group: "PLAY",
        title: `${node.index} // ${node.label}`,
        subtitle: node.title,
        keywords: `${node.label} ${node.code} ${node.title} ${node.archetype} ${node.jersey}`.toLowerCase(),
        badge: "PLAY",
        icon: Compass,
        run: () => onJumpSection(id),
      });
    });

    // 2. Projects
    GRAVE_PROJECTS.forEach((p) => {
      items.push({
        id: `proj-${p.id}`,
        group: "PROJECT",
        title: p.shortTitle,
        subtitle: `${p.metricHighlight} · ${p.subtitle}`,
        keywords: `${p.title} ${p.subtitle} ${p.overview} ${p.metricHighlight} ${p.stack.join(" ")}`.toLowerCase(),
        badge: "PROJECT",
        icon: Sparkles,
        run: () => onOpenDeepDive("PROJECTS", { kind: "project", id: p.id }),
      });
    });

    // 3. Experience
    EXPERIENCE_TIMELINE.forEach((e) => {
      items.push({
        id: `exp-${e.id}`,
        group: "EXPERIENCE",
        title: `${e.role} @ ${e.org}`,
        subtitle: `${e.period} · ${e.metric}`,
        keywords: `${e.role} ${e.org} ${e.summary} ${e.bullets.join(" ")} ${e.stack.join(" ")}`.toLowerCase(),
        badge: "EXPERIENCE",
        icon: Briefcase,
        run: () => onOpenDeepDive("EXPERIENCE", { kind: "experience", id: e.id }),
      });
    });

    // 4. Skills
    SKILL_CATEGORIES.forEach((cat) => {
      items.push({
        id: `skill-${cat.id}`,
        group: "SKILL",
        title: cat.title,
        subtitle: cat.items.join(" · "),
        keywords: `${cat.title} ${cat.items.join(" ")}`.toLowerCase(),
        badge: "SKILL",
        icon: Code2,
        run: () => onJumpSection("SKILLS"),
      });
    });

    // 5. Honors & Leadership
    TROPHY_VAULT.forEach((t) => {
      items.push({
        id: `trophy-${t.id}`,
        group: "HONOR",
        title: `${t.metric} ${t.title}`,
        subtitle: t.detail,
        keywords: `${t.metric} ${t.title} ${t.detail} trophy award`.toLowerCase(),
        badge: "HONOR",
        icon: Trophy,
        run: () => onJumpSection("TROPHIES"),
      });
    });

    items.push({
      id: "lead-unstop",
      group: "HONOR",
      title: LEADERSHIP_RECORD.role,
      subtitle: LEADERSHIP_RECORD.headline,
      keywords: `${LEADERSHIP_RECORD.role} ${LEADERSHIP_RECORD.summary} leadership team unstop`.toLowerCase(),
      badge: "HONOR",
      icon: Award,
      run: () => onJumpSection("LEADERSHIP"),
    });

    // 6. Quick Actions
    items.push(
      {
        id: "act-tour",
        group: "ACTION",
        title: tourActive ? "Stop Full Match Tour" : "Play Full Match Tour",
        subtitle: "Plays the full serve, all 8 zones, spotlight clipboards & Service Ace finale",
        keywords: "tour auto play highlight reel demo showcase full match",
        badge: "ACTION",
        icon: Play,
        run: onToggleTour,
      },
      {
        id: "act-coach",
        group: "ACTION",
        title: "Ask Coach AI (Timeout Chat)",
        subtitle: "Interactive sideline coach explaining projects, skills & controls",
        keywords: "coach chat chatbot ai help explain timeout question",
        badge: "ACTION",
        icon: Headphones,
        run: onOpenCoach,
      },
      {
        id: "act-ref",
        group: "ACTION",
        title: "Call the Referee (Official Telemetry)",
        subtitle: "Zones scouted, whistle audio toggle, unexplored zone toss & 30s pitch",
        keywords: "ref referee official whistle chair call stats telemetry",
        badge: "ACTION",
        icon: ShieldCheck,
        run: onOpenReferee,
      },
      {
        id: "act-resume",
        group: "ACTION",
        title: "Download Resume (PDF)",
        subtitle: "Save Jaskirat_Singh_Resume.pdf",
        keywords: "resume cv pdf download hire",
        badge: "ACTION",
        icon: Download,
        run: onDownloadResume,
      },
      {
        id: "act-dossier",
        group: "ACTION",
        title: "Open Executive Dossier",
        subtitle: "Quick summary modal with key metrics & PDF",
        keywords: "dossier summary executive overview",
        badge: "ACTION",
        icon: Award,
        run: onOpenDossier,
      },
      {
        id: "act-theme-dark",
        group: "ACTION",
        title: "Appearance: Dark Mode",
        subtitle: "Rich saturated night stadium with sapphire court & amber highlights",
        keywords: "theme mode dark night appearance color",
        badge: "MODE",
        icon: Palette,
        run: () => onSwitchTheme("dark"),
      },
      {
        id: "act-theme-light",
        group: "ACTION",
        title: "Appearance: Light Mode",
        subtitle: "Daylight championship arena with cerulean court & vermilion accents",
        keywords: "theme mode light day bright appearance color",
        badge: "MODE",
        icon: Palette,
        run: () => onSwitchTheme("light"),
      }
    );

    return items;
  }, [
    tourActive,
    onJumpSection,
    onOpenDeepDive,
    onDownloadResume,
    onOpenDossier,
    onToggleTour,
    onOpenCoach,
    onOpenReferee,
    onSwitchTheme,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.includes(q)
    );
  }, [query, allItems]);

  const clampedIndex =
    filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  const execute = (item: PlayItem) => {
    onClose();
    item.run();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length > 0) setActiveIndex((i) => (i + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length > 0)
        setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter" && filtered[clampedIndex]) {
      e.preventDefault();
      execute(filtered[clampedIndex]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[11vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Call a Play Command Palette"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.14 }}
        onClick={onClose}
        className="absolute inset-0"
        style={{ background: "var(--overlay-backdrop)" }}
      />

      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        initial={{ opacity: 0, y: -14, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 380, damping: 32 }}
        className="clipboard-surface relative z-10 w-full max-w-xl overflow-hidden rounded-3xl will-change-transform"
        style={{ borderColor: "var(--border-strong)" }}
      >
        {/* Search Header */}
        <div
          className="flex items-center gap-3 border-b px-5 py-4"
          style={{ borderColor: "var(--border)" }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: "var(--accent-2-text)" }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Call a play — search projects, skills (BM25, IMU, Postgres), tour..."
            className="w-full bg-transparent text-sm outline-none"
            style={{ color: "var(--ink)" }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition hover:opacity-75 cursor-pointer"
            style={{ border: "1px solid var(--border)", color: "var(--muted)" }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Result List */}
        <div className="max-h-[54vh] overflow-y-auto p-2.5">
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center font-mono text-xs" style={{ color: "var(--muted)" }}>
              No matching plays found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul className="space-y-1">
              {filtered.map((item, idx) => {
                const selected = idx === clampedIndex;
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => execute(item)}
                      className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left transition cursor-pointer"
                      style={{
                        background: selected ? "var(--accent-soft)" : "transparent",
                        border: `1px solid ${selected ? "var(--border-strong)" : "transparent"}`,
                      }}
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          background: selected ? "var(--card-sub)" : "var(--chip-bg)",
                          color: selected ? "var(--accent-text)" : "var(--accent-2-text)",
                        }}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className="truncate font-display text-sm font-bold"
                          style={{ color: "var(--ink)" }}
                        >
                          {item.title}
                        </div>
                        <div
                          className="truncate font-mono text-[11px]"
                          style={{ color: "var(--muted)" }}
                        >
                          {item.subtitle}
                        </div>
                      </div>
                      <span
                        className="shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] font-bold tracking-widest"
                        style={{
                          background: "var(--chip-bg)",
                          color: selected ? "var(--accent-text)" : "var(--muted)",
                          border: "1px solid var(--border)",
                        }}
                      >
                        {item.badge}
                      </span>
                      {selected && (
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent-text)" }} />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Hints */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-2.5 font-mono text-[10px]"
          style={{ borderColor: "var(--border)", color: "var(--muted)", background: "var(--card-sub)" }}
        >
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Call Play</span>
            <span>Esc Close</span>
          </div>
          <span>{filtered.length} plays</span>
        </div>
      </motion.div>
    </div>
  );
}

export function CommandPlaybook(props: CommandPlaybookProps) {
  return (
    <AnimatePresence>
      {props.open && (
        <CommandPlaybookInner
          tourActive={props.tourActive}
          onClose={props.onClose}
          onJumpSection={props.onJumpSection}
          onOpenDeepDive={props.onOpenDeepDive}
          onDownloadResume={props.onDownloadResume}
          onOpenDossier={props.onOpenDossier}
          onToggleTour={props.onToggleTour}
          onOpenCoach={props.onOpenCoach}
          onOpenReferee={props.onOpenReferee}
          onSwitchTheme={props.onSwitchTheme}
        />
      )}
    </AnimatePresence>
  );
}
