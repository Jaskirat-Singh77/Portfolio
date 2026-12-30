export type ArenaThemeId = "dark" | "light";

export interface ArenaTheme {
  id: ArenaThemeId;
  label: string;
  swatch: string;
  cssVars: {
    "--bg": string;
    "--surface": string;
    "--surface-strong": string;
    "--border": string;
    "--border-strong": string;
    "--ink": string;
    "--muted": string;
    "--accent": string;
    "--accent-2": string;
    "--accent-cta-end": string;
    "--accent-text": string;
    "--accent-2-text": string;
    "--accent-soft": string;
    "--accent-2-soft": string;
    "--accent-ink": string;
    "--status-ok": string;
    "--status-ok-bg": string;
    "--status-err": string;
    "--status-err-bg": string;
    "--focus-ring": string;
    "--bar-bg": string;
    "--bar-border": string;
    "--btn-bg": string;
    "--btn-border": string;
    "--btn-hover": string;
    "--card-sub": string;
    "--chip-bg": string;
    "--input-bg": string;
    "--overlay-backdrop": string;
    "--drawer-top": string;
    "--drawer-bot": string;
  };
  scene: {
    bg: string;
    floorOuter: string;
    floorApron: string;
    courtHome: string;
    courtAway: string;
    zoneHome: string;
    zoneAway: string;
    lineColor: string;
    stand0: string;
    stand1: string;
    stand2: string;
    ribColor: string;
    beamColor: string;
    ledMain: string;
    ledAccent: string;
    homeToken: string;
    awayToken: string;
    ballStripe1: string;
    ballStripe2: string;
    rimLeft: string;
    rimRight: string;
    spotColor: string;
    crowdNeutral: string[];
    crowdBlendTarget: string;
    crowdHead: string;
    pedestalBg: string;
    pedestalActiveBg: string;
    badgeBg: string;
    badgeInk: string;
    badgeActiveText: string;
  };
}

