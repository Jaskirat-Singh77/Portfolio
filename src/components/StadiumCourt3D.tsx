"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  COURT_3D_POINTS,
  FIGURE_ORDER,
  FigureId,
  UNDEAD_FIGURES,
  UndeadFigureNode,
} from "@/data/colosseumData";
import { ARENA_THEMES, ArenaTheme } from "@/data/themes";

export interface BallFlight3D {
  id: number;
  from: [number, number, number];
  to: [number, number, number];
  duration: number;
  arcHeight: number;
  kind: "serve" | "pass" | "spike" | "ace" | "oob";
}

export interface CrowdExcitement {
  id: number;
  kind: "pass" | "spike" | "ace" | "oob" | "serve";
  x: number;
  z: number;
}

export type Project3DToScreenFn = (
  pos: [number, number, number]
) => { x: number; y: number } | null;

export interface RefereeSignalState {
  id: number;
  kind: "idle" | "whistle" | "ace" | "oob";
}

export interface ScoreboardData {
  visitedCount: number;
  totalSections: number;
  rallyCount: number;
  matchSync: number;
  statusText: string;
}

export interface StadiumCourt3DProps {
  themeId: ArenaTheme["id"];
  isAwakened: boolean;
  figuresRaised: boolean;
  activeFigure: FigureId;
  cameraResetKey?: number;
  brightShowcase?: boolean;
  ballFlight: BallFlight3D | null;
  restingBallPos: [number, number, number];
  hideBall?: boolean;
  shockwave: {
    id: number;
    pos: [number, number, number];
    kind: "normal" | "spike" | "ace" | "oob";
  } | null;
  crowdExcitement?: CrowdExcitement | null;
  refSignal?: RefereeSignalState;
  scoreboard: ScoreboardData;
  onClickReferee?: () => void;
  onClickCoach?: () => void;
  onUserOrbitStart?: () => void;
  onSelectFigure: (id: FigureId) => void;
  onBallFlightComplete: (flightId: number) => void;
  projectorRef: React.MutableRefObject<Project3DToScreenFn | null>;
}

// ---------- Deterministic PRNG for procedural textures & crowd ----------

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Procedural Canvas Textures ----------

function createCourtTexture(theme: ArenaTheme): THREE.CanvasTexture {
  const s = theme.scene;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const rand = mulberry32(1337);
    ctx.fillStyle = s.courtHome;
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = s.courtAway;
    ctx.fillRect(512, 0, 512, 512);

    // Subtle Taraflex / hardwood plank variation
    for (let y = 0; y < 512; y += 24) {
      const shade = rand() > 0.5 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.06)";
      ctx.fillStyle = shade;
      ctx.fillRect(0, y, 1024, 24);
      ctx.strokeStyle = "rgba(255,255,255,0.03)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();

      // Subtle staggered board seams
      const offset = Math.floor(rand() * 200);
      for (let x = offset; x < 1024; x += 220) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 24);
        ctx.stroke();
      }
    }

    const threeM = Math.round((3 / 18) * 1024);
    ctx.fillStyle = s.zoneHome;
    ctx.fillRect(512 - threeM, 0, threeM, 512);
    ctx.fillStyle = s.zoneAway;
    ctx.fillRect(512, 0, threeM, 512);

    // Unified single-color court floor (no split two-tone glow wash)
    const centerPool = ctx.createRadialGradient(512, 256, 30, 512, 256, 400);
    centerPool.addColorStop(0, "rgba(255,255,255,0.08)");
    centerPool.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = centerPool;
    ctx.fillRect(0, 0, 1024, 512);

    // Crisp regulation court markings using theme lineColor
    ctx.strokeStyle = s.lineColor;
    ctx.lineWidth = 9;
    ctx.strokeRect(5, 5, 1014, 502);

    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(512, 0);
    ctx.lineTo(512, 512);
    ctx.stroke();

    // Attack lines (3m) + faint accent halo
    ctx.strokeStyle = `${s.ledAccent}55`;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(512 - threeM, 0);
    ctx.lineTo(512 - threeM, 512);
    ctx.moveTo(512 + threeM, 0);
    ctx.lineTo(512 + threeM, 512);
    ctx.stroke();

    ctx.strokeStyle = s.lineColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(512 - threeM, 0);
    ctx.lineTo(512 - threeM, 512);
    ctx.moveTo(512 + threeM, 0);
    ctx.lineTo(512 + threeM, 512);
    ctx.stroke();

    // Dashed attack line extensions
    ctx.setLineDash([12, 12]);
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(512 - threeM, 0);
    ctx.lineTo(512 - threeM, 18);
    ctx.moveTo(512 + threeM, 0);
    ctx.lineTo(512 + threeM, 18);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // Subtle zone watermarks
    ctx.fillStyle = "rgba(255,255,255,0.085)";
    ctx.font = "700 44px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("HOME", 180, 272);
    ctx.fillText("AWAY", 844, 272);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createCourtRoughnessTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const rand = mulberry32(4242);
    // Base semi-gloss gym finish
    ctx.fillStyle = "#8a8a8a";
    ctx.fillRect(0, 0, 512, 256);

    for (let y = 0; y < 256; y += 12) {
      const v = Math.floor(110 + rand() * 55);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 512, 12);
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.fillRect(0, y, 512, 1);
    }

    // Center court waxed sheen (darker = glossier reflection)
    const sheen = ctx.createRadialGradient(256, 128, 12, 256, 128, 190);
    sheen.addColorStop(0, "rgba(40,40,40,0.45)");
    sheen.addColorStop(1, "rgba(180,180,180,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 512, 256);

    // Subtle painted lines matte contrast
    ctx.strokeStyle = "#b5b5b5";
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 506, 250);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

function createNetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 512, 128);
    ctx.fillStyle = "rgba(10, 12, 20, 0.24)";
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = "rgba(241, 245, 249, 0.48)";
    ctx.lineWidth = 1.8;
    for (let x = 0; x <= 512; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 128);
      ctx.stroke();
    }
    for (let y = 0; y <= 128; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, 512, 13);
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, 120, 512, 8);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVolleyballTexture(theme: ArenaTheme): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = theme.scene.ballStripe1;
    ctx.fillRect(0, 32, 512, 46);
    ctx.fillStyle = theme.scene.ballStripe2;
    ctx.fillRect(0, 178, 512, 46);

    ctx.strokeStyle = "#0B0C10";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.lineTo(512, 32);
    ctx.moveTo(0, 78);
    ctx.lineTo(512, 78);
    ctx.moveTo(0, 178);
    ctx.lineTo(512, 178);
    ctx.moveTo(0, 224);
    ctx.lineTo(512, 224);
    ctx.stroke();

    for (let x = 0; x < 512; x += 170) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 40, 85, x - 40, 170, x, 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLedBoardTexture(
  value: string,
  sub: string,
  theme: ArenaTheme
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#08090D";
    ctx.fillRect(0, 0, 512, 128);

    // Subtle LED scanline grid
    ctx.fillStyle = "rgba(255,255,255,0.03)";
    for (let y = 0; y < 128; y += 6) {
      ctx.fillRect(0, y, 512, 2);
    }

    ctx.strokeStyle = theme.scene.ledMain;
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 120);

    ctx.fillStyle = theme.scene.ledAccent;
    ctx.fillRect(4, 4, 12, 120);
    ctx.fillRect(496, 4, 12, 120);

    ctx.fillStyle = "#F8FAFC";
    ctx.font = "800 54px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(value, 256, 54);

    ctx.fillStyle = theme.scene.ledMain;
    ctx.font = "700 20px monospace";
    ctx.fillText(sub, 256, 98);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createJerseyDiscTexture(
  jersey: string,
  color: string,
  accent: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0E121B";
    ctx.beginPath();
    ctx.arc(64, 64, 64, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = color;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(64, 64, 56, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(64, 64, 47, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#F8FAFC";
    ctx.font = "800 44px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(jersey, 64, 68);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------- Corner LED Stat Boards ----------

const LED_STATS = [
  { id: "dsa", value: "600+ DSA", sub: "LEETCODE // CODOLIO", pos: [-10.4, 0.56, -5.85] as [number, number, number], rotY: 0.42 },
  { id: "mlh", value: "2× MLH", sub: "HACKATHON CHAMPION", pos: [-4.1, 0.56, -7.05] as [number, number, number], rotY: 0.08 },
  { id: "iot", value: "<100ms IOT", sub: "GESTURE TELEMETRY", pos: [4.1, 0.56, -7.05] as [number, number, number], rotY: -0.08 },
  { id: "erp", value: "-40% DELAY", sub: "PRODUCTION ERP", pos: [10.4, 0.56, -5.85] as [number, number, number], rotY: -0.42 },
];

function LedStatBoard({
  value,
  sub,
  pos,
  rotY,
  theme,
}: {
  value: string;
  sub: string;
  pos: [number, number, number];
  rotY: number;
  theme: ArenaTheme;
}) {
  const tex = useMemo(
    () => createLedBoardTexture(value, sub, theme),
    [value, sub, theme]
  );

  useEffect(() => {
    return () => {
      tex.dispose();
    };
  }, [tex]);

  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0, -0.09]}>
        <boxGeometry args={[3.5, 0.96, 0.16]} />
        <meshStandardMaterial color="#0F141D" metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0, 0.005]}>
        <planeGeometry args={[3.34, 0.84]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      {/* Tiny angled base feet */}
      <mesh position={[-1.2, -0.5, -0.08]}>
        <boxGeometry args={[0.18, 0.12, 0.34]} />
        <meshStandardMaterial color="#1E293B" roughness={0.5} />
      </mesh>
      <mesh position={[1.2, -0.5, -0.08]}>
        <boxGeometry args={[0.18, 0.12, 0.34]} />
        <meshStandardMaterial color="#1E293B" roughness={0.5} />
      </mesh>
    </group>
  );
}

// ---------- Distant Crowd Light Specks ----------

