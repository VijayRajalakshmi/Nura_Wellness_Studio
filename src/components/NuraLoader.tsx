"use client";

import React, { useEffect, useState } from "react";

interface NuraLoaderProps {
  /** If true, renders as a brief full-screen initial splash loader */
  splash?: boolean;
  label?: string;
}

export default function NuraLoader({
  splash = false,
  label = "Aligning your 3D Wellness Sanctuary...",
}: NuraLoaderProps) {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!splash) return;
    const t1 = setTimeout(() => setFading(true), 1050);
    const t2 = setTimeout(() => setVisible(false), 1450);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [splash]);

  if (splash && !visible) return null;

  const core = (
    <div className="flex flex-col items-center justify-center text-center">
      {/* Unique Breathing Lotus & Dual Orbiting Prana Rings */}
      <div className="relative flex h-24 w-24 items-center justify-center">
        {/* Outer Orbiting Mint Ring */}
        <div className="nura-orbit-slow absolute inset-0 rounded-full border-2 border-dashed border-[#6BBF9C]/55" />
        {/* Inner Counter-Orbiting Gold-Mint Ring */}
        <div className="nura-orbit-reverse absolute inset-2.5 rounded-full border-2 border-transparent border-t-[#4EA984] border-r-[#F8B500]" />
        {/* Soft Breathing Aura */}
        <div className="nura-lotus-pulse absolute inset-4 rounded-full bg-gradient-to-br from-[#6BBF9C]/30 to-[#F8B500]/20 blur-md" />

        {/* Sacred Lotus SVG */}
        <svg
          viewBox="0 0 64 64"
          className="nura-lotus-pulse relative z-10 h-11 w-11"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M32 10C37 20 40 29 32 42C24 29 27 20 32 10Z"
            fill="url(#nuraLotusCenter)"
          />
          <path
            d="M32 42C22 36 16 26 16 17C24 21 29 30 32 42Z"
            fill="#6BBF9C"
            fillOpacity="0.82"
          />
          <path
            d="M32 42C42 36 48 26 48 17C40 21 35 30 32 42Z"
            fill="#6BBF9C"
            fillOpacity="0.82"
          />
          <path
            d="M32 44C20 43 11 37 8 29C17 30 25 35 32 44Z"
            fill="#4EA984"
            fillOpacity="0.65"
          />
          <path
            d="M32 44C44 43 53 37 56 29C47 30 39 35 32 44Z"
            fill="#4EA984"
            fillOpacity="0.65"
          />
          <circle cx="32" cy="49" r="3" fill="#F8B500" />
          <defs>
            <linearGradient
              id="nuraLotusCenter"
              x1="32"
              y1="10"
              x2="32"
              y2="42"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#B8E0D2" />
              <stop offset="1" stopColor="#4EA984" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="mt-4 text-sm font-bold tracking-tight text-[#1F3D34] dark:text-[#E8F5EF]">
        Nura Wellness Studio
      </div>
      <p className="mt-1 text-[11px] font-medium text-[#4A5F58]">{label}</p>
    </div>
  );

  if (!splash) {
    return (
      <div className="flex h-full min-h-[380px] w-full items-center justify-center rounded-3xl bg-[#F4FAF7]">
        {core}
      </div>
    );
  }

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#0B1813] transition-opacity duration-400 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative flex h-28 w-28 items-center justify-center">
          <div className="nura-orbit-slow absolute inset-0 rounded-full border-2 border-dashed border-[#6BBF9C]/50" />
          <div className="nura-orbit-reverse absolute inset-3 rounded-full border-2 border-transparent border-t-[#6BBF9C] border-r-[#F8B500]" />
          <div className="nura-lotus-pulse absolute inset-5 rounded-full bg-[#4EA984]/30 blur-lg" />
          <svg
            viewBox="0 0 64 64"
            className="nura-lotus-pulse relative z-10 h-12 w-12"
            fill="none"
          >
            <path
              d="M32 10C37 20 40 29 32 42C24 29 27 20 32 10Z"
              fill="#B8E0D2"
            />
            <path
              d="M32 42C22 36 16 26 16 17C24 21 29 30 32 42Z"
              fill="#6BBF9C"
              fillOpacity="0.88"
            />
            <path
              d="M32 42C42 36 48 26 48 17C40 21 35 30 32 42Z"
              fill="#6BBF9C"
              fillOpacity="0.88"
            />
            <path
              d="M32 44C20 43 11 37 8 29C17 30 25 35 32 44Z"
              fill="#4EA984"
              fillOpacity="0.7"
            />
            <path
              d="M32 44C44 43 53 37 56 29C47 30 39 35 32 44Z"
              fill="#4EA984"
              fillOpacity="0.7"
            />
            <circle cx="32" cy="49" r="3.2" fill="#F8B500" />
          </svg>
        </div>

        <div className="mt-5 text-lg font-bold tracking-tight text-white">
          Nura Wellness Studio
        </div>
        <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-[#B8E0D2]">
          <span>❄</span> Holiday Season · AI &amp; 3D Sanctuary
        </div>
      </div>
    </div>
  );
}
