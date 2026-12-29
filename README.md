# Jaskirat Singh — Interactive 3D Volleyball Portfolio

An interactive 3D software engineering portfolio built with Next.js (App Router), React 19, Three.js / React Three Fiber, Framer Motion, and Tailwind CSS.

Navigate across an enclosed 360° indoor volleyball arena where each player represents a section of the portfolio. Serve to start the match, rally or spike across the net, inspect project playbooks, orbit freely inside the stadium, toggle Dark/Light mode, or chat with the sideline Coach AI.

## Features

- **Live 3D Indoor Stadium** — Procedurally rendered court, net physics, double-sided hanging jumbotron, corner LED stat boards, seated referee on high chair, team benches with coaches, and an instanced 360° reactive audience that tracks the ball and reacts to serves, spikes, aces, and faults.
- **Playable Ball-Passing Navigation** — Opening serve launches over the net to `01 // OVERVIEW` (Team Captain) and lets you pass or spike across all 8 court zones (`OVERVIEW`, `PROJECTS`, `SKILLS`, `EXPERIENCE`, `LEADERSHIP`, `TROPHIES`, `ARSENAL`, `CONTACT`).
- **Tactical Project Playbooks** — Slide-over dossier (`Scout`, `Rally`, `Box Score`, `Film Room`) for **ResearchGuard**, **Harmoni Hand**, **Enterprise ERP Backend**, and experience roles.
- **Full-Match Tour** — Automated broadcast tour covering every zone, spotlight playbooks, and a Service Ace finale.
- **Sideline Coach AI & Referee Telemetry** — Click either team coach bench for Q&A with jump-to-play actions, or click the referee high chair for match progress, clock, whistle audio toggle, and random unexplored zone toss.
- **Dark & Light Modes** — Balanced color-theory Dark and Light arena themes with a one-click header toggle.
- **Keyboard & Quick Controls** — `⌘K` / `Ctrl+K` command palette, `←` / `→` arrows, `1`–`8` zone shortcuts, drag-to-orbit, scroll-to-zoom, and click-outside dismissal for every popup.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **3D Engine:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Animation & UI:** Framer Motion, Tailwind CSS v4, Lucide React
- **Fonts:** Space Grotesk, Inter, JetBrains Mono (via `next/font/google`)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev    # Start development server
npm run lint   # Run ESLint
npm run build  # Build production bundle
npm run start  # Start production server
```