function CrowdLights({ theme }: { theme: ArenaTheme }) {
  const pointsRef = useRef<THREE.Points>(null);

  const geo = useMemo(() => {
    const count = 140;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const rand = mulberry32(9001);

    const cMain = new THREE.Color(theme.scene.ledMain);
    const cAccent = new THREE.Color(theme.scene.ledAccent);
    const cWhite = new THREE.Color("#E2E8F0");
    const scratch = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const sidePick = Math.floor(rand() * 4);
      const tier = Math.floor(rand() * 4);
      let x = 0;
      let z = 0;
      const y = 1.2 + tier * 0.88 + rand() * 0.45;

      if (sidePick === 0) {
        x = (rand() - 0.5) * 34;
        z = -10.4 - tier * 1.85 + (rand() - 0.5) * 0.8;
      } else if (sidePick === 1) {
        x = (rand() - 0.5) * 34;
        z = 10.4 + tier * 1.85 + (rand() - 0.5) * 0.8;
      } else if (sidePick === 2) {
        x = -14.2 - tier * 1.85 + (rand() - 0.5) * 0.8;
        z = (rand() - 0.5) * 20;
      } else {
        x = 14.2 + tier * 1.85 + (rand() - 0.5) * 0.8;
        z = (rand() - 0.5) * 20;
      }

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const pick = rand();
      if (pick < 0.25) scratch.copy(cMain);
      else if (pick < 0.45) scratch.copy(cAccent);
      else scratch.copy(cWhite);

      const brightness = 0.45 + rand() * 0.55;
      colors[i * 3] = scratch.r * brightness;
      colors[i * 3 + 1] = scratch.g * brightness;
      colors[i * 3 + 2] = scratch.b * brightness;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, [theme.scene.ledMain, theme.scene.ledAccent]);

  useEffect(() => {
    return () => {
      geo.dispose();
    };
  }, [geo]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const mat = pointsRef.current.material as THREE.PointsMaterial;
    mat.opacity = 0.34 + Math.sin(state.clock.elapsedTime * 1.2) * 0.06;
  });

  return (
    <points ref={pointsRef} geometry={geo}>
      <pointsMaterial
        size={0.105}
        vertexColors
        transparent
        opacity={0.36}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

// ---------- Full 360° Instanced Seated Audience (Only 2 Draw Calls!) ----------

function SeatedAudience({
  theme,
  ballPosRef,
  ballActiveRef,
  crowdExcitement,
}: {
  theme: ArenaTheme;
  ballPosRef: React.MutableRefObject<THREE.Vector3>;
  ballActiveRef: React.MutableRefObject<boolean>;
  crowdExcitement?: CrowdExcitement | null;
}) {
  const torsoRef = useRef<THREE.InstancedMesh>(null);
  const headRef = useRef<THREE.InstancedMesh>(null);
  const dummyRef = useRef<THREE.Object3D | null>(null);
  const cheerRef = useRef<{
    id: number;
    kind: CrowdExcitement["kind"];
    start: number;
    duration: number;
    x: number;
    z: number;
  }>({ id: -1, kind: "pass", start: -10, duration: 0, x: 0, z: 0 });
  const wasActiveRef = useRef(false);
  const needsRestResetRef = useRef(false);

  const seats = useMemo(() => {
    const rand = mulberry32(2026);
    const list: {
      x: number;
      y: number;
      z: number;
      rotY: number;
      scaleY: number;
      scaleW: number;
      phase: number;
      team: "home" | "away" | "neutral";
      colorHex: string;
    }[] = [];

    const neutralPalette = theme.scene.crowdNeutral;
    const baseBlend = new THREE.Color(theme.scene.crowdBlendTarget);
    const scratchTint = new THREE.Color();
    const pickSeatStyle = (): { colorHex: string; team: "home" | "away" | "neutral" } => {
      if (rand() < 0.28) {
        const isHomeFan = rand() < 0.5;
        scratchTint.set(isHomeFan ? theme.scene.homeToken : theme.scene.awayToken);
        scratchTint.lerp(baseBlend, 0.30);
        return { colorHex: `#${scratchTint.getHexString()}`, team: isHomeFan ? "home" : "away" };
      }
      return {
        colorHex: neutralPalette[Math.floor(rand() * neutralPalette.length)],
        team: "neutral",
      };
    };

    const tierYs = [0.84, 1.72, 2.6, 3.48];
    const nsZOffsets = [10.45, 12.25, 14.05, 15.85];
    const ewXOffsets = [14.25, 16.05, 17.85, 19.65];

    // North & South tiers (38m wide with authentic stairwell aisles)
    for (const dir of [-1, 1]) {
      for (let t = 0; t < 4; t++) {
        for (let x = -18.2; x <= 18.2; x += 1.08) {
          if (Math.abs(x) < 0.7 || (Math.abs(x) > 5.8 && Math.abs(x) < 6.9) || (Math.abs(x) > 12.4 && Math.abs(x) < 13.5)) {
            continue;
          }
          if (rand() < 0.1) continue;
          const style = pickSeatStyle();
          list.push({
            x: x + (rand() - 0.5) * 0.16,
            y: tierYs[t],
            z: dir * (nsZOffsets[t] + (rand() - 0.5) * 0.14),
            rotY: dir === -1 ? 0 : Math.PI,
            scaleY: 0.9 + rand() * 0.22,
            scaleW: 0.88 + rand() * 0.22,
            phase: rand() * Math.PI * 2,
            team: style.team,
            colorHex: style.colorHex,
          });
        }
      }
    }

    // West & East tiers (19m span between North/South corner blocks)
    for (const dir of [-1, 1]) {
      for (let t = 0; t < 4; t++) {
        for (let z = -9.1; z <= 9.1; z += 1.08) {
          if (Math.abs(z) < 0.65 || (Math.abs(z) > 4.6 && Math.abs(z) < 5.5)) {
            continue;
          }
          if (rand() < 0.1) continue;
          const style = pickSeatStyle();
          list.push({
            x: dir * (ewXOffsets[t] + (rand() - 0.5) * 0.14),
            y: tierYs[t],
            z: z + (rand() - 0.5) * 0.16,
            rotY: dir === -1 ? Math.PI / 2 : -Math.PI / 2,
            scaleY: 0.9 + rand() * 0.22,
            scaleW: 0.88 + rand() * 0.22,
            phase: rand() * Math.PI * 2,
            team: style.team,
            colorHex: style.colorHex,
          });
        }
      }
    }

    return list;
  }, [
    theme.scene.crowdNeutral,
    theme.scene.crowdBlendTarget,
    theme.scene.homeToken,
    theme.scene.awayToken,
  ]);

  const torsoGeo = useMemo(() => new THREE.BoxGeometry(0.46, 0.56, 0.3), []);
  const headGeo = useMemo(() => new THREE.SphereGeometry(0.155, 8, 7), []);
  const torsoMat = useMemo(
    () => new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0.05 }),
    []
  );
  const headMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: theme.scene.crowdHead, roughness: 0.84, metalness: 0.0 }),
    [theme.scene.crowdHead]
  );

  useEffect(() => {
    return () => {
      torsoGeo.dispose();
      headGeo.dispose();
      torsoMat.dispose();
      headMat.dispose();
    };
  }, [torsoGeo, headGeo, torsoMat, headMat]);

  useEffect(() => {
    if (!torsoRef.current || !headRef.current) return;
    const dummy = new THREE.Object3D();
    dummyRef.current = dummy;
    const color = new THREE.Color();

    seats.forEach((seat, i) => {
      dummy.position.set(seat.x, seat.y + 0.26 * seat.scaleY, seat.z);
      dummy.rotation.set(0, seat.rotY, 0);
      dummy.scale.set(seat.scaleW, seat.scaleY, 1);
      dummy.updateMatrix();
      torsoRef.current?.setMatrixAt(i, dummy.matrix);

      color.set(seat.colorHex);
      torsoRef.current?.setColorAt(i, color);

      dummy.position.set(seat.x, seat.y + 0.68 * seat.scaleY, seat.z);
      dummy.scale.setScalar(0.95);
      dummy.updateMatrix();
      headRef.current?.setMatrixAt(i, dummy.matrix);
    });

    torsoRef.current.instanceMatrix.needsUpdate = true;
    if (torsoRef.current.instanceColor) {
      torsoRef.current.instanceColor.needsUpdate = true;
    }
    headRef.current.instanceMatrix.needsUpdate = true;
  }, [seats]);

  // Real-game crowd reaction: track the live ball, jump on spikes & aces, slump on faults!
  useFrame((state) => {
    const torsoMesh = torsoRef.current;
    const headMesh = headRef.current;
    const dummy = dummyRef.current;
    if (!torsoMesh || !headMesh || !dummy) return;

    const now = state.clock.elapsedTime;
    if (crowdExcitement && cheerRef.current.id !== crowdExcitement.id) {
      const dur =
        crowdExcitement.kind === "ace"
          ? 2.8
          : crowdExcitement.kind === "spike"
            ? 2.15
            : crowdExcitement.kind === "serve"
              ? 1.35
              : crowdExcitement.kind === "oob"
                ? 1.15
                : 0.72;
      cheerRef.current = {
        id: crowdExcitement.id,
        kind: crowdExcitement.kind,
        start: now,
        duration: dur,
        x: crowdExcitement.x,
        z: crowdExcitement.z,
      };
    }

    const cheerElapsed = now - cheerRef.current.start;
    const cheering = cheerElapsed >= 0 && cheerElapsed < cheerRef.current.duration;
    const ballMoving = ballActiveRef.current;

    if (!ballMoving && !cheering) {
      if (wasActiveRef.current || needsRestResetRef.current) {
        wasActiveRef.current = false;
        needsRestResetRef.current = false;
        seats.forEach((seat, i) => {
          dummy.position.set(seat.x, seat.y + 0.26 * seat.scaleY, seat.z);
          dummy.rotation.set(0, seat.rotY, 0);
          dummy.scale.set(seat.scaleW, seat.scaleY, 1);
          dummy.updateMatrix();
          torsoMesh.setMatrixAt(i, dummy.matrix);

          dummy.position.set(seat.x, seat.y + 0.68 * seat.scaleY, seat.z);
          dummy.rotation.set(0, seat.rotY, 0);
          dummy.scale.setScalar(0.95);
          dummy.updateMatrix();
          headMesh.setMatrixAt(i, dummy.matrix);
        });
        torsoMesh.instanceMatrix.needsUpdate = true;
        headMesh.instanceMatrix.needsUpdate = true;
      }
      return;
    }

    wasActiveRef.current = true;
    needsRestResetRef.current = true;

    const bx = ballPosRef.current.x;
    const bz = ballPosRef.current.z;
    const cheerNorm = cheering ? cheerElapsed / cheerRef.current.duration : 1;
    const cheerEnv = cheering ? Math.pow(1 - cheerNorm, 1.35) : 0;
    const ck = cheerRef.current.kind;
    const ox = cheerRef.current.x;
    const oz = cheerRef.current.z;
    const landingSide = ox >= 0 ? "away" : "home";

    for (let i = 0; i < seats.length; i++) {
      const seat = seats[i];
      let lift = 0;
      let leanX = 0;
      let swayZ = 0;
      let yaw = seat.rotY;

      if (ballMoving) {
        const rawAngle = Math.atan2(bx - seat.x, bz - seat.z);
        let deltaYaw = rawAngle - seat.rotY;
        while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
        while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
        yaw = seat.rotY + THREE.MathUtils.clamp(deltaYaw, -0.45, 0.45);

        const distX = Math.abs(bx - seat.x);
        const waveProximity = Math.max(0, 1 - distX / 11);
        lift += waveProximity * (0.09 + 0.08 * Math.abs(Math.sin(now * 9.0 + seat.phase)));
        leanX += waveProximity * 0.14;
      }

      if (cheering) {
        const distOrigin = Math.hypot(seat.x - ox, seat.z - oz);
        const waveDelay = Math.max(0, cheerElapsed - distOrigin * 0.04);
        const radialMask = waveDelay > 0 ? Math.min(1, waveDelay * 5) : 0;

        if (ck === "ace") {
          const jump = Math.abs(Math.sin(now * 11.5 + seat.phase * 1.4));
          lift += radialMask * cheerEnv * (0.2 + jump * 0.44);
          swayZ += radialMask * cheerEnv * Math.sin(now * 13 + seat.phase) * 0.11;
          leanX += radialMask * cheerEnv * 0.1;
        } else if (ck === "spike") {
          const isScoringTeamFan =
            (landingSide === "away" && seat.team === "home") ||
            (landingSide === "home" && seat.team === "away");
          const teamBoost = isScoringTeamFan ? 1.38 : seat.team === "neutral" ? 0.95 : 0.72;
          const jump = Math.abs(Math.sin(now * 12.2 + seat.phase));
          lift += radialMask * cheerEnv * teamBoost * (0.14 + jump * 0.34);
          swayZ += radialMask * cheerEnv * Math.sin(now * 11 + seat.phase) * 0.09;
        } else if (ck === "serve") {
          const rise = 0.5 + 0.5 * Math.sin(now * 6.5 + seat.phase);
          lift += radialMask * cheerEnv * (0.1 + rise * 0.18);
          leanX += radialMask * cheerEnv * 0.08;
        } else if (ck === "oob") {
          lift -= radialMask * cheerEnv * 0.08;
          leanX -= radialMask * cheerEnv * 0.14;
          yaw += radialMask * cheerEnv * Math.sin(now * 14 + seat.phase) * 0.22;
        } else {
          lift += radialMask * cheerEnv * (0.04 + 0.09 * Math.abs(Math.sin(now * 9.5 + seat.phase)));
        }
      }

      dummy.position.set(seat.x, seat.y + 0.26 * seat.scaleY + lift, seat.z);
      dummy.rotation.set(leanX, yaw, swayZ);
      dummy.scale.set(seat.scaleW, seat.scaleY, 1);
      dummy.updateMatrix();
      torsoMesh.setMatrixAt(i, dummy.matrix);

      const headOffsetY = seat.y + 0.68 * seat.scaleY + lift * 1.12;
      dummy.position.set(seat.x, headOffsetY, seat.z);
      dummy.rotation.set(leanX * 0.6, yaw, swayZ * 1.2);
      dummy.scale.setScalar(0.95);
      dummy.updateMatrix();
      headMesh.setMatrixAt(i, dummy.matrix);
    }

    torsoMesh.instanceMatrix.needsUpdate = true;
    headMesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh
        ref={torsoRef}
        args={[torsoGeo, torsoMat, seats.length]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={headRef}
        args={[headGeo, headMat, seats.length]}
        frustumCulled={false}
      />
    </group>
  );
}

// ---------- Enclosed 360° Stadium Bowl, Walls, Columns & Roof ----------

function EnclosedStadiumBowl({
  theme,
  ballPosRef,
  ballActiveRef,
  crowdExcitement,
}: {
  theme: ArenaTheme;
  ballPosRef: React.MutableRefObject<THREE.Vector3>;
  ballActiveRef: React.MutableRefObject<boolean>;
  crowdExcitement?: CrowdExcitement | null;
}) {
  const s = theme.scene;
  const tierColors = [s.stand0, s.stand1, s.stand2, s.stand2];

  return (
    <group>
      {/* 4 Stepped Bleacher Tiers on ALL 4 Sides */}
      {[0, 1, 2, 3].map((tier) => {
        const h = 0.88 + tier * 0.88;
        const y = h / 2;
        const nsZ = 10.6 + tier * 1.85;
        const ewX = 14.4 + tier * 1.85;
        const col = tierColors[tier];

        return (
          <group key={`bowl-tier-${tier}`}>
            {/* North (Far) */}
            <mesh position={[0, y, -nsZ]}>
              <boxGeometry args={[46.8, h, 1.9]} />
              <meshStandardMaterial color={col} roughness={0.94} />
            </mesh>
            {/* South (Near) */}
            <mesh position={[0, y, nsZ]}>
              <boxGeometry args={[46.8, h, 1.9]} />
              <meshStandardMaterial color={col} roughness={0.94} />
            </mesh>
            {/* West (Left) */}
            <mesh position={[-ewX, y, 0]}>
              <boxGeometry args={[1.9, h, 42.6]} />
              <meshStandardMaterial color={col} roughness={0.94} />
            </mesh>
            {/* East (Right) */}
            <mesh position={[ewX, y, 0]}>
              <boxGeometry args={[1.9, h, 42.6]} />
              <meshStandardMaterial color={col} roughness={0.94} />
            </mesh>
          </group>
        );
      })}

      {/* 4 Corner Bleacher Deck Infill Blocks (eliminates corner voids) */}
      {[
        [-19.2, -16.8],
        [19.2, -16.8],
        [-19.2, 16.8],
        [19.2, 16.8],
      ].map(([cx, cz]) => (
        <mesh key={`corner-${cx}-${cz}`} position={[cx, 1.9, cz]}>
          <boxGeometry args={[9.2, 3.8, 9.2]} />
          <meshStandardMaterial color={s.stand2} roughness={0.95} />
        </mesh>
      ))}

      {/* Continuous 360° Lower LED Fascia Ribbons */}
      <mesh position={[0, 0.92, -9.62]}>
        <boxGeometry args={[28, 0.1, 0.08]} />
        <meshBasicMaterial color={s.ledMain} />
      </mesh>
      <mesh position={[0, 0.92, 9.62]}>
        <boxGeometry args={[28, 0.1, 0.08]} />
        <meshBasicMaterial color={s.ledMain} />
      </mesh>
      <mesh position={[-13.42, 0.92, 0]}>
        <boxGeometry args={[0.08, 0.1, 19.6]} />
        <meshBasicMaterial color={s.ledAccent} />
      </mesh>
      <mesh position={[13.42, 0.92, 0]}>
        <boxGeometry args={[0.08, 0.1, 19.6]} />
        <meshBasicMaterial color={s.ledAccent} />
      </mesh>

      {/* Seated 3D Audience covering all 4 stands */}
      <SeatedAudience
        theme={theme}
        ballPosRef={ballPosRef}
        ballActiveRef={ballActiveRef}
        crowdExcitement={crowdExcitement}
      />

      {/* Full-Height Outer Perimeter Arena Walls (seals the entire stadium 360°) */}
      <mesh position={[0, 9.3, -21.2]}>
        <boxGeometry args={[48, 18.8, 0.8]} />
        <meshStandardMaterial color={s.stand2} roughness={0.96} />
      </mesh>
      <mesh position={[0, 9.3, 21.2]}>
        <boxGeometry args={[48, 18.8, 0.8]} />
        <meshStandardMaterial color={s.stand2} roughness={0.96} />
      </mesh>
      <mesh position={[-23.2, 9.3, 0]}>
        <boxGeometry args={[0.8, 18.8, 44]} />
        <meshStandardMaterial color={s.stand2} roughness={0.96} />
      </mesh>
      <mesh position={[23.2, 9.3, 0]}>
        <boxGeometry args={[0.8, 18.8, 44]} />
        <meshStandardMaterial color={s.stand2} roughness={0.96} />
      </mesh>

      {/* Upper Concourse Horizontal Accent Light Bands */}
      <mesh position={[0, 7.6, -20.72]}>
        <boxGeometry args={[44, 0.11, 0.08]} />
        <meshBasicMaterial color={s.ledMain} transparent opacity={0.34} />
      </mesh>
      <mesh position={[0, 7.6, 20.72]}>
        <boxGeometry args={[44, 0.11, 0.08]} />
        <meshBasicMaterial color={s.ledMain} transparent opacity={0.34} />
      </mesh>
      <mesh position={[-22.72, 7.6, 0]}>
        <boxGeometry args={[0.08, 0.11, 40]} />
        <meshBasicMaterial color={s.ledAccent} transparent opacity={0.30} />
      </mesh>
      <mesh position={[22.72, 7.6, 0]}>
        <boxGeometry args={[0.08, 0.11, 40]} />
        <meshBasicMaterial color={s.ledAccent} transparent opacity={0.30} />
      </mesh>

      {/* Vertical Structural Ribs along North/South & East/West walls */}
      {[-16, -8, 0, 8, 16].map((rx) => (
        <group key={`rib-x-${rx}`}>
          <mesh position={[rx, 10.2, -20.6]}>
            <boxGeometry args={[0.55, 16.5, 0.5]} />
            <meshStandardMaterial color={s.ribColor} roughness={0.74} metalness={0.28} />
          </mesh>
          <mesh position={[rx, 10.2, 20.6]}>
            <boxGeometry args={[0.55, 16.5, 0.5]} />
            <meshStandardMaterial color={s.ribColor} roughness={0.74} metalness={0.28} />
          </mesh>
        </group>
      ))}
      {[-12, -4, 4, 12].map((rz) => (
        <group key={`rib-z-${rz}`}>
          <mesh position={[-22.6, 10.2, rz]}>
            <boxGeometry args={[0.5, 16.5, 0.55]} />
            <meshStandardMaterial color={s.ribColor} roughness={0.74} metalness={0.28} />
          </mesh>
          <mesh position={[22.6, 10.2, rz]}>
            <boxGeometry args={[0.5, 16.5, 0.55]} />
            <meshStandardMaterial color={s.ribColor} roughness={0.74} metalness={0.28} />
          </mesh>
        </group>
      ))}

      {/* High Enclosed Steel Arena Roof Deck + Overhead Rafter Beams */}
      <mesh position={[0, 18.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[48, 44]} />
        <meshStandardMaterial color={s.stand2} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      {[-14, -7, 0, 7, 14].map((bz) => (
        <mesh key={`roof-beam-${bz}`} position={[0, 18.0, bz]}>
          <boxGeometry args={[46.5, 0.48, 0.5]} />
          <meshStandardMaterial color={s.beamColor} metalness={0.45} roughness={0.45} />
        </mesh>
      ))}
      {/* Subtle overhead stadium light strips */}
      {[-10, 0, 10].map((lx) => (
        <mesh key={`roof-light-${lx}`} position={[lx, 17.7, 0]}>
          <boxGeometry args={[0.28, 0.08, 22]} />
          <meshBasicMaterial color={s.spotColor} transparent opacity={theme.id === "light" ? 0.18 : 0.42} />
        </mesh>
      ))}
    </group>
  );
}

// ---------- Diagonal Tension Cable ----------

function TensionCable({
  from,
  to,
  color,
}: {
  from: [number, number, number];
  to: [number, number, number];
  color: string;
}) {
  const lineObj = useMemo(() => {
    const pts = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const m = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.48,
    });
    return new THREE.Line(g, m);
  }, [from, to, color]);

  useEffect(() => {
    return () => {
      lineObj.geometry.dispose();
      (lineObj.material as THREE.Material).dispose();
    };
  }, [lineObj]);

  return <primitive object={lineObj} />;
}

