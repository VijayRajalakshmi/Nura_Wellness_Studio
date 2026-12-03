"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX, Wind } from "lucide-react";
import { BreathPattern } from "@/data/poses";
import { speakText, stopSpeaking } from "@/utils/voice";

interface BreathTimerProps {
  pattern: BreathPattern;
  poseDuration: number;
  onCompleteSession?: () => void;
}

export default function BreathTimer({
  pattern,
  poseDuration,
  onCompleteSession,
}: BreathTimerProps) {
  const [running, setRunning] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const lastSpokenPhaseRef = useRef<string | null>(null);

  useEffect(() => {
    setElapsed(0);
    setRunning(false);
    lastSpokenPhaseRef.current = null;
    stopSpeaking();
  }, [pattern.label, poseDuration]);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= poseDuration) {
          setRunning(false);
          if (voiceEnabled) {
            speakText("Gently release the posture and relax.", { rate: 0.88 });
          }
          onCompleteSession?.();
          return poseDuration;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [running, poseDuration, onCompleteSession, voiceEnabled]);

  const cycleTotal = pattern.inhale + pattern.hold + pattern.exhale;
  const cyclePos = elapsed % cycleTotal;

  let phase: "Inhale" | "Hold" | "Exhale" = "Inhale";
  let phaseRemaining = pattern.inhale - cyclePos;
  let scale = 1;

  if (cyclePos < pattern.inhale) {
    phase = "Inhale";
    phaseRemaining = pattern.inhale - cyclePos;
    scale = 0.85 + 0.3 * ((cyclePos + 1) / pattern.inhale);
  } else if (cyclePos < pattern.inhale + pattern.hold) {
    phase = "Hold";
    phaseRemaining = pattern.inhale + pattern.hold - cyclePos;
    scale = 1.15;
  } else {
    phase = "Exhale";
    const exPos = cyclePos - pattern.inhale - pattern.hold;
    phaseRemaining = pattern.exhale - exPos;
    scale = 1.15 - 0.3 * ((exPos + 1) / pattern.exhale);
  }

  useEffect(() => {
    if (!running || !voiceEnabled) return;
    const cycleKey = `${Math.floor(elapsed / cycleTotal)}-${phase}`;
    if (lastSpokenPhaseRef.current === cycleKey) return;
    lastSpokenPhaseRef.current = cycleKey;

    if (phase === "Inhale") {
      speakText("Inhale slowly", { rate: 0.85 });
    } else if (phase === "Hold") {
      speakText("Hold gently", { rate: 0.85 });
    } else {
      speakText("Exhale softly", { rate: 0.85 });
    }
  }, [running, voiceEnabled, phase, elapsed, cycleTotal]);

  const remainingTotal = Math.max(0, poseDuration - elapsed);

  return (
    <div className="rounded-2xl border border-[#DCEAE4] bg-[#F4FAF7] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2C4A3F]">
          <Wind className="h-4 w-4 text-[#4EA984]" />
          <span>{pattern.label}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (voiceEnabled) stopSpeaking();
              setVoiceEnabled((v) => !v);
            }}
            title={voiceEnabled ? "Mute voice breath cues" : "Enable voice breath cues"}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
              voiceEnabled
                ? "bg-[#E8F4EF] text-[#1F3D34]"
                : "bg-white text-[#4A5F58]"
            }`}
          >
            {voiceEnabled ? (
              <>
                <Volume2 className="h-3 w-3 text-[#4EA984]" /> Voice On
              </>
            ) : (
              <>
                <VolumeX className="h-3 w-3" /> Muted
              </>
            )}
          </button>
          <span className="text-xs font-medium text-[#4A5F58]">
            {remainingTotal}s left
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative flex h-14 w-14 items-center justify-center">
            <div
              className="absolute inset-0 rounded-full bg-[#E8F4EF] transition-transform duration-1000 ease-in-out"
              style={{ transform: `scale(${running ? scale : 0.95})` }}
            />
            <div className="relative z-10 text-center">
              <div className="text-sm font-bold text-[#1F3D34]">
                {running ? phaseRemaining : pattern.inhale}s
              </div>
            </div>
          </div>
          <div>
            <div className="text-sm font-semibold text-[#1F3D34]">
              {running ? phase : "Ready to Breathe"}
            </div>
            <p className="text-xs text-[#4A5F58]">
              Inhale {pattern.inhale}s · Hold {pattern.hold}s · Exhale{" "}
              {pattern.exhale}s
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (running) stopSpeaking();
              setRunning((r) => !r);
            }}
            className="nura-gradient inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-white transition"
          >
            {running ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                Start
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setRunning(false);
              setElapsed(0);
              lastSpokenPhaseRef.current = null;
            }}
            aria-label="Reset breath timer"
            className="rounded-full border border-[#DCEAE4] bg-white p-2 text-[#4A5F58] transition hover:text-[#1F3D34]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#DCEAE4]">
        <div
          className="nura-gradient h-full rounded-full transition-all duration-500"
          style={{ width: `${(elapsed / poseDuration) * 100}%` }}
        />
      </div>
    </div>
  );
}
