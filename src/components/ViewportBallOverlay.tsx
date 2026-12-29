"use client";

import { useEffect } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";

export interface ViewportBallFlight {
  id: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
  duration: number;
  arcLift?: number;
}

function getViewportControlPoint(
  p0: { x: number; y: number },
  p2: { x: number; y: number },
  arcLift?: number
) {
  const dist = Math.hypot(p2.x - p0.x, p2.y - p0.y);
  const cx = (p0.x + p2.x) / 2;
  const lift = arcLift ?? Math.max(85, dist * 0.28);
  const cy = Math.min(p0.y, p2.y) - lift;
  return { x: cx, y: Math.max(24, cy) };
}

function evalBezier(
  t: number,
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number }
) {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

function VolleyballGlyph({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="18" fill="#F8FAFC" stroke="#0B0C10" strokeWidth="2" />
      <path d="M 3 16 C 12 10, 28 10, 37 16" stroke="var(--accent)" strokeWidth="4.4" strokeLinecap="round" />
      <path d="M 7 32 C 13 21, 21 15, 29 5" stroke="var(--accent-2)" strokeWidth="3.8" strokeLinecap="round" />
      <path d="M 33 32 C 25 22, 16 20, 4 22" stroke="#0B0C10" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="20" cy="20" r="18" stroke="#0B0C10" strokeWidth="1.8" />
    </svg>
  );
}

function ActiveViewportBall({ flight }: { flight: ViewportBallFlight }) {
  const progress = useMotionValue(0);
  const p1 = getViewportControlPoint(flight.from, flight.to, flight.arcLift);

  const x = useTransform(progress, (t) => evalBezier(t, flight.from, p1, flight.to).x - 20);
  const y = useTransform(progress, (t) => evalBezier(t, flight.from, p1, flight.to).y - 20);
  const rotate = useTransform(progress, (t) => t * 440);

  const t1x = useTransform(progress, (t) => evalBezier(Math.max(0, t - 0.06), flight.from, p1, flight.to).x - 10);
  const t1y = useTransform(progress, (t) => evalBezier(Math.max(0, t - 0.06), flight.from, p1, flight.to).y - 10);
  const t2x = useTransform(progress, (t) => evalBezier(Math.max(0, t - 0.12), flight.from, p1, flight.to).x - 7);
  const t2y = useTransform(progress, (t) => evalBezier(Math.max(0, t - 0.12), flight.from, p1, flight.to).y - 7);

  useEffect(() => {
    progress.set(0);
    const controls = animate(progress, 1, {
      duration: flight.duration,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [flight, progress]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
    >
      <motion.span
        style={{ x: t2x, y: t2y, backgroundColor: "var(--accent-2)", opacity: 0.38 }}
        className="absolute top-0 left-0 h-3.5 w-3.5 rounded-full will-change-transform"
      />
      <motion.span
        style={{ x: t1x, y: t1y, backgroundColor: "var(--accent)", opacity: 0.55 }}
        className="absolute top-0 left-0 h-5 w-5 rounded-full will-change-transform"
      />
      <motion.div
        style={{ x, y, rotate }}
        className="absolute top-0 left-0 will-change-transform"
      >
        <VolleyballGlyph className="w-10 h-10 drop-shadow-[0_6px_14px_rgba(0,0,0,0.5)]" />
      </motion.div>
    </div>
  );
}

export function ViewportBallOverlay({
  flight,
}: {
  flight: ViewportBallFlight | null;
}) {
  if (!flight) return null;
  return <ActiveViewportBall key={flight.id} flight={flight} />;
}