// ---------- Stadium Architecture ----------

function StadiumStructure({
  theme,
  ballFlight,
  ballPosRef,
  ballActiveRef,
  crowdExcitement,
}: {
  theme: ArenaTheme;
  ballFlight: BallFlight3D | null;
  ballPosRef: React.MutableRefObject<THREE.Vector3>;
  ballActiveRef: React.MutableRefObject<boolean>;
  crowdExcitement?: CrowdExcitement | null;
}) {
  const courtTex = useMemo(() => createCourtTexture(theme), [theme]);
  const roughTex = useMemo(() => createCourtRoughnessTexture(), []);
  const netTex = useMemo(() => createNetTexture(), []);

  const netSwayRef = useRef<THREE.Group>(null);
  const netAmpRef = useRef(0);
  const lastTriggeredFlightRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      courtTex.dispose();
    };
  }, [courtTex]);

  useEffect(() => {
    return () => {
      roughTex.dispose();
    };
  }, [roughTex]);

  useEffect(() => {
    return () => {
      netTex.dispose();
    };
  }, [netTex]);

  // Subtle physical net sway when ball flies over the net
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (
      ballFlight &&
      lastTriggeredFlightRef.current !== ballFlight.id &&
      Math.sign(ballFlight.from[0]) !== Math.sign(ballFlight.to[0])
    ) {
      lastTriggeredFlightRef.current = ballFlight.id;
      netAmpRef.current =
        ballFlight.kind === "spike"
          ? 0.21
          : ballFlight.kind === "serve" || ballFlight.kind === "ace"
            ? 0.14
            : 0.085;
    }

    if (netSwayRef.current) {
      netAmpRef.current = THREE.MathUtils.damp(netAmpRef.current, 0, 2.6, dt);
      const idle = Math.sin(state.clock.elapsedTime * 1.6) * 0.006;
      const sway = Math.sin(state.clock.elapsedTime * 15.0) * netAmpRef.current;
      netSwayRef.current.rotation.z = idle + sway;
    }
  });

  const s = theme.scene;

  return (
    <group>
      {/* Outer Arena Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.025, 0]}>
        <planeGeometry args={[76, 62]} />
        <meshStandardMaterial color={s.floorOuter} roughness={0.95} />
      </mesh>

      {/* Court Apron */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.012, 0]}>
        <planeGeometry args={[24.4, 14.4]} />
        <meshStandardMaterial color={s.floorApron} roughness={0.82} metalness={0.06} />
      </mesh>

      {/* Subtle Apron Perimeter Accent Trim */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.006, -7.2]}>
        <planeGeometry args={[24.4, 0.06]} />
        <meshBasicMaterial color={s.ledMain} transparent opacity={0.45} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.006, 7.2]}>
        <planeGeometry args={[24.4, 0.06]} />
        <meshBasicMaterial color={s.ledMain} transparent opacity={0.35} />
      </mesh>

      {/* Polished Regulation 18m x 9m Court with Roughness Map */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[18, 9]} />
        <meshStandardMaterial
          map={courtTex}
          roughnessMap={roughTex}
          roughness={0.58}
          metalness={0.14}
        />
      </mesh>

      {/* Service Zone Marks */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9.25, 0.006, 4.5]}>
        <planeGeometry args={[0.5, 0.08]} />
        <meshBasicMaterial color={s.lineColor} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9.25, 0.006, 1.8]}>
        <planeGeometry args={[0.5, 0.08]} />
        <meshBasicMaterial color={s.lineColor} />
      </mesh>

      {/* Center Net Poles & Diagonal Anchor Cables */}
      <mesh position={[0, 1.32, -4.85]}>
        <cylinderGeometry args={[0.08, 0.09, 2.64, 16]} />
        <meshStandardMaterial color="#64748B" metalness={0.78} roughness={0.26} />
      </mesh>
      <mesh position={[0, 1.32, 4.85]}>
        <cylinderGeometry args={[0.08, 0.09, 2.64, 16]} />
        <meshStandardMaterial color="#64748B" metalness={0.78} roughness={0.26} />
      </mesh>
      {/* Pole padding sleeves */}
      <mesh position={[0, 0.9, -4.85]}>
        <cylinderGeometry args={[0.12, 0.12, 1.55, 16]} />
        <meshStandardMaterial color={s.homeToken} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.9, 4.85]}>
        <cylinderGeometry args={[0.12, 0.12, 1.55, 16]} />
        <meshStandardMaterial color={s.awayToken} roughness={0.55} />
      </mesh>

      {/* Diagonal Net Tension Cables + Floor Plates */}
      <TensionCable from={[0, 2.48, -4.85]} to={[0, 0.04, -6.25]} color="#94A3B8" />
      <TensionCable from={[0, 2.48, 4.85]} to={[0, 0.04, 6.25]} color="#94A3B8" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -6.25]}>
        <circleGeometry args={[0.16, 16]} />
        <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 6.25]}>
        <circleGeometry args={[0.16, 16]} />
        <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Net Antennas */}
      <mesh position={[0, 2.28, -4.5]}>
        <cylinderGeometry args={[0.025, 0.025, 1.65, 8]} />
        <meshBasicMaterial color={s.ledAccent} />
      </mesh>
      <mesh position={[0, 2.28, 4.5]}>
        <cylinderGeometry args={[0.025, 0.025, 1.65, 8]} />
        <meshBasicMaterial color={s.ledAccent} />
      </mesh>

      {/* Hinged Swaying Net Mesh */}
      <group ref={netSwayRef} position={[0, 2.44, 0]}>
        <mesh position={[0, -0.54, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[9.2, 1.08]} />
          <meshBasicMaterial
            map={netTex}
            transparent
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Referee Stand (Base chair sits here; animated seated Referee mounts as sibling) */}
      <group position={[0, 0, -5.58]}>
        {/* Frame legs */}
        <mesh position={[-0.36, 0.72, -0.28]}>
          <boxGeometry args={[0.07, 1.44, 0.07]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.32} />
        </mesh>
        <mesh position={[0.36, 0.72, -0.28]}>
          <boxGeometry args={[0.07, 1.44, 0.07]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.32} />
        </mesh>
        <mesh position={[-0.36, 0.72, 0.24]}>
          <boxGeometry args={[0.07, 1.44, 0.07]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.32} />
        </mesh>
        <mesh position={[0.36, 0.72, 0.24]}>
          <boxGeometry args={[0.07, 1.44, 0.07]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.32} />
        </mesh>
        {/* Elevated standing deck + cushioned high chair */}
        <mesh position={[0, 1.38, -0.02]}>
          <boxGeometry args={[0.88, 0.08, 0.68]} />
          <meshStandardMaterial color="#1E293B" roughness={0.45} metalness={0.35} />
        </mesh>
        <mesh position={[0, 1.47, -0.04]}>
          <boxGeometry args={[0.62, 0.1, 0.5]} />
          <meshStandardMaterial color="#0F172A" roughness={0.65} />
        </mesh>
        <mesh position={[0, 1.82, -0.26]}>
          <boxGeometry args={[0.58, 0.58, 0.08]} />
          <meshStandardMaterial color="#111827" roughness={0.6} />
        </mesh>
        {/* Footrest bar */}
        <mesh position={[0, 0.92, 0.3]}>
          <boxGeometry args={[0.72, 0.05, 0.14]} />
          <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
        </mesh>
        {/* Side support posts */}
        <mesh position={[-0.38, 1.74, 0.25]}>
          <boxGeometry args={[0.05, 0.7, 0.05]} />
          <meshStandardMaterial color="#64748B" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0.38, 1.74, 0.25]}>
          <boxGeometry args={[0.05, 0.7, 0.05]} />
          <meshStandardMaterial color="#64748B" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Ladder rungs */}
        {[0.32, 0.66, 1.0].map((y) => (
          <mesh key={`rung-${y}`} position={[0, y, -0.28]}>
            <boxGeometry args={[0.72, 0.045, 0.045]} />
            <meshStandardMaterial color="#64748B" metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Team Benches moved to Far Sideline flanking Referee Chair so Coaches face court & camera! */}
      {[
        { x: -4.45, accent: s.homeToken, key: "home-bench" },
        { x: 4.45, accent: s.awayToken, key: "away-bench" },
      ].map((bench) => (
        <group key={bench.key} position={[bench.x, 0, -5.52]}>
          {/* Seat */}
          <mesh position={[0, 0.44, 0]}>
            <boxGeometry args={[3.9, 0.1, 0.58]} />
            <meshStandardMaterial color="#181C26" roughness={0.5} metalness={0.2} />
          </mesh>
          {/* Low backrest */}
          <mesh position={[0, 0.72, -0.25]}>
            <boxGeometry args={[3.9, 0.44, 0.07]} />
            <meshStandardMaterial color="#121620" roughness={0.55} />
          </mesh>
          {/* Team stripe trim facing court (+Z) */}
          <mesh position={[0, 0.44, 0.3]}>
            <boxGeometry args={[3.8, 0.06, 0.03]} />
            <meshBasicMaterial color={bench.accent} />
          </mesh>
          {/* Steel legs */}
          {[-1.6, 0, 1.6].map((lx) => (
            <mesh key={lx} position={[lx, 0.21, 0]}>
              <boxGeometry args={[0.1, 0.42, 0.44]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
            </mesh>
          ))}
          {/* Water bottle & towel props */}
          <mesh position={[1.25, 0.6, 0.04]}>
            <cylinderGeometry args={[0.05, 0.05, 0.22, 8]} />
            <meshStandardMaterial color={bench.accent} roughness={0.35} />
          </mesh>
          <mesh position={[-1.3, 0.52, 0.04]}>
            <boxGeometry args={[0.42, 0.08, 0.28]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* 4 Corner LED Stat Boards */}
      {LED_STATS.map((stat) => (
        <LedStatBoard
          key={stat.id}
          value={stat.value}
          sub={stat.sub}
          pos={stat.pos}
          rotY={stat.rotY}
          theme={theme}
        />
      ))}

      {/* Enclosed 360° Stadium Bowl, Seated Audience, Walls & Roof */}
      <EnclosedStadiumBowl
        theme={theme}
        ballPosRef={ballPosRef}
        ballActiveRef={ballActiveRef}
        crowdExcitement={crowdExcitement}
      />

      {/* Distant Crowd Light Specks across all 4 stands */}
      <CrowdLights theme={theme} />

      {/* Overhead Floating Light Truss & Volumetric Cones */}
      <mesh position={[0, 9.5, -2.5]}>
        <boxGeometry args={[26, 0.16, 0.24]} />
        <meshStandardMaterial color="#1E293B" metalness={0.65} roughness={0.35} />
      </mesh>
      {[-8.4, -2.8, 2.8, 8.4].map((lx, idx) => (
        <group key={`spot-${lx}`} position={[lx, 9.42, -2.5]}>
          {/* Fixture lamp puck */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.12, 12]} />
            <meshBasicMaterial color={idx === 1 || idx === 2 ? s.spotColor : s.ledAccent} />
          </mesh>
          {/* Soft Additive Volumetric Cone */}
          <mesh position={[0, -5.0, 1.4]} rotation={[-0.22, 0, 0]}>
            <coneGeometry args={[3.9, 10.6, 22, 1, true]} />
            <meshBasicMaterial
              color={idx === 0 ? s.rimLeft : idx === 3 ? s.rimRight : s.spotColor}
              transparent
              opacity={0.045}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ---------- Sculpted Athletic 3D Player Silhouette (with Zero-Cost Procedural Motion!) ----------

type PlayerAction = "idle" | "hit" | "spike" | "receive" | "dig";

const POSE_ANGLES: Record<
  UndeadFigureNode["pose"],
  {
    torsoLean: number;
    lArm: [number, number, number];
    rArm: [number, number, number];
    lLeg: number;
    rLeg: number;
    crouch: number;
  }
> = {
  spiker: {
    torsoLean: 0.22,
    lArm: [0.3, 0, 0.9],
    rArm: [-0.25, 0, 2.55],
    lLeg: -0.22,
    rLeg: 0.28,
    crouch: 0.04,
  },
  captain: {
    torsoLean: 0.04,
    lArm: [0.22, 0, 0.6],
    rArm: [-0.22, 0, 0.2],
    lLeg: -0.06,
    rLeg: 0.08,
    crouch: 0,
  },
  setter: {
    torsoLean: 0.28,
    lArm: [0.36, 0, 2.15],
    rArm: [-0.36, 0, 2.15],
    lLeg: -0.18,
    rLeg: 0.18,
    crouch: -0.09,
  },
  blocker: {
    torsoLean: 0.02,
    lArm: [0.16, 0, 2.86],
    rArm: [-0.16, 0, 2.86],
    lLeg: -0.08,
    rLeg: 0.08,
    crouch: 0.06,
  },
  director: {
    torsoLean: 0.06,
    lArm: [0.22, 0, 0.35],
    rArm: [-0.18, 0, 1.55],
    lLeg: -0.1,
    rLeg: 0.12,
    crouch: 0,
  },
  mvp: {
    torsoLean: -0.04,
    lArm: [0.28, 0, 0.55],
    rArm: [-0.28, 0, 2.75],
    lLeg: -0.12,
    rLeg: 0.16,
    crouch: 0.02,
  },
  scout: {
    torsoLean: 0.26,
    lArm: [0.38, 0, 0.85],
    rArm: [-0.38, 0, 0.85],
    lLeg: -0.18,
    rLeg: 0.18,
    crouch: -0.07,
  },
  server: {
    torsoLean: -0.12,
    lArm: [0.14, 0, 1.65],
    rArm: [-0.24, 0, -2.35],
    lLeg: -0.22,
    rLeg: 0.24,
    crouch: 0,
  },
};

function AthleticSilhouette({
  pose,
  jerseyColor,
  trimColor,
  skinColor,
  action,
  actionId,
  index,
  ballX,
  playerX,
  isHome,
}: {
  pose: UndeadFigureNode["pose"];
  jerseyColor: string;
  trimColor: string;
  skinColor: string;
  action: PlayerAction;
  actionId: number;
  index: number;
  ballX: number;
  playerX: number;
  isHome: boolean;
}) {
  const p = POSE_ANGLES[pose];

  const bodyRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const lArmRef = useRef<THREE.Group>(null);
  const rArmRef = useRef<THREE.Group>(null);
  const lLegRef = useRef<THREE.Group>(null);
  const rLegRef = useRef<THREE.Group>(null);
  const animRef = useRef<{ action: PlayerAction; id: number; start: number }>({
    action: "idle",
    id: -1,
    start: 0,
  });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const tNow = state.clock.elapsedTime;

    if (action !== "idle" && (animRef.current.id !== actionId || animRef.current.action !== action)) {
      animRef.current = { action, id: actionId, start: tNow };
    }

    const elapsed = tNow - animRef.current.start;
    const breath = Math.sin(tNow * 2.1 + index * 0.9);

    // Base resting targets
    let bodyY = 0.16 + p.crouch + breath * 0.015;
    let bodyYaw = 0;
    let torsoZ = -p.torsoLean + breath * 0.025;
    let lArmX = p.lArm[0];
    let lArmZ = p.lArm[2] + breath * 0.03;
    let rArmX = p.rArm[0];
    let rArmZ = p.rArm[2] - breath * 0.03;
    let lLegZ = p.lLeg;
    let rLegZ = p.rLeg;

    // Subtle body turn watching live ball position across the court
    const dx = (ballX - playerX) * (isHome ? 1 : -1);
    bodyYaw = THREE.MathUtils.clamp(dx * 0.028, -0.26, 0.26);

    if (animRef.current.action === "spike" && elapsed < 0.92) {
      if (elapsed < 0.18) {
        // Phase 1: explosive approach leap & bow-and-arrow coil!
        const k = elapsed / 0.18;
        bodyY = 0.16 + p.crouch + Math.sin(k * Math.PI * 0.5) * 0.72;
        torsoZ = 0.34;
        rArmX = -0.24;
        rArmZ = 3.12;
        lArmX = 0.22;
        lArmZ = 1.9;
        lLegZ = -0.44;
        rLegZ = 0.42;
      } else if (elapsed < 0.48) {
        // Phase 2: violent mid-air whip smash straight downward!
        const k = (elapsed - 0.18) / 0.3;
        bodyY = 0.16 + p.crouch + Math.max(0, 0.72 * (1 - k * 0.85));
        torsoZ = -0.58;
        rArmX = 0.18;
        rArmZ = 0.34;
        lArmX = 0.28;
        lArmZ = -0.56;
        lLegZ = 0.34;
        rLegZ = -0.36;
      } else {
        // Phase 3: absorbed athletic two-foot landing
        bodyY = 0.16 + p.crouch - 0.12;
        torsoZ = -0.28;
        rArmZ = 0.72;
        lArmZ = 0.36;
      }
    } else if (animRef.current.action === "hit" && elapsed < 0.85) {
      if (elapsed < 0.22) {
        // Phase 1: explosive crouch -> windup cocked back high
        const k = elapsed / 0.22;
        bodyY = 0.16 + p.crouch + Math.sin(k * Math.PI * 0.5) * 0.34;
        torsoZ = 0.22; // arch back to load power
        rArmX = -0.18;
        rArmZ = 2.95; // cock hitting arm back & up
        lArmX = 0.2;
        lArmZ = 1.65; // guide arm forward
        lLegZ = -0.32;
        rLegZ = 0.28;
      } else if (elapsed < 0.56) {
        // Phase 2: airborne whip & follow-through swing!
        const k = (elapsed - 0.22) / 0.34;
        bodyY = 0.16 + p.crouch + Math.max(0, 0.38 * (1 - k * 0.65));
        torsoZ = -0.44; // crunch torso forward into strike
        rArmX = 0.12;
        rArmZ = 0.68; // swing hitting arm swiftly DOWN & forward
        lArmX = 0.25;
        lArmZ = -0.38; // tuck balance arm back
        lLegZ = 0.22;
        rLegZ = -0.28;
      } else {
        // Phase 3: soft knee-bend landing cushion back to stance
        bodyY = 0.16 + p.crouch - 0.06;
        torsoZ = -0.22;
        rArmZ = 0.9;
        lArmZ = 0.45;
      }
    } else if (animRef.current.action === "dig" && elapsed < 0.95) {
      if (elapsed < 0.46) {
        // Heroic ultra-low pancake / emergency dig brace!
        bodyY = 0.16 + p.crouch - 0.2;
        torsoZ = -0.48;
        lArmX = -0.42;
        lArmZ = 1.24;
        rArmX = 0.42;
        rArmZ = 1.24;
        lLegZ = -0.45;
        rLegZ = 0.45;
      } else {
        bodyY = 0.16 + p.crouch + 0.02;
        torsoZ = -0.2;
        lArmX = -0.26;
        lArmZ = 1.56;
        rArmX = 0.26;
        rArmZ = 1.56;
        lLegZ = -0.14;
        rLegZ = 0.14;
      }
    } else if (animRef.current.action === "receive" && elapsed < 0.95) {
      if (elapsed < 0.52) {
        // Drop into low athletic bump/dig ready stance with joined forearms
        bodyY = 0.16 + p.crouch - 0.13;
        torsoZ = -0.36;
        lArmX = -0.36;
        lArmZ = 1.12;
        rArmX = 0.36;
        rArmZ = 1.12;
        lLegZ = -0.34;
        rLegZ = 0.34;
      } else {
        // Cushion pop upward right on ball contact!
        bodyY = 0.16 + p.crouch + 0.04;
        torsoZ = -0.18;
        lArmX = -0.28;
        lArmZ = 1.48;
        rArmX = 0.28;
        rArmZ = 1.48;
        lLegZ = -0.12;
        rLegZ = 0.12;
      }
    }

    const dampSpeed = animRef.current.action !== "idle" && elapsed < 0.7 ? 15 : 6.5;

    if (bodyRef.current) {
      bodyRef.current.position.y = THREE.MathUtils.damp(bodyRef.current.position.y, bodyY, dampSpeed, dt);
      bodyRef.current.rotation.y = THREE.MathUtils.damp(bodyRef.current.rotation.y, bodyYaw, 4.5, dt);
    }
    if (torsoRef.current) {
      torsoRef.current.rotation.z = THREE.MathUtils.damp(torsoRef.current.rotation.z, torsoZ, dampSpeed, dt);
    }
    if (lArmRef.current) {
      lArmRef.current.rotation.x = THREE.MathUtils.damp(lArmRef.current.rotation.x, lArmX, dampSpeed, dt);
      lArmRef.current.rotation.z = THREE.MathUtils.damp(lArmRef.current.rotation.z, lArmZ, dampSpeed, dt);
    }
    if (rArmRef.current) {
      rArmRef.current.rotation.x = THREE.MathUtils.damp(rArmRef.current.rotation.x, rArmX, dampSpeed, dt);
      rArmRef.current.rotation.z = THREE.MathUtils.damp(rArmRef.current.rotation.z, rArmZ, dampSpeed, dt);
    }
    if (lLegRef.current) {
      lLegRef.current.rotation.z = THREE.MathUtils.damp(lLegRef.current.rotation.z, lLegZ, dampSpeed, dt);
    }
    if (rLegRef.current) {
      rLegRef.current.rotation.z = THREE.MathUtils.damp(rLegRef.current.rotation.z, rLegZ, dampSpeed, dt);
    }
  });

  return (
    <group ref={bodyRef} position={[0, 0.16 + p.crouch, 0]}>
      {/* Left & Right Legs + Athletic Shoes */}
      <group ref={lLegRef} position={[0, 0.44, -0.11]} rotation={[0, 0, p.lLeg]}>
        <mesh position={[0, -0.2, 0]}>
          <capsuleGeometry args={[0.072, 0.28, 6, 12]} />
          <meshStandardMaterial color="#1E293B" roughness={0.55} />
        </mesh>
        <mesh position={[0.05, -0.4, 0]}>
          <boxGeometry args={[0.19, 0.08, 0.11]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
      </group>
      <group ref={rLegRef} position={[0, 0.44, 0.11]} rotation={[0, 0, p.rLeg]}>
        <mesh position={[0, -0.2, 0]}>
          <capsuleGeometry args={[0.072, 0.28, 6, 12]} />
          <meshStandardMaterial color="#1E293B" roughness={0.55} />
        </mesh>
        <mesh position={[0.05, -0.4, 0]}>
          <boxGeometry args={[0.19, 0.08, 0.11]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
      </group>

      {/* Athletic Upper Body Group */}
      <group ref={torsoRef} position={[0, 0.48, 0]} rotation={[0, 0, -p.torsoLean]}>
        {/* Shorts / Hips */}
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.18, 0.2, 0.2, 16]} />
          <meshStandardMaterial color="#0F172A" roughness={0.6} />
        </mesh>

        {/* Tapered Torso Jersey */}
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.23, 0.17, 0.48, 16]} />
          <meshStandardMaterial
            color={jerseyColor}
            roughness={0.38}
            metalness={0.18}
          />
        </mesh>

        {/* Chest accent band */}
        <mesh position={[0.01, 0.46, 0]}>
          <cylinderGeometry args={[0.228, 0.215, 0.08, 16]} />
          <meshStandardMaterial color={trimColor} roughness={0.32} metalness={0.22} />
        </mesh>

        {/* Shoulder caps */}
        <mesh position={[0, 0.6, -0.23]}>
          <sphereGeometry args={[0.095, 12, 12]} />
          <meshStandardMaterial color={jerseyColor} roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.6, 0.23]}>
          <sphereGeometry args={[0.095, 12, 12]} />
          <meshStandardMaterial color={jerseyColor} roughness={0.38} />
        </mesh>

        {/* Left Arm */}
        <group ref={lArmRef} position={[0, 0.58, -0.25]} rotation={p.lArm}>
          <mesh position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.056, 0.34, 6, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.36} metalness={0.15} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={rArmRef} position={[0, 0.58, 0.25]} rotation={p.rArm}>
          <mesh position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.056, 0.34, 6, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.36} metalness={0.15} />
          </mesh>
        </group>

        {/* Collar & Head */}
        <mesh position={[0, 0.66, 0]}>
          <cylinderGeometry args={[0.1, 0.14, 0.08, 14]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <sphereGeometry args={[0.175, 20, 20]} />
          <meshStandardMaterial color={skinColor} roughness={0.32} metalness={0.18} />
        </mesh>
        {/* Sleek athletic headband accent */}
        <mesh position={[0, 0.88, 0]} rotation={[0.08, 0, 0]}>
          <torusGeometry args={[0.165, 0.022, 8, 20]} />
          <meshBasicMaterial color={trimColor} />
        </mesh>
      </group>
    </group>
  );
}

function createRefereeShirtTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = "#111827";
    for (let x = 0; x < 128; x += 22) {
      ctx.fillRect(x, 0, 11, 128);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------- Animated Seated 3D Referee on High Chair ----------

function RefereeOnChair({
  theme,
  ballX,
  refSignal,
  onClickReferee,
}: {
  theme: ArenaTheme;
  ballX: number;
  refSignal?: RefereeSignalState;
  onClickReferee?: () => void;
}) {
  const shirtTex = useMemo(() => createRefereeShirtTexture(), []);
  const headRef = useRef<THREE.Group>(null);
  const lArmRef = useRef<THREE.Group>(null);
  const rArmRef = useRef<THREE.Group>(null);
  const whistleRingRef = useRef<THREE.Mesh>(null);
  const whistleMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const signalStartRef = useRef<{ id: number; start: number } | null>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    return () => {
      shirtTex.dispose();
    };
  }, [shirtTex]);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = "pointer";
    }
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered]);

  const signalKind = refSignal?.kind ?? "idle";
  const railColor =
    signalKind === "ace"
      ? "#10B981"
      : signalKind === "oob"
        ? "#EF4444"
        : signalKind === "whistle" || hovered
          ? theme.scene.ledAccent
          : theme.scene.ledMain;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (refSignal && refSignal.id > 0) {
      if (!signalStartRef.current || signalStartRef.current.id !== refSignal.id) {
        signalStartRef.current = { id: refSignal.id, start: state.clock.elapsedTime };
      }
    }

    // Track ball horizontally across the court with smooth head turn
    if (headRef.current) {
      const targetYaw = THREE.MathUtils.clamp(ballX * 0.075, -0.55, 0.55);
      headRef.current.rotation.y = THREE.MathUtils.damp(
        headRef.current.rotation.y,
        targetYaw,
        4.2,
        dt
      );
    }

    // Animate referee hand signals
    let lTargetX = 0.3;
    let lTargetZ = 0.25;
    let rTargetX = 0.5;
    let rTargetZ = -0.22;

    if (signalKind === "ace") {
      // Right arm shoots straight UP ("POINT!")
      rTargetX = 0;
      rTargetZ = -2.95;
      lTargetX = 0.25;
      lTargetZ = 0.15;
    } else if (signalKind === "oob") {
      // Both arms out wide diagonally ("OUT!")
      lTargetX = 0;
      lTargetZ = 2.05;
      rTargetX = 0;
      rTargetZ = -2.05;
    } else if (signalKind === "whistle") {
      // Left hand lifts to mouth whistle
      lTargetX = -1.25;
      lTargetZ = 0.38;
      rTargetX = 0.55;
      rTargetZ = -0.4;
    } else {
      const sway = Math.sin(state.clock.elapsedTime * 1.8) * 0.05;
      lTargetX = 0.32 + sway;
      rTargetX = 0.52 - sway;
    }

    if (lArmRef.current) {
      lArmRef.current.rotation.x = THREE.MathUtils.damp(lArmRef.current.rotation.x, lTargetX, 7, dt);
      lArmRef.current.rotation.z = THREE.MathUtils.damp(lArmRef.current.rotation.z, lTargetZ, 7, dt);
    }
    if (rArmRef.current) {
      rArmRef.current.rotation.x = THREE.MathUtils.damp(rArmRef.current.rotation.x, rTargetX, 7, dt);
      rArmRef.current.rotation.z = THREE.MathUtils.damp(rArmRef.current.rotation.z, rTargetZ, 7, dt);
    }

    // Expanding whistle chirp wave ring
    if (whistleRingRef.current && whistleMatRef.current) {
      if (signalStartRef.current && signalKind !== "idle") {
        const t = Math.min(1, (state.clock.elapsedTime - signalStartRef.current.start) / 0.72);
        const s = 0.3 + t * 2.2;
        whistleRingRef.current.scale.set(s, s, 1);
        whistleMatRef.current.opacity = (1 - t) * 0.85;
        whistleRingRef.current.visible = t < 1;
      } else {
        whistleRingRef.current.visible = false;
      }
    }
  });

  return (
    <group
      position={[0, 0, -5.58]}
      onClick={(e) => {
        e.stopPropagation();
        onClickReferee?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Glowing floor hover / active ring beneath chair */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[0.72, hovered ? 0.94 : 0.82, 32]} />
        <meshBasicMaterial
          color={railColor}
          transparent
          opacity={hovered || signalKind !== "idle" ? 0.9 : 0.32}
        />
      </mesh>

      {/* Signal-reactive front safety rail */}
      <mesh position={[0, 2.04, 0.27]}>
        <boxGeometry args={[0.88, 0.06, 0.06]} />
        <meshBasicMaterial color={railColor} />
      </mesh>

      {/* Seated Legs dangling toward court (+Z) */}
      <group position={[-0.12, 1.56, 0.06]}>
        <mesh position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.072, 0.24, 6, 10]} />
          <meshStandardMaterial color="#0F172A" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.22, 0.32]}>
          <capsuleGeometry args={[0.065, 0.28, 6, 10]} />
          <meshStandardMaterial color="#111827" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.4, 0.37]}>
          <boxGeometry args={[0.11, 0.075, 0.18]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
      </group>
      <group position={[0.12, 1.56, 0.06]}>
        <mesh position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.072, 0.24, 6, 10]} />
          <meshStandardMaterial color="#0F172A" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.22, 0.32]}>
          <capsuleGeometry args={[0.065, 0.28, 6, 10]} />
          <meshStandardMaterial color="#111827" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.4, 0.37]}>
          <boxGeometry args={[0.11, 0.075, 0.18]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
      </group>

      {/* Striped Referee Torso */}
      <mesh position={[0, 1.86, -0.02]}>
        <cylinderGeometry args={[0.21, 0.18, 0.5, 18]} />
        <meshStandardMaterial map={shirtTex} roughness={0.45} />
      </mesh>
      <mesh position={[0, 2.13, -0.02]}>
        <cylinderGeometry args={[0.095, 0.135, 0.07, 14]} />
        <meshStandardMaterial color="#111827" roughness={0.5} />
      </mesh>

      {/* Silver Whistle hanging on chest */}
      <mesh position={[0, 1.98, 0.19]}>
        <cylinderGeometry args={[0.028, 0.028, 0.06, 10]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.9} roughness={0.18} />
      </mesh>

      {/* Left Arm (Whistle / OUT signal) */}
      <group ref={lArmRef} position={[-0.24, 2.04, 0]}>
        <mesh position={[0, -0.19, 0]}>
          <capsuleGeometry args={[0.052, 0.3, 6, 10]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.4} />
        </mesh>
      </group>

      {/* Right Arm (Tablet / POINT signal) */}
      <group ref={rArmRef} position={[0.24, 2.04, 0]}>
        <mesh position={[0, -0.19, 0]}>
          <capsuleGeometry args={[0.052, 0.3, 6, 10]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.4} />
        </mesh>
        {/* Official call card / tablet in right hand */}
        <mesh position={[0, -0.36, 0.05]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[0.14, 0.18, 0.025]} />
          <meshStandardMaterial color={railColor} roughness={0.35} />
        </mesh>
      </group>

      {/* Ball-Tracking Head & Visor Cap */}
      <group ref={headRef} position={[0, 2.31, -0.02]}>
        <mesh>
          <sphereGeometry args={[0.165, 20, 20]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.34} />
        </mesh>
        {/* Referee dark cap + visor */}
        <mesh position={[0, 0.08, 0]}>
          <sphereGeometry args={[0.172, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial color="#0F172A" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.05, 0.15]} rotation={[0.12, 0, 0]}>
          <boxGeometry args={[0.22, 0.028, 0.13]} />
          <meshStandardMaterial color="#0F172A" roughness={0.45} />
        </mesh>
      </group>

      {/* Pulsing Whistle / Call Soundwave Ring */}
      <mesh ref={whistleRingRef} position={[0, 2.32, 0.25]} visible={false}>
        <ringGeometry args={[0.28, 0.36, 28]} />
        <meshBasicMaterial
          ref={whistleMatRef}
          color={railColor}
          transparent
          opacity={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Invisible full-body hitbox so clicking anywhere on Referee or chair hits reliably */}
      <mesh position={[0, 1.75, 0]}>
        <cylinderGeometry args={[0.72, 0.72, 1.9, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Clickable Floating REF Badge */}
      <Html position={[0, 2.92, 0]} center zIndexRange={[10, 0]}>
        <button
          type="button"
          data-ref-toggle=""
          onClick={(e) => {
            e.stopPropagation();
            onClickReferee?.();
          }}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider shadow-lg transition-transform hover:scale-110 cursor-pointer"
          style={{
            background: theme.scene.badgeBg,
            border: `1px solid ${railColor}`,
            color: theme.id === "light" ? "#0F172A" : railColor,
          }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: railColor }} />
          <span>
            {signalKind === "ace"
              ? "REF · POINT!"
              : signalKind === "oob"
                ? "REF · OUT!"
                : "REF · OFFICIAL"}
          </span>
        </button>
      </Html>
    </group>
  );
}