// 60-30-10 color theory with WCAG AA+ verified text contrast tokens:
// - Dark: vivid midnight-sapphire court, electric azure (#1C8EFF) vs tangerine-vermilion (#FF5B26)
// - Light: soft overcast slate-stone arena, cerulean court (#165787), cobalt (#0056C4) vs terracotta (#D93D16),
//          paired with deep rust (--accent-text #9A3412) and deep cobalt (--accent-2-text #0047A8) text.
export const ARENA_THEMES: Record<ArenaThemeId, ArenaTheme> = {
  dark: {
    id: "dark",
    label: "Dark Mode",
    swatch: "#0B1630",
    cssVars: {
      "--bg": "#080E1C",
      "--surface": "rgba(11, 20, 38, 0.94)",
      "--surface-strong": "rgba(12, 21, 40, 0.98)",
      "--border": "rgba(56, 168, 255, 0.34)",
      "--border-strong": "rgba(255, 110, 26, 0.86)",
      "--ink": "#F8FAFC",
      "--muted": "#B8CAE4",
      "--accent": "#FF6E1A",
      "--accent-2": "#FFC414",
      "--accent-cta-end": "#FFC414",
      "--accent-text": "#FF8F47",
      "--accent-2-text": "#FFD24D",
      "--accent-soft": "rgba(255, 110, 26, 0.24)",
      "--accent-2-soft": "rgba(28, 142, 255, 0.22)",
      "--accent-ink": "#120802",
      "--status-ok": "#34D399",
      "--status-ok-bg": "rgba(16, 185, 129, 0.2)",
      "--status-err": "#F87171",
      "--status-err-bg": "rgba(239, 68, 68, 0.2)",
      "--focus-ring": "#FFD24D",
      "--bar-bg": "rgba(7, 13, 28, 0.92)",
      "--bar-border": "rgba(255, 255, 255, 0.22)",
      "--btn-bg": "rgba(255, 255, 255, 0.11)",
      "--btn-border": "rgba(255, 255, 255, 0.28)",
      "--btn-hover": "rgba(255, 255, 255, 0.19)",
      "--card-sub": "rgba(255, 255, 255, 0.055)",
      "--chip-bg": "rgba(255, 255, 255, 0.1)",
      "--input-bg": "rgba(0, 0, 0, 0.38)",
      "--overlay-backdrop": "rgba(4, 7, 16, 0.62)",
      "--drawer-top": "#121D35",
      "--drawer-bot": "#09101F",
    },
    scene: {
      bg: "#080E1C",
      floorOuter: "#0A1428",
      floorApron: "#122346",
      courtHome: "#163675",
      courtAway: "#163675",
      zoneHome: "#1F4A9E",
      zoneAway: "#1F4A9E",
      lineColor: "#FFFFFF",
      stand0: "#101E3A",
      stand1: "#0C162D",
      stand2: "#081021",
      ribColor: "#1A2844",
      beamColor: "#142038",
      ledMain: "#FFC414",
      ledAccent: "#3EA6FF",
      homeToken: "#1C8EFF",
      awayToken: "#FF5B26",
      ballStripe1: "#1C8EFF",
      ballStripe2: "#FFC414",
      rimLeft: "#3EA6FF",
      rimRight: "#FF6E26",
      spotColor: "#FFF9F0",
      crowdNeutral: ["#202D47", "#263554", "#2C3D61", "#1E2A42", "#2F4166", "#23314D"],
      crowdBlendTarget: "#1E2A42",
      crowdHead: "#64748B",
      pedestalBg: "#121A2B",
      pedestalActiveBg: "#20304F",
      badgeBg: "rgba(8, 13, 26, 0.94)",
      badgeInk: "#F8FAFC",
      badgeActiveText: "#FFD24D",
    },
  },
  light: {
    id: "light",
    label: "Light Mode",
    swatch: "#DCE4EE",
    cssVars: {
      "--bg": "#D5DEE9",
      "--surface": "rgba(235, 240, 247, 0.96)",
      "--surface-strong": "rgba(241, 245, 250, 0.99)",
      "--border": "rgba(20, 62, 108, 0.28)",
      "--border-strong": "rgba(180, 62, 14, 0.72)",
      "--ink": "#0F172A",
      "--muted": "#28384E",
      "--accent": "#B93A0C",
      "--accent-2": "#D97706",
      "--accent-cta-end": "#C94A0E",
      "--accent-text": "#9A300A",
      "--accent-2-text": "#0047A8",
      "--accent-soft": "rgba(185, 58, 12, 0.14)",
      "--accent-2-soft": "rgba(0, 71, 168, 0.13)",
      "--accent-ink": "#FFFFFF",
      "--status-ok": "#065F46",
      "--status-ok-bg": "rgba(6, 95, 70, 0.13)",
      "--status-err": "#991B1B",
      "--status-err-bg": "rgba(153, 27, 27, 0.12)",
      "--focus-ring": "#0047A8",
      "--bar-bg": "rgba(234, 240, 247, 0.95)",
      "--bar-border": "rgba(15, 23, 42, 0.2)",
      "--btn-bg": "rgba(15, 23, 42, 0.08)",
      "--btn-border": "rgba(15, 23, 42, 0.26)",
      "--btn-hover": "rgba(15, 23, 42, 0.15)",
      "--card-sub": "rgba(15, 23, 42, 0.065)",
      "--chip-bg": "rgba(15, 23, 42, 0.095)",
      "--input-bg": "rgba(247, 249, 252, 0.95)",
      "--overlay-backdrop": "rgba(15, 23, 42, 0.44)",
      "--drawer-top": "#E6ECF4",
      "--drawer-bot": "#D7E0EC",
    },
    scene: {
      bg: "#8FA1B8",
      floorOuter: "#8C9CB2",
      floorApron: "#788AA3",
      courtHome: "#165787",
      courtAway: "#165787",
      zoneHome: "#1E69A0",
      zoneAway: "#1E69A0",
      lineColor: "#EAEFF5",
      stand0: "#8596AE",
      stand1: "#7587A0",
      stand2: "#667891",
      ribColor: "#53657E",
      beamColor: "#5D708A",
      ledMain: "#D98A00",
      ledAccent: "#0A5FC2",
      homeToken: "#0056C4",
      awayToken: "#D93D16",
      ballStripe1: "#0056C4",
      ballStripe2: "#E09600",
      rimLeft: "#5B96DC",
      rimRight: "#DC824A",
      spotColor: "#D6E0EC",
      crowdNeutral: ["#4F617A", "#586B85", "#627691", "#475870", "#6B809B", "#536680"],
      crowdBlendTarget: "#667891",
      crowdHead: "#C4A488",
      pedestalBg: "#8B9CB3",
      pedestalActiveBg: "#C5D0DF",
      badgeBg: "rgba(235, 240, 247, 0.96)",
      badgeInk: "#0F172A",
      badgeActiveText: "#9A300A",
    },
  },
};
