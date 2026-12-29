"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  tiltDeg?: number;
  role?: string;
  tabIndex?: number;
}

export function SpotlightCard({
  children,
  className = "",
  onClick,
  tiltDeg = 3.5,
  role,
  tabIndex,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const [hovered, setHovered] = useState(false);

  const smoothX = useSpring(mx, { stiffness: 280, damping: 28 });
  const smoothY = useSpring(my, { stiffness: 280, damping: 28 });

  // Perfectly flat (0deg) while resting/reading; subtle 3D tilt strictly on hover!
  const rotateY = useTransform(smoothX, [0, 1], [-tiltDeg, tiltDeg]);
  const rotateX = useTransform(smoothY, [0, 1], [tiltDeg, -tiltDeg]);
  const glowBg = useTransform(
    [smoothX, smoothY],
    ([lx, ly]: number[]) =>
      `radial-gradient(280px circle at ${(lx * 100).toFixed(1)}% ${(ly * 100).toFixed(1)}%, var(--accent-soft), transparent 72%)`
  );

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    setHovered(false);
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <div style={{ perspective: 950 }} className="h-full">
      <motion.div
        ref={cardRef}
        role={role}
        tabIndex={tabIndex}
        onClick={onClick}
        onKeyDown={(e) => {
          if (onClick && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onClick();
          }
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        initial={false}
        animate={{ y: hovered ? -4 : 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 26 }}
        style={{
          rotateX: hovered ? rotateX : 0,
          rotateY: hovered ? rotateY : 0,
          transformStyle: "preserve-3d",
        }}
        className={`flow-glass relative flex h-full flex-col overflow-hidden rounded-2xl will-change-transform ${
          onClick ? "cursor-pointer" : ""
        } ${className}`}
      >
        <motion.div
          aria-hidden="true"
          style={{ background: glowBg, opacity: hovered ? 1 : 0 }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        />
        <div className="relative z-10 flex h-full flex-col">{children}</div>
      </motion.div>
    </div>
  );
}