function createJumbotronTexture(
  theme: ArenaTheme,
  activeFigure: FigureId,
  scoreboard: ScoreboardData
): THREE.CanvasTexture {
  const s = theme.scene;
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Deep LED screen base
    ctx.fillStyle = "#07090F";
    ctx.fillRect(0, 0, 768, 256);

    // Subtle scanline matrix
    ctx.fillStyle = "rgba(255,255,255,0.025)";
    for (let y = 0; y < 256; y += 6) {
      ctx.fillRect(0, y, 768, 2);
    }

    // Outer frame accent
    ctx.strokeStyle = s.ledMain;
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 758, 246);

    // Top bar
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fillRect(8, 8, 752, 42);
    ctx.fillStyle = s.ledAccent;
    ctx.font = "700 18px monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("JASKIRAT OPEN // LIVE MATCH", 28, 30);

    const node = UNDEAD_FIGURES[activeFigure];
    ctx.fillStyle = "#F8FAFC";
    ctx.textAlign = "right";
    ctx.fillText(`ZONE ${node.index} · ${node.label}`, 740, 30);

    // Left panel: HOME / ZONES
    ctx.textAlign = "center";
    ctx.fillStyle = s.homeToken;
    ctx.font = "700 16px monospace";
    ctx.fillText("ZONES SCOUTED", 142, 82);
    ctx.fillStyle = "#F8FAFC";
    ctx.font = "800 68px system-ui, sans-serif";
    ctx.fillText(`${scoreboard.visitedCount}/${scoreboard.totalSections}`, 142, 146);

    // Center panel: MATCH SYNC %
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(268, 66);
    ctx.lineTo(268, 186);
    ctx.moveTo(500, 66);
    ctx.lineTo(500, 186);
    ctx.stroke();

    ctx.fillStyle = s.ledAccent;
    ctx.font = "700 16px monospace";
    ctx.fillText("MATCH SYNC", 384, 82);
    ctx.fillStyle = s.ledMain;
    ctx.font = "800 64px system-ui, sans-serif";
    ctx.fillText(`${scoreboard.matchSync}%`, 384, 142);

    // 8 zone indicator dots under sync
    for (let i = 0; i < 8; i++) {
      const lit = i < scoreboard.visitedCount;
      ctx.fillStyle = lit ? s.ledAccent : "rgba(255,255,255,0.18)";
      ctx.beginPath();
      ctx.arc(314 + i * 20, 180, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Right panel: RALLY COUNT
    ctx.fillStyle = s.awayToken;
    ctx.font = "700 16px monospace";
    ctx.fillText("RALLY COUNT", 626, 82);
    ctx.fillStyle = "#F8FAFC";
    ctx.font = "800 68px system-ui, sans-serif";
    ctx.fillText(String(scoreboard.rallyCount).padStart(2, "0"), 626, 146);

    // Bottom ticker band
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(8, 202, 752, 46);
    ctx.strokeStyle = s.ledAccent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(8, 202);
    ctx.lineTo(760, 202);
    ctx.stroke();
    ctx.fillStyle = s.ledAccent;
    ctx.font = "700 18px monospace";
    ctx.fillText(scoreboard.statusText.slice(0, 54), 384, 226);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------- Hanging Gymnasium LED Scoreboard ----------

function ArenaJumbotron3D({
  theme,
  activeFigure,
  scoreboard,
}: {
  theme: ArenaTheme;
  activeFigure: FigureId;
  scoreboard: ScoreboardData;
}) {
  const tex = useMemo(
    () => createJumbotronTexture(theme, activeFigure, scoreboard),
    [theme, activeFigure, scoreboard]
  );

  useEffect(() => {
    return () => {
      tex.dispose();
    };
  }, [tex]);

  return (
    <group position={[0, 4.45, -8.4]}>
      {/* Twin suspension cables up to overhead truss */}
      <mesh position={[-2.6, 3.0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 5.2, 6]} />
        <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[2.6, 3.0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 5.2, 6]} />
        <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Double-sided steel enclosure so orbiting 360° behind the scoreboard stays finished */}
      <mesh position={[0, 0, -0.18]}>
        <boxGeometry args={[7.4, 2.55, 0.36]} />
        <meshStandardMaterial color="#0F141D" metalness={0.6} roughness={0.38} />
      </mesh>
      {/* Glowing LED front screen */}
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[7.08, 2.34]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      {/* Glowing LED rear screen */}
      <mesh position={[0, 0, -0.37]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[7.08, 2.34]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
}

// ---------- Seated 3D Coach on Team Bench (Both Sides Clickable!) ----------

function CoachOnBench({
  side,
  pos,
  theme,
  ballX,
  onClickCoach,
}: {
  side: "home" | "away";
  pos: [number, number, number];
  theme: ArenaTheme;
  ballX: number;
  onClickCoach?: () => void;
}) {
  const headRef = useRef<THREE.Group>(null);
  const clipArmRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const jacketColor = side === "home" ? theme.scene.homeToken : theme.scene.awayToken;
  const ringColor = hovered ? theme.scene.ledAccent : jacketColor;

  useEffect(() => {
    if (hovered) document.body.style.cursor = "pointer";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (headRef.current) {
      const targetYaw = THREE.MathUtils.clamp((ballX - pos[0]) * 0.06, -0.5, 0.5);
      headRef.current.rotation.y = THREE.MathUtils.damp(
        headRef.current.rotation.y,
        targetYaw,
        3.5,
        dt
      );
    }
    if (clipArmRef.current) {
      const nod = Math.sin(state.clock.elapsedTime * 2.1 + (side === "home" ? 0 : 2)) * 0.06;
      clipArmRef.current.rotation.x = -0.75 + nod;
    }
  });

  return (
    <group
      position={pos}
      onClick={(e) => {
        e.stopPropagation();
        onClickCoach?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Floor hover highlight ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0.2]}>
        <ringGeometry args={[0.62, hovered ? 0.85 : 0.72, 24]} />
        <meshBasicMaterial color={ringColor} transparent opacity={hovered ? 0.9 : 0.26} />
      </mesh>

      {/* Seated Legs */}
      <group position={[-0.12, 0.52, 0.08]}>
        <mesh position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.068, 0.24, 5, 8]} />
          <meshStandardMaterial color="#0F172A" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.22, 0.31]}>
          <capsuleGeometry args={[0.062, 0.26, 5, 8]} />
          <meshStandardMaterial color="#111827" roughness={0.6} />
        </mesh>
      </group>
      <group position={[0.12, 0.52, 0.08]}>
        <mesh position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.068, 0.24, 5, 8]} />
          <meshStandardMaterial color="#0F172A" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.22, 0.31]}>
          <capsuleGeometry args={[0.062, 0.26, 5, 8]} />
          <meshStandardMaterial color="#111827" roughness={0.6} />
        </mesh>
      </group>

      {/* Coach Tracksuit Jacket */}
      <mesh position={[0, 0.82, -0.02]}>
        <cylinderGeometry args={[0.21, 0.18, 0.52, 12]} />
        <meshStandardMaterial color={jacketColor} roughness={0.42} metalness={0.14} />
      </mesh>
      {/* White zipper stripe */}
      <mesh position={[0, 0.82, 0.17]}>
        <boxGeometry args={[0.04, 0.48, 0.03]} />
        <meshBasicMaterial color="#F8FAFC" />
      </mesh>

      {/* Left arm relaxed on lap / pointing */}
      <group position={[-0.24, 1.0, 0.02]} rotation={[0.4, 0, 0.22]}>
        <mesh position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.052, 0.28, 5, 8]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.4} />
        </mesh>
      </group>

      {/* Right arm holding Tactical Clipboard */}
      <group ref={clipArmRef} position={[0.24, 1.0, 0.02]} rotation={[-0.75, 0, -0.22]}>
        <mesh position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.052, 0.28, 5, 8]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.34, 0.06]} rotation={[0.45, 0, 0]}>
          <boxGeometry args={[0.2, 0.25, 0.026]} />
          <meshStandardMaterial color={theme.scene.ledAccent} roughness={0.35} />
        </mesh>
      </group>

      {/* Ball-tracking Head + Coach Headset Mic */}
      <group ref={headRef} position={[0, 1.28, -0.02]}>
        <mesh>
          <sphereGeometry args={[0.165, 14, 14]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.35} />
        </mesh>
        {/* Headset arc */}
        <mesh rotation={[0, 0, 0]}>
          <torusGeometry args={[0.17, 0.018, 6, 16, Math.PI]} />
          <meshStandardMaterial color="#0F172A" roughness={0.4} />
        </mesh>
        <mesh position={[0.165, 0, 0]}>
          <boxGeometry args={[0.05, 0.08, 0.08]} />
          <meshStandardMaterial color={theme.scene.ledAccent} roughness={0.35} />
        </mesh>
        {/* Mic boom */}
        <mesh position={[0.12, -0.05, 0.14]} rotation={[0.2, -0.5, 0]}>
          <boxGeometry args={[0.14, 0.018, 0.018]} />
          <meshBasicMaterial color={theme.scene.ledAccent} />
        </mesh>
      </group>

      {/* Invisible full-body hitbox so clicking anywhere on Coach hits reliably */}
      <mesh position={[0, 0.88, 0.05]}>
        <boxGeometry args={[1.35, 1.75, 1.05]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Clickable Coach Badge */}
      <Html position={[0, 1.88, 0]} center zIndexRange={[10, 0]}>
        <button
          type="button"
          data-coach-toggle=""
          onClick={(e) => {
            e.stopPropagation();
            onClickCoach?.();
          }}
          className="flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider shadow-md transition-transform hover:scale-110 cursor-pointer"
          style={{
            background: theme.scene.badgeBg,
            border: `1px solid ${ringColor}`,
            color: hovered ? theme.scene.ledAccent : theme.scene.badgeInk,
          }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: jacketColor }} />
          <span>COACH · {side === "home" ? "H" : "A"}</span>
        </button>
      </Html>
    </group>
  );
}

