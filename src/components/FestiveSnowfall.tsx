"use client";

import React from "react";

interface FestiveSnowfallProps {
  enabled: boolean;
}

const FLAKES = [
  { left: "4%", size: 6, dur: 11, delay: 0, gold: false },
  { left: "11%", size: 9, dur: 15, delay: 2, gold: true },
  { left: "19%", size: 5, dur: 10, delay: 4, gold: false },
  { left: "27%", size: 8, dur: 14, delay: 1, gold: false },
  { left: "35%", size: 6, dur: 12, delay: 5, gold: true },
  { left: "43%", size: 10, dur: 16, delay: 3, gold: false },
  { left: "51%", size: 5, dur: 11, delay: 6, gold: false },
  { left: "59%", size: 8, dur: 13, delay: 0.5, gold: true },
  { left: "67%", size: 6, dur: 12, delay: 2.5, gold: false },
  { left: "75%", size: 9, dur: 15, delay: 4.5, gold: false },
  { left: "83%", size: 5, dur: 10, delay: 1.5, gold: true },
  { left: "91%", size: 8, dur: 14, delay: 3.5, gold: false },
  { left: "96%", size: 6, dur: 12, delay: 5.5, gold: false },
  { left: "15%", size: 7, dur: 13, delay: 7, gold: false },
  { left: "48%", size: 7, dur: 15, delay: 8, gold: true },
  { left: "79%", size: 7, dur: 11, delay: 6.5, gold: false },
];

export default function FestiveSnowfall({ enabled }: FestiveSnowfallProps) {
  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="nura-snow-flake absolute -top-4 rounded-full"
          style={{
            left: f.left,
            width: `${f.size}px`,
            height: `${f.size}px`,
            background: f.gold
              ? "radial-gradient(circle, #FFE28A 0%, #F8B500 60%, transparent 100%)"
              : "radial-gradient(circle, #FFFFFF 0%, #B8E0D2 65%, transparent 100%)",
            boxShadow: f.gold
              ? "0 0 10px rgba(248, 181, 0, 0.55)"
              : "0 0 8px rgba(107, 191, 156, 0.45)",
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