// ---------- Interactive 3D Player Pedestal & Silhouette ----------

function PlayerToken3D({
  node,
  theme,
  raised,
  active,
  action,
  actionId,
  ballX,
  onSelect,
  index,
}: {
  node: UndeadFigureNode;
  theme: ArenaTheme;
  raised: boolean;
  active: boolean;
  action: PlayerAction;
  actionId: number;
  ballX: number;
  onSelect: (id: FigureId) => void;
  index: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const isHome = node.side === "home";
  const isLight = theme.id === "light";
  const tokenColor = isHome ? theme.scene.homeToken : theme.scene.awayToken;
  const highlightColor = theme.scene.ledMain;

  // Memoize disc texture strictly by static jersey & team palette (never re-create on active toggle!)
  const discTex = useMemo(
    () =>
      createJerseyDiscTexture(
        node.jersey,
        tokenColor,
        theme.scene.ledMain
      ),
    [node.jersey, tokenColor, theme.scene.ledMain]
  );

  useEffect(() => {
    return () => {
      discTex.dispose();
    };
  }, [discTex]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (groupRef.current) {
      const targetScale = raised
        ? active
          ? 1.3
          : hovered
            ? 1.12
            : 1.0
        : 0.72;
      const s = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 8, dt);
      groupRef.current.scale.setScalar(s);

      const bob =
        raised && active
          ? Math.sin(state.clock.elapsedTime * 3.1 + index) * 0.075
          : 0;
      const targetY = raised ? bob : -0.22;
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        targetY,
        8,
        dt
      );
    }

    if (ringRef.current) {
      if (active && raised) {
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.4) * 0.14;
        ringRef.current.scale.set(pulse, pulse, 1);
      } else {
        ringRef.current.scale.set(1, 1, 1);
      }
    }
  });

  useEffect(() => {
    document.body.style.cursor = hovered && raised ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered, raised]);

  return (
    <group
      position={node.pos3d}
      onClick={(e) => {
        e.stopPropagation();
        if (raised) onSelect(node.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <circleGeometry args={[0.84, 32]} />
        <meshBasicMaterial color="#020308" transparent opacity={raised ? 0.56 : 0.25} />
      </mesh>

      {/* Court Position Zone Wedge on hover / active */}
      {raised && (active || hovered) && (
        <mesh
          rotation={[-Math.PI / 2, 0, isHome ? -0.45 : Math.PI - 0.45]}
          position={[0, 0.018, 0]}
        >
          <circleGeometry args={[1.65, 24, 0, 0.9]} />
          <meshBasicMaterial
            color={active ? highlightColor : tokenColor}
            transparent
            opacity={active ? 0.22 : 0.14}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Invisible full-body hitbox wrapping pedestal, legs, torso, arms & head */}
      <mesh position={[0, 1.18, 0]}>
        <cylinderGeometry args={[0.8, 0.8, 2.45, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Soft additive vertical spotlight column highlighting the player holding the ball */}
      {raised && active && (
        <mesh position={[0, 1.85, 0]}>
          <cylinderGeometry args={[0.82, 1.12, 3.7, 20, 1, true]} />
          <meshBasicMaterial
            color={highlightColor}
            transparent
            opacity={isLight ? 0.14 : 0.11}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Animated Floor Selection Ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[0.72, active ? 1.08 : 0.82, 40]} />
        <meshBasicMaterial
          color={active ? highlightColor : tokenColor}
          transparent
          opacity={active && raised ? 1 : hovered && raised ? 0.82 : 0.34}
        />
      </mesh>

      <group ref={groupRef}>
        {/* Pedestal Base with Jersey Number Disc & Metallic Rim */}
        <mesh position={[0, 0.075, 0]}>
          <cylinderGeometry args={[0.56, 0.64, 0.15, 28]} />
          <meshStandardMaterial
            color={active ? theme.scene.pedestalActiveBg : theme.scene.pedestalBg}
            roughness={0.34}
            metalness={isLight ? 0.22 : 0.55}
          />
        </mesh>
        <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.6, 0.66, 28]} />
          <meshStandardMaterial
            color={active ? highlightColor : tokenColor}
            roughness={0.28}
            metalness={0.75}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.154, 0]}>
          <circleGeometry args={[0.52, 28]} />
          <meshBasicMaterial map={discTex} />
        </mesh>

        {/* Sculpted Athletic Silhouette — team jersey color NEVER changes when holding the ball! */}
        <group rotation={[0, isHome ? 0 : Math.PI, 0]}>
          <AthleticSilhouette
            pose={node.pose}
            jerseyColor={tokenColor}
            trimColor="#F8FAFC"
            skinColor={isLight ? "#E2C3A8" : "#CBD5E1"}
            action={action}
            actionId={actionId}
            index={index}
            ballX={ballX}
            playerX={node.pos3d[0]}
            isHome={isHome}
          />
        </group>
      </group>

      {/* Clickable Floating Pill Badge */}
      <Html
        position={[0, raised ? (active ? 2.48 : 2.15) : 1.08, 0]}
        center
        zIndexRange={[10, 0]}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (raised) onSelect(node.id);
          }}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider shadow-lg transition-all duration-200 cursor-pointer"
          style={{
            background: theme.scene.badgeBg,
            border: `1.5px solid ${active && raised ? highlightColor : hovered && raised ? tokenColor : isLight ? "rgba(15,23,42,0.22)" : "rgba(255,255,255,0.22)"}`,
            color: active && raised ? (isLight ? "#B45309" : highlightColor) : theme.scene.badgeInk,
            transform: active && raised ? "scale(1.1)" : "scale(1)",
            boxShadow: active && raised ? `0 0 18px -2px ${highlightColor}` : undefined,
          }}
        >
          <span style={{ opacity: 0.72 }}>#{node.jersey}</span>
          <span>{node.label}</span>
        </button>
      </Html>
    </group>
  );
}

// ---------- True 3D Volleyball ----------

function Ball3D({
  theme,
  ballFlight,
  restingPos,
  hideBall,
  ballPosRef,
  ballActiveRef,
  onComplete,
}: {
  theme: ArenaTheme;
  ballFlight: BallFlight3D | null;
  restingPos: [number, number, number];
  hideBall: boolean;
  ballPosRef: React.MutableRefObject<THREE.Vector3>;
  ballActiveRef: React.MutableRefObject<boolean>;
  onComplete: (flightId: number) => void;
}) {
  const ballTex = useMemo(() => createVolleyballTexture(theme), [theme]);
  const ballRef = useRef<THREE.Mesh>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const trailRefs = useRef<Array<THREE.Mesh | null>>([]);
  const flightStartRef = useRef<{ id: number; start: number } | null>(null);
  const completedRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      ballTex.dispose();
    };
  }, [ballTex]);

  const evalArc = (t: number, f: BallFlight3D): [number, number, number] => {
    if (f.kind === "spike") {
      // Explosive vertical jump peak at attacker side, then blistering downward smash across the net!
      const peakT = 0.24;
      const peakY = f.from[1] + 2.65 + f.arcHeight * 0.48;
      if (t <= peakT) {
        const k = t / peakT;
        const x = THREE.MathUtils.lerp(f.from[0], f.from[0] + (f.to[0] - f.from[0]) * 0.14, k);
        const z = THREE.MathUtils.lerp(f.from[2], f.from[2] + (f.to[2] - f.from[2]) * 0.14, k);
        const y = THREE.MathUtils.lerp(f.from[1] + 0.9, peakY, Math.sin(k * Math.PI * 0.5));
        return [x, y, z];
      }
      const d = (t - peakT) / (1 - peakT);
      const accel = Math.pow(d, 0.88);
      const startX = f.from[0] + (f.to[0] - f.from[0]) * 0.14;
      const startZ = f.from[2] + (f.to[2] - f.from[2]) * 0.14;
      const x = THREE.MathUtils.lerp(startX, f.to[0], accel);
      const z = THREE.MathUtils.lerp(startZ, f.to[2], accel);
      const y = THREE.MathUtils.lerp(peakY, f.to[1] + 0.42, Math.pow(d, 1.08));
      return [x, y, z];
    }

    // Softened horizontal glide with floaty parabolic hangtime
    const eased =
      t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const hT = THREE.MathUtils.lerp(t, eased, 0.52);
    const x = THREE.MathUtils.lerp(f.from[0], f.to[0], hT);
    const z = THREE.MathUtils.lerp(f.from[2], f.to[2], hT);
    const baseY = THREE.MathUtils.lerp(f.from[1] + 0.65, f.to[1] + 0.65, hT);
    const y = baseY + 4 * f.arcHeight * t * (1 - t);
    return [x, y, z];
  };

  useFrame((state) => {
    if (!ballRef.current || !shadowRef.current) return;

    if (ballFlight) {
      ballActiveRef.current = true;
      if (!flightStartRef.current || flightStartRef.current.id !== ballFlight.id) {
        flightStartRef.current = { id: ballFlight.id, start: state.clock.elapsedTime };
      }

      const rawT =
        (state.clock.elapsedTime - flightStartRef.current.start) / ballFlight.duration;
      const t = Math.min(1, Math.max(0, rawT));
      const [bx, by, bz] = evalArc(t, ballFlight);

      ballPosRef.current.set(bx, by, bz);
      ballRef.current.position.set(bx, by, bz);
      const isSpike = ballFlight.kind === "spike";
      ballRef.current.rotation.x += isSpike ? 0.34 : 0.11;
      ballRef.current.rotation.z -= isSpike ? 0.22 : 0.08;

      shadowRef.current.position.set(bx, 0.025, bz);
      shadowRef.current.scale.setScalar(
        THREE.MathUtils.clamp(1.15 - by * 0.13, 0.3, 1.05)
      );

      trailRefs.current.forEach((mesh, i) => {
        if (!mesh) return;
        const lagT = Math.max(0, t - (i + 1) * (isSpike ? 0.052 : 0.042));
        const [tx, ty, tz] = evalArc(lagT, ballFlight);
        mesh.position.set(tx, ty, tz);
        mesh.scale.setScalar(isSpike ? 1.38 : 1.0);
        mesh.visible = !hideBall && t > (i + 1) * 0.028;
      });

      if (t >= 1 && completedRef.current !== ballFlight.id) {
        completedRef.current = ballFlight.id;
        onComplete(ballFlight.id);
      }
    } else {
      ballActiveRef.current = false;
      const hover = Math.sin(state.clock.elapsedTime * 3.2) * 0.12;
      const rx = restingPos[0];
      const ry = Math.max(0.55, restingPos[1] + 1.85) + hover;
      const rz = restingPos[2];
      ballPosRef.current.set(rx, ry, rz);
      ballRef.current.position.set(rx, ry, rz);
      ballRef.current.rotation.y += 0.015;

      shadowRef.current.position.set(rx, 0.025, rz);
      shadowRef.current.scale.setScalar(0.65);

      trailRefs.current.forEach((mesh) => {
        if (mesh) mesh.visible = false;
      });
    }
  });

  const arcLineObj = useMemo(() => {
    if (!ballFlight) return null;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 28; i++) {
      const [x, y, z] = evalArc(i / 28, ballFlight);
      pts.push(new THREE.Vector3(x, y, z));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color:
        ballFlight.kind === "oob"
          ? "#EF4444"
          : ballFlight.kind === "spike"
            ? "#FF6E1A"
            : theme.scene.ledMain,
      transparent: true,
      opacity: ballFlight.kind === "spike" ? 0.62 : 0.34,
    });
    return new THREE.Line(geo, mat);
  }, [ballFlight, theme.scene.ledMain]);

  useEffect(() => {
    return () => {
      if (arcLineObj) {
        arcLineObj.geometry.dispose();
        (arcLineObj.material as THREE.Material).dispose();
      }
    };
  }, [arcLineObj]);

  return (
    <group>
      <mesh
        ref={shadowRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[restingPos[0], 0.025, restingPos[2]]}
        visible={!hideBall}
      >
        <circleGeometry args={[0.36, 20]} />
        <meshBasicMaterial color="#020308" transparent opacity={0.48} />
      </mesh>

      {!hideBall && arcLineObj && <primitive object={arcLineObj} />}

      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={`trail-${i}`}
          ref={(el) => {
            trailRefs.current[i] = el;
          }}
          visible={false}
        >
          <sphereGeometry args={[0.17 - i * 0.026, 10, 10]} />
          <meshBasicMaterial
            color={
              ballFlight?.kind === "oob"
                ? "#EF4444"
                : ballFlight?.kind === "spike"
                  ? i % 2 === 0
                    ? "#FF5B26"
                    : "#FFC414"
                  : i % 2 === 0
                    ? theme.scene.ballStripe1
                    : theme.scene.ballStripe2
            }
            transparent
            opacity={ballFlight?.kind === "spike" ? 0.5 - i * 0.08 : 0.28 - i * 0.05}
            depthWrite={false}
          />
        </mesh>
      ))}

      <mesh ref={ballRef} visible={!hideBall}>
        <sphereGeometry args={[0.3, 28, 28]} />
        <meshStandardMaterial map={ballTex} roughness={0.28} metalness={0.08} />
      </mesh>
    </group>
  );
}

// ---------- Expanding Shockwave Ring ----------

function ShockwaveRing3D({
  theme,
  shockwave,
}: {
  theme: ArenaTheme;
  shockwave: StadiumCourt3DProps["shockwave"];
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const startRef = useRef<{ id: number; start: number } | null>(null);

  useFrame((state) => {
    if (!shockwave || !ringRef.current || !matRef.current) return;
    if (!startRef.current || startRef.current.id !== shockwave.id) {
      startRef.current = { id: shockwave.id, start: state.clock.elapsedTime };
    }
    const t = Math.min(1, (state.clock.elapsedTime - startRef.current.start) / 0.92);
    const easedT = 1 - Math.pow(1 - t, 3);
    const maxScale = shockwave.kind === "spike" ? 3.5 : shockwave.kind === "ace" ? 3.2 : 2.5;
    const scale = 0.55 + easedT * maxScale;
    ringRef.current.scale.set(scale, scale, 1);
    matRef.current.opacity = (1 - easedT) * (shockwave.kind === "spike" ? 0.72 : 0.48);
  });

  if (!shockwave) return null;

  const color =
    shockwave.kind === "oob"
      ? "#EF4444"
      : shockwave.kind === "ace"
        ? "#10B981"
        : shockwave.kind === "spike"
          ? "#FF6E1A"
          : theme.scene.ledMain;

  return (
    <mesh
      ref={ringRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[shockwave.pos[0], 0.04, shockwave.pos[2]]}
    >
      <ringGeometry args={[0.84, 0.93, 40]} />
      <meshBasicMaterial ref={matRef} color={color} transparent opacity={0.44} depthWrite={false} />
    </mesh>
  );
}

// ---------- Strict Inner-Stadium Camera Containment Bounds ----------

function clampCameraInsideStadium(
  cam: THREE.Camera,
  target: THREE.Vector3
) {
  // Clamp orbit pivot target tightly around the court core
  target.x = THREE.MathUtils.clamp(target.x, -5.2, 5.2);
  target.z = THREE.MathUtils.clamp(target.z, -3.2, 3.2);
  target.y = THREE.MathUtils.clamp(target.y, -1.2, 2.2);

  // Keep camera strictly inside walls (x: ±23.2, z: ±21.2) and under roof (y: 18.4)
  cam.position.x = THREE.MathUtils.clamp(cam.position.x, -16.8, 16.8);
  cam.position.z = THREE.MathUtils.clamp(cam.position.z, -14.2, 18.0);

  // Raise floor clearance smoothly as camera floats outward above rising bleachers/audience
  const xRatio = THREE.MathUtils.clamp((Math.abs(cam.position.x) - 10.5) / 6.3, 0, 1);
  const zRatio = THREE.MathUtils.clamp((Math.abs(cam.position.z) - 8.2) / 9.8, 0, 1);
  const minClearY = 2.4 + Math.max(xRatio, zRatio) * 3.6;

  cam.position.y = THREE.MathUtils.clamp(cam.position.y, minClearY, 16.2);
}

// ---------- Unified Broadcast + Constrained Click-and-Drag Orbit Camera ----------

function CameraRig({
  isAwakened,
  activeFigure,
  cameraResetKey,
  shockwave,
  onUserOrbitStart,
  projectorRef,
}: {
  isAwakened: boolean;
  activeFigure: FigureId;
  cameraResetKey: number;
  shockwave: StadiumCourt3DProps["shockwave"];
  onUserOrbitStart?: () => void;
  projectorRef: React.MutableRefObject<Project3DToScreenFn | null>;
}) {
  const { camera, gl, pointer, size } = useThree();
  const targetLookRef = useRef(new THREE.Vector3(0, 0.9, -0.8));
  const desiredLookRef = useRef(new THREE.Vector3(0, 0.9, -0.8));
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const userOrbitingRef = useRef(false);
  const shakeRef = useRef<{ id: number; amp: number }>({ id: -1, amp: 0 });

  // Release manual drag override smoothly whenever user switches chapter / replays serve
  useEffect(() => {
    userOrbitingRef.current = false;
  }, [activeFigure, isAwakened, cameraResetKey]);

  useEffect(() => {
    projectorRef.current = (worldPos: [number, number, number]) => {
      const v = new THREE.Vector3(worldPos[0], worldPos[1] + 1.35, worldPos[2]);
      v.project(camera);
      const rect = gl.domElement.getBoundingClientRect();
      return {
        x: rect.left + (v.x * 0.5 + 0.5) * rect.width,
        y: rect.top + (-v.y * 0.5 + 0.5) * rect.height,
      };
    };
    return () => {
      projectorRef.current = null;
    };
  }, [camera, gl, projectorRef]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const isDesktop = size.width >= 1024;
    const node = UNDEAD_FIGURES[activeFigure];
    const targetLook = targetLookRef.current;
    const desiredLook = desiredLookRef.current;
    const cam = state.camera;

    // Trigger subtle stadium tremor on explosive spike / ace smash!
    if (
      shockwave &&
      shakeRef.current.id !== shockwave.id &&
      (shockwave.kind === "spike" || shockwave.kind === "ace")
    ) {
      shakeRef.current = {
        id: shockwave.id,
        amp: shockwave.kind === "spike" ? 0.24 : 0.16,
      };
    }
    shakeRef.current.amp = THREE.MathUtils.damp(shakeRef.current.amp, 0, 11, dt);
    const shakeX =
      shakeRef.current.amp > 0.005
        ? Math.sin(state.clock.elapsedTime * 68) * shakeRef.current.amp
        : 0;
    const shakeY =
      shakeRef.current.amp > 0.005
        ? Math.cos(state.clock.elapsedTime * 54) * shakeRef.current.amp * 0.7
        : 0;

    // When the user clicks & drags (or zooms), let OrbitControls own the camera within strict stadium bounds!
    if (userOrbitingRef.current) {
      if (controlsRef.current) {
        clampCameraInsideStadium(cam, controlsRef.current.target);
        targetLook.copy(controlsRef.current.target);
      }
      return;
    }

    let tx = 0;
    let ty = 9.0;
    let tz = 16.5;

    if (!isAwakened) {
      const driftX = Math.sin(state.clock.elapsedTime * 0.32) * 1.6;
      const driftY = Math.cos(state.clock.elapsedTime * 0.25) * 0.3;
      tx = driftX + pointer.x * 0.9;
      ty = 7.6 + driftY + pointer.y * 0.28;
      tz = isDesktop ? 17.6 : 18.0;
      desiredLook.set(0, 0.9, -0.8);
    } else {
      const [cx, cy, cz] = node.cameraPos;
      const [lx, ly, lz] = node.cameraLook;
      const distScale = isDesktop ? 1 : 1.24;

      tx = cx * distScale + pointer.x * 0.65;
      ty = cy + pointer.y * 0.25;
      tz = cz * distScale;
      desiredLook.set(lx, ly - 1.15, lz);
    }

    cam.position.set(
      THREE.MathUtils.damp(cam.position.x, tx, 2.0, dt) + shakeX,
      THREE.MathUtils.damp(cam.position.y, ty, 2.0, dt) + shakeY,
      THREE.MathUtils.damp(cam.position.z, tz, 2.0, dt)
    );

    targetLook.set(
      THREE.MathUtils.damp(targetLook.x, desiredLook.x, 2.25, dt),
      THREE.MathUtils.damp(targetLook.y, desiredLook.y, 2.25, dt),
      THREE.MathUtils.damp(targetLook.z, desiredLook.z, 2.25, dt)
    );

    clampCameraInsideStadium(cam, targetLook);

    // Keep OrbitControls target synced so grabbing & dragging starts cleanly with zero jump!
    if (controlsRef.current) {
      controlsRef.current.target.copy(targetLook);
    }
    cam.lookAt(targetLook);
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled
      enableDamping
      dampingFactor={0.055}
      enablePan={false}
      enableZoom
      rotateSpeed={0.52}
      zoomSpeed={0.28}
      maxPolarAngle={Math.PI / 2 - 0.16}
      minPolarAngle={0.32}
      minDistance={8}
      maxDistance={21}
      onStart={() => {
        userOrbitingRef.current = true;
        onUserOrbitStart?.();
      }}
    />
  );
}

class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center p-6 text-center font-mono text-xs opacity-70">
          3D WebGL unavailable — use the bottom dock to explore all 8 chapters.
        </div>
      );
    }
    return this.props.children;
  }
}

// ---------- Smooth Dynamic Arena Lighting (brighter when no popup is open) ----------

function DynamicLighting({
  theme,
  brightShowcase,
}: {
  theme: ArenaTheme;
  brightShowcase: boolean;
}) {
  const ambRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const dirRef = useRef<THREE.DirectionalLight>(null);
  const rimLRef = useRef<THREE.PointLight>(null);
  const rimRRef = useRef<THREE.PointLight>(null);

  const isLight = theme.id === "light";

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const tAmb = isLight ? (brightShowcase ? 0.58 : 0.44) : brightShowcase ? 1.18 : 0.82;
    const tHemi = isLight ? (brightShowcase ? 0.52 : 0.38) : brightShowcase ? 0.92 : 0.62;
    const tDir = isLight ? (brightShowcase ? 1.05 : 0.78) : brightShowcase ? 2.15 : 1.48;
    const tRim = isLight ? (brightShowcase ? 11 : 7) : brightShowcase ? 58 : 36;

    if (ambRef.current) {
      ambRef.current.intensity = THREE.MathUtils.damp(ambRef.current.intensity, tAmb, 4, dt);
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.damp(hemiRef.current.intensity, tHemi, 4, dt);
    }
    if (dirRef.current) {
      dirRef.current.intensity = THREE.MathUtils.damp(dirRef.current.intensity, tDir, 4, dt);
    }
    if (rimLRef.current) {
      rimLRef.current.intensity = THREE.MathUtils.damp(rimLRef.current.intensity, tRim, 4, dt);
    }
    if (rimRRef.current) {
      rimRRef.current.intensity = THREE.MathUtils.damp(rimRRef.current.intensity, tRim, 4, dt);
    }
  });

  return (
    <>
      <ambientLight ref={ambRef} intensity={isLight ? 0.58 : 1.18} color={isLight ? "#DCE4EE" : "#E8EFFA"} />
      <hemisphereLight
        ref={hemiRef}
        args={[isLight ? "#DDE6F0" : "#F8FAFC", isLight ? "#5B6E87" : "#0B162C", isLight ? 0.52 : 0.92]}
      />
      <directionalLight ref={dirRef} position={[10, 19, 12]} intensity={isLight ? 1.05 : 2.15} color={isLight ? "#F0F4F8" : "#FFFFFF"} />
      <pointLight
        ref={rimLRef}
        position={[-10.5, 6.5, 4.5]}
        intensity={isLight ? 11 : 58}
        distance={32}
        color={theme.scene.rimLeft}
      />
      <pointLight
        ref={rimRRef}
        position={[10.5, 6.5, -4.5]}
        intensity={isLight ? 11 : 58}
        distance={32}
        color={theme.scene.rimRight}
      />
    </>
  );
}

export const StadiumCourt3D = React.memo(function StadiumCourt3D(
  props: StadiumCourt3DProps
) {
  const theme = ARENA_THEMES[props.themeId];
  const liveBallPosRef = useRef(new THREE.Vector3(...props.restingBallPos));
  const liveBallActiveRef = useRef(false);
  const currentBallX = props.ballFlight
    ? (props.ballFlight.from[0] + props.ballFlight.to[0]) * 0.5
    : props.restingBallPos[0];

  return (
    <CanvasErrorBoundary>
      <div
        className="fixed inset-0 z-0 h-screen w-screen"
        style={{ backgroundColor: theme.scene.bg }}
      >
        <Canvas
          camera={{ position: [0, 7.6, 17.8], fov: 42, near: 0.1, far: 100 }}
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
          }}
        >
          <color attach="background" args={[theme.scene.bg]} />
          <fog attach="fog" args={[theme.scene.bg, theme.id === "light" ? 30 : 26, 68]} />

          <DynamicLighting
            theme={theme}
            brightShowcase={props.brightShowcase ?? true}
          />

          <StadiumStructure
            theme={theme}
            ballFlight={props.ballFlight}
            ballPosRef={liveBallPosRef}
            ballActiveRef={liveBallActiveRef}
            crowdExcitement={props.crowdExcitement}
          />

          <ArenaJumbotron3D
            theme={theme}
            activeFigure={props.activeFigure}
            scoreboard={props.scoreboard}
          />

          <RefereeOnChair
            theme={theme}
            ballX={currentBallX}
            refSignal={props.refSignal}
            onClickReferee={props.onClickReferee}
          />

          {/* Both Team Coaches seated on Home & Away Benches flanking the Referee */}
          <CoachOnBench
            side="home"
            pos={[-4.45, 0, -5.52]}
            theme={theme}
            ballX={currentBallX}
            onClickCoach={props.onClickCoach}
          />
          <CoachOnBench
            side="away"
            pos={[4.45, 0, -5.52]}
            theme={theme}
            ballX={currentBallX}
            onClickCoach={props.onClickCoach}
          />

          {FIGURE_ORDER.map((id, idx) => {
            const node = UNDEAD_FIGURES[id];
            const f = props.ballFlight;
            let action: PlayerAction = "idle";
            if (f) {
              if (
                Math.hypot(f.from[0] - node.pos3d[0], f.from[2] - node.pos3d[2]) < 0.85
              ) {
                action = f.kind === "spike" ? "spike" : "hit";
              } else if (
                Math.hypot(f.to[0] - node.pos3d[0], f.to[2] - node.pos3d[2]) < 0.85
              ) {
                action = f.kind === "spike" ? "dig" : "receive";
              }
            }

            return (
              <PlayerToken3D
                key={id}
                node={node}
                theme={theme}
                raised={props.figuresRaised}
                active={props.isAwakened && props.activeFigure === id}
                action={action}
                actionId={f?.id ?? -1}
                ballX={currentBallX}
                onSelect={props.onSelectFigure}
                index={idx}
              />
            );
          })}

          {!props.figuresRaised && (
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[
                COURT_3D_POINTS.serveOrigin[0],
                0.03,
                COURT_3D_POINTS.serveOrigin[2],
              ]}
            >
              <ringGeometry args={[0.52, 0.72, 32]} />
              <meshBasicMaterial color={theme.scene.ledAccent} transparent opacity={0.85} />
            </mesh>
          )}

          <Ball3D
            theme={theme}
            ballFlight={props.ballFlight}
            restingPos={props.restingBallPos}
            hideBall={Boolean(props.hideBall)}
            ballPosRef={liveBallPosRef}
            ballActiveRef={liveBallActiveRef}
            onComplete={props.onBallFlightComplete}
          />

          <ShockwaveRing3D theme={theme} shockwave={props.shockwave} />

          <CameraRig
            isAwakened={props.isAwakened}
            activeFigure={props.activeFigure}
            cameraResetKey={props.cameraResetKey ?? 0}
            shockwave={props.shockwave}
            onUserOrbitStart={props.onUserOrbitStart}
            projectorRef={props.projectorRef}
          />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
});
