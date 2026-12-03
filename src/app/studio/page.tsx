"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Activity,
  Camera,
  Check,
  ChevronRight,
  Compass,
  Grid3X3,
  Heart,
  Leaf,
  Lock,
  Play,
  RotateCw,
  Search,
  ShieldAlert,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  YOGA_POSES,
  YOGA_ROUTINES,
  YogaPose,
  YogaRoutine,
} from "@/data/poses";
import { useSubscription } from "@/context/SubscriptionContext";
import type { CameraPreset, ModelMode } from "@/components/YogaScene3D";
import SketchfabViewer from "@/components/SketchfabViewer";
import BreathTimer from "@/components/BreathTimer";
import NuraLoader from "@/components/NuraLoader";
import { speakText, stopSpeaking } from "@/utils/voice";

const YogaScene3D = dynamic(() => import("@/components/YogaScene3D"), {
  ssr: false,
  loading: () => <NuraLoader label="Preparing your 3D Yoga Studio..." />,
});

const CATEGORIES = [
  "All",
  "Standing",
  "Seated",
  "Backbend",
  "Forward Fold",
  "Twist",
  "Balance",
  "Core & Spine",
  "Restorative",
  "Inversion",
  "Pranayama",
] as const;

export default function StudioPage() {
  const {
    hasAccess,
    favorites,
    toggleFavorite,
    addPracticeMinutes,
    openCheckout,
    pendingPoseId,
    setPendingPoseId,
    pendingRoutine,
    setPendingRoutine,
  } = useSubscription();

  const [selectedPoseId, setSelectedPoseId] = useState<string>("bhujangasana");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [scopeFilter, setScopeFilter] = useState<
    "all" | "essential50" | "freeEasy"
  >("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [inspectorTab, setInspectorTab] = useState<
    "poses" | "guide" | "routine"
  >("poses");
  const [cameraPreset, setCameraPreset] =
    useState<CameraPreset>("threeQuarter");
  const [viewerMode, setViewerMode] = useState<"photoreal" | ModelMode>(
    "photoreal"
  );
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [speakingPose, setSpeakingPose] = useState<boolean>(false);
  const [showMuscles, setShowMuscles] = useState<boolean>(true);
  const [showAlignment, setShowAlignment] = useState<boolean>(false);
  const [customModelUrl, setCustomModelUrl] = useState<string | null>(null);
  const [customModelName, setCustomModelName] = useState<string | null>(null);
  const [activeRoutine, setActiveRoutine] = useState<YogaRoutine | null>(null);
  const [routineIndex, setRoutineIndex] = useState<number>(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (pendingRoutine) {
      setActiveRoutine(pendingRoutine);
      setRoutineIndex(0);
      if (pendingRoutine.poseIds[0]) {
        setSelectedPoseId(pendingRoutine.poseIds[0]);
      }
      setInspectorTab("routine");
      setPendingRoutine(null);
    } else if (pendingPoseId) {
      setSelectedPoseId(pendingPoseId);
      setActiveRoutine(null);
      setInspectorTab("guide");
      setPendingPoseId(null);
    }
  }, [pendingPoseId, pendingRoutine, setPendingPoseId, setPendingRoutine]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const selectedPose: YogaPose = useMemo(
    () => YOGA_POSES.find((p) => p.id === selectedPoseId) ?? YOGA_POSES[0],
    [selectedPoseId]
  );

  const freeEasyCount = useMemo(
    () => YOGA_POSES.filter((p) => p.tier === "free").length,
    []
  );

  const filteredPoses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return YOGA_POSES.filter((p) => {
      if (scopeFilter === "essential50" && !p.isEssential50) return false;
      if (scopeFilter === "freeEasy" && p.tier !== "free") return false;
      if (activeCategory !== "All" && p.category !== activeCategory)
        return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sanskritName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.painTargets.some((t) => t.replace("-", " ").includes(q)) ||
        p.shortDescription.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, scopeFilter, searchQuery]);

  const handleToggleVoiceGuide = () => {
    if (speakingPose) {
      stopSpeaking();
      setSpeakingPose(false);
      return;
    }
    const script = `${selectedPose.name}, ${selectedPose.sanskritName}. ${selectedPose.naturopathyBenefits[0]} Alignment cues: ${selectedPose.alignmentCues.join(". ")}. Safety note: ${selectedPose.contraindications}`;
    setSpeakingPose(true);
    speakText(script, {
      rate: 0.88,
      onEnd: () => setSpeakingPose(false),
    });
  };

  const handleSelectPose = (pose: YogaPose) => {
    if (!hasAccess(pose.tier)) {
      openCheckout(pose.tier, "monthly");
      return;
    }
    stopSpeaking();
    setSpeakingPose(false);
    setSelectedPoseId(pose.id);
    setActiveRoutine(null);
  };

  const handleStartRoutine = (routine: YogaRoutine) => {
    if (!hasAccess(routine.tier)) {
      openCheckout(routine.tier, "monthly");
      return;
    }
    setActiveRoutine(routine);
    setRoutineIndex(0);
    setSelectedPoseId(routine.poseIds[0]);
    setInspectorTab("routine");
  };

  const handleRoutineStep = (nextIndex: number) => {
    if (!activeRoutine) return;
    if (nextIndex >= 0 && nextIndex < activeRoutine.poseIds.length) {
      setRoutineIndex(nextIndex);
      setSelectedPoseId(activeRoutine.poseIds[nextIndex]);
    }
  };

  const handleGlbUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customModelUrl) URL.revokeObjectURL(customModelUrl);
    const url = URL.createObjectURL(file);
    setCustomModelUrl(url);
    setCustomModelName(file.name);
  };

  const clearCustomModel = () => {
    if (customModelUrl) URL.revokeObjectURL(customModelUrl);
    setCustomModelUrl(null);
    setCustomModelName(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* ===================================================================
            LEFT (7 COLS): SLEEK ZERO-OVERLAP CINEMA 3D STUDIO FRAME
            =================================================================== */}
        <div className="flex min-w-0 flex-col lg:col-span-7">
          <div className="overflow-hidden rounded-[32px] border border-[#DCEAE4] bg-[#111C18] shadow-[0_20px_55px_rgba(31,61,52,0.14)]">
            {/* Integrated Top Studio Header (Zero overlap on 3D model!) */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 text-white">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6BBF9C]">
                  {selectedPose.isEssential50 && !customModelName && (
                    <Sparkles className="h-3 w-3 shrink-0 text-[#F8B500]" />
                  )}
                  <span className="truncate">
                    {customModelName
                      ? "Custom 3D Model"
                      : `${selectedPose.sanskritName} · ${selectedPose.category}`}
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-lg font-bold leading-tight sm:text-2xl">
                    {customModelName ?? selectedPose.name}
                  </h1>
                  {!customModelName && (
                    <div className="hidden flex-wrap gap-1 sm:flex">
                      {selectedPose.targetMuscles.map((m) => (
                        <span
                          key={m}
                          className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-[#B8E0D2]"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Studio Actions */}
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleVoiceGuide}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                    speakingPose
                      ? "nura-gradient text-white"
                      : "bg-white/10 text-[#E6F2ED] hover:bg-white/20"
                  }`}
                >
                  {speakingPose ? (
                    <>
                      <VolumeX className="h-3.5 w-3.5" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-[#6BBF9C]" />
                      Voice Guide
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  aria-label="Toggle auto-spin"
                  title="Toggle Auto-Spin"
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                    autoRotate
                      ? "bg-[#4EA984]/25 text-[#6BBF9C]"
                      : "bg-white/10 text-white/60 hover:text-white"
                  }`}
                >
                  <RotateCw className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => toggleFavorite(selectedPose.id)}
                  aria-label="Favorite pose"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/75 transition hover:bg-white/20"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      favorites.includes(selectedPose.id)
                        ? "fill-[#6BBF9C] text-[#6BBF9C]"
                        : ""
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* 100% Pure, Unobstructed 3D Viewport */}
            <div className="relative h-[380px] w-full overflow-hidden bg-[#141816] sm:h-[490px] lg:h-[520px]">
              {viewerMode === "photoreal" && !customModelUrl ? (
                <SketchfabViewer
                  uid={selectedPose.sketchfabUid}
                  title={`${selectedPose.name} (${selectedPose.sanskritName}) 3D Model`}
                  autoRotate={autoRotate}
                />
              ) : (
                <YogaScene3D
                  pose={selectedPose}
                  cameraPreset={cameraPreset}
                  modelMode={
                    viewerMode === "photoreal" ? "avatar-female" : viewerMode
                  }
                  autoRotate={autoRotate}
                  showMuscles={showMuscles}
                  showAlignment={showAlignment}
                  transitionSpeed={1}
                  customModelUrl={customModelUrl}
                />
              )}
            </div>

            {/* Integrated Bottom Dock: Model Switcher + Camera/Anatomy + .GLB Upload */}
            <div className="space-y-3 border-t border-white/10 bg-[#0D1613] px-4 py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {/* 4-Model Segmented Switcher */}
                <div className="flex flex-wrap items-center gap-1 rounded-full bg-white/8 p-1">
                  {(
                    [
                      ["photoreal", "Photoreal"],
                      ["avatar-female", "Female 3D"],
                      ["avatar-athletic", "Athletic 3D"],
                      ["anatomy", "Anatomy"],
                    ] as const
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setViewerMode(mode)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        viewerMode === mode && !customModelUrl
                          ? "nura-gradient text-white shadow-xs"
                          : "text-[#B8E0D2] hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Custom .GLB Upload */}
                <div className="flex items-center gap-1.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".glb,.gltf"
                    onChange={handleGlbUpload}
                    className="hidden"
                  />
                  {customModelUrl && (
                    <button
                      type="button"
                      onClick={clearCustomModel}
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/80 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (!hasAccess("therapeutic")) {
                        openCheckout("therapeutic", "monthly");
                        return;
                      }
                      fileInputRef.current?.click();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-[#E6F2ED] transition hover:bg-white/15"
                  >
                    {!hasAccess("therapeutic") ? (
                      <Lock className="h-3 w-3 text-[#F8B500]" />
                    ) : (
                      <Upload className="h-3 w-3 text-[#6BBF9C]" />
                    )}
                    Upload .GLB
                  </button>
                </div>
              </div>

              {/* Camera & Anatomy Controls (Shown cleanly in Local 3D modes) */}
              {(viewerMode !== "photoreal" || customModelUrl) && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#7DA898]">
                      <Camera className="h-3.5 w-3.5" /> Angle:
                    </span>
                    {(
                      [
                        ["threeQuarter", "3/4"],
                        ["front", "Front"],
                        ["side", "Side"],
                        ["top", "Top"],
                      ] as [CameraPreset, string][]
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setCameraPreset(key)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                          cameraPreset === key
                            ? "bg-white text-[#1F3D34]"
                            : "bg-white/8 text-[#B8E0D2] hover:bg-white/15"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setViewerMode("anatomy");
                        setShowMuscles((v) => !v);
                      }}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                        viewerMode === "anatomy" && showMuscles
                          ? "nura-gradient text-white"
                          : "bg-white/8 text-[#B8E0D2]"
                      }`}
                    >
                      <Activity className="h-3.5 w-3.5" />
                      Muscles
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowAlignment((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                        showAlignment
                          ? "nura-gradient text-white"
                          : "bg-white/8 text-[#B8E0D2]"
                      }`}
                    >
                      <Grid3X3 className="h-3.5 w-3.5" />
                      Grid
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ===================================================================
            RIGHT (5 COLS): REFINED MODERN POSE LIBRARY & GUIDE SIDEBAR
            =================================================================== */}
        <div className="flex min-w-0 flex-col rounded-[32px] border border-[#DCEAE4] bg-[#F7FAF8] p-5 shadow-xs sm:p-6 lg:col-span-5">
          {/* Clean Segmented Tabs */}
          <div className="grid grid-cols-3 gap-1 rounded-full bg-[#E8F4EF] p-1">
            {[
              ["poses", `Library (${YOGA_POSES.length})`],
              ["guide", "Guide & Breath"],
              ["routine", "Flow Player"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() =>
                  setInspectorTab(key as "poses" | "guide" | "routine")
                }
                className={`rounded-full py-2 text-xs font-semibold transition ${
                  inspectorTab === key
                    ? "bg-white text-[#1F3D34] shadow-xs"
                    : "text-[#355F52] hover:text-[#1F3D34]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* TAB 1: POSE LIBRARY */}
          {inspectorTab === "poses" && (
            <div className="mt-5 flex flex-1 flex-col">
              {/* Sleek Pill Search */}
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5F58]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search pose, Sanskrit, or pain..."
                  className="w-full rounded-full border border-[#DCEAE4] bg-white py-2.5 pl-11 pr-4 text-sm text-[#1F3D34] placeholder:text-[#7E968E] focus:border-[#6BBF9C] focus:outline-none"
                />
              </div>

              {/* Clean Scope Pills */}
              <div className="mt-3 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setScopeFilter("all")}
                  className={`rounded-full py-2 text-xs font-semibold transition ${
                    scopeFilter === "all"
                      ? "bg-[#1F3D34] text-white"
                      : "border border-[#DCEAE4] bg-white text-[#4A5F58]"
                  }`}
                >
                  All ({YOGA_POSES.length})
                </button>
                <button
                  type="button"
                  onClick={() => setScopeFilter("essential50")}
                  className={`rounded-full py-2 text-xs font-semibold transition ${
                    scopeFilter === "essential50"
                      ? "bg-[#1F3D34] text-white"
                      : "border border-[#DCEAE4] bg-white text-[#4A5F58]"
                  }`}
                >
                  Top 50
                </button>
                <button
                  type="button"
                  onClick={() => setScopeFilter("freeEasy")}
                  className={`rounded-full py-2 text-xs font-semibold transition ${
                    scopeFilter === "freeEasy"
                      ? "nura-gradient text-white"
                      : "border border-[#DCEAE4] bg-white text-[#2C4A3F]"
                  }`}
                >
                  Free ({freeEasyCount})
                </button>
              </div>

              {/* Single-Row Smooth Horizontal Category Strip (No messy wrapping!) */}
              <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      activeCategory === cat
                        ? "nura-gradient text-white"
                        : "bg-white text-[#4A5F58] hover:bg-[#E8F4EF]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Spacious Pose List */}
              <div className="mt-3 max-h-[410px] space-y-2.5 overflow-y-auto pr-1">
                {filteredPoses.map((pose) => {
                  const unlocked = hasAccess(pose.tier);
                  const isSelected = pose.id === selectedPose.id;
                  return (
                    <button
                      key={pose.id}
                      type="button"
                      onClick={() => handleSelectPose(pose)}
                      className={`group flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                        isSelected
                          ? "border-[#4EA984] bg-[#E8F4EF] shadow-2xs"
                          : "border-[#DCEAE4] bg-white hover:border-[#6BBF9C]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {pose.isEssential50 && (
                            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#F8B500]" />
                          )}
                          <span className="truncate text-sm font-semibold text-[#1F3D34]">
                            {pose.name}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-xs text-[#4A5F58]">
                          <span className="truncate">{pose.sanskritName}</span>
                          <span>·</span>
                          <span>{pose.durationSeconds}s</span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${
                            pose.tier === "free" || unlocked
                              ? "bg-[#E8F4EF] text-[#1F3D34]"
                              : "bg-[#FFF6DA] text-[#9C7100]"
                          }`}
                        >
                          {!unlocked && <Lock className="h-2.5 w-2.5" />}
                          {pose.tier === "free"
                            ? "Free"
                            : pose.tier === "sadhana"
                            ? "Sadhana"
                            : "Pro"}
                        </span>
                        <ChevronRight className="h-4 w-4 text-[#6BBF9C] transition group-hover:translate-x-0.5" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: NATUROPATHY & BREATH GUIDE */}
          {inspectorTab === "guide" && (
            <div className="mt-5 max-h-[540px] space-y-5 overflow-y-auto pr-1">
              <BreathTimer
                pattern={selectedPose.breathPattern}
                poseDuration={selectedPose.durationSeconds}
                onCompleteSession={() => addPracticeMinutes(1)}
              />

              <div>
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2C4A3F]">
                  <Leaf className="h-4 w-4 text-[#4EA984]" />
                  Naturopathy Benefits
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#2E3F3A]">
                  {selectedPose.naturopathyBenefits.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-[#4EA984]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1F3D34]">
                  <Compass className="h-4 w-4 text-[#4EA984]" />
                  Alignment Cues
                </h4>
                <ol className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#4A5F58]">
                  {selectedPose.alignmentCues.map((cue, idx) => (
                    <li key={cue} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E8F4EF] text-[11px] font-bold text-[#1F3D34]">
                        {idx + 1}
                      </span>
                      <span>{cue}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-2xl border border-[#F8B500]/35 bg-[#FFFBF0] p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9C7100]">
                  <ShieldAlert className="h-4 w-4 text-[#F8B500]" />
                  Doctor&apos;s Safety Note
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4A5F58]">
                  {selectedPose.contraindications}
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: GUIDED FLOW PLAYER */}
          {inspectorTab === "routine" && (
            <div className="mt-5 flex flex-1 flex-col justify-between space-y-4">
              {activeRoutine ? (
                <>
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#4EA984]">
                        Active Protocol
                      </span>
                      <span className="text-xs font-medium text-[#4A5F58]">
                        Pose {routineIndex + 1} of{" "}
                        {activeRoutine.poseIds.length}
                      </span>
                    </div>
                    <h3 className="mt-1 text-xl font-bold text-[#1F3D34]">
                      {activeRoutine.title}
                    </h3>
                    <div className="mt-4 max-h-[240px] space-y-2 overflow-y-auto pr-1">
                      {activeRoutine.poseIds.map((pid, idx) => {
                        const p = YOGA_POSES.find((x) => x.id === pid);
                        if (!p) return null;
                        const isCurrent = idx === routineIndex;
                        return (
                          <button
                            key={`${pid}-${idx}`}
                            type="button"
                            onClick={() => handleRoutineStep(idx)}
                            className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left text-xs transition ${
                              isCurrent
                                ? "border-[#4EA984] bg-[#E8F4EF] font-semibold text-[#1F3D34]"
                                : "border-[#DCEAE4] bg-white text-[#4A5F58]"
                            }`}
                          >
                            <span>
                              {idx + 1}. {p.name}
                            </span>
                            <span>{p.durationSeconds}s</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <BreathTimer
                      pattern={selectedPose.breathPattern}
                      poseDuration={selectedPose.durationSeconds}
                      onCompleteSession={() => {
                        addPracticeMinutes(1);
                        if (routineIndex + 1 < activeRoutine.poseIds.length) {
                          handleRoutineStep(routineIndex + 1);
                        }
                      }}
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={routineIndex === 0}
                        onClick={() => handleRoutineStep(routineIndex - 1)}
                        className="flex-1 rounded-full border border-[#DCEAE4] bg-white py-2.5 text-xs font-semibold text-[#1F3D34] disabled:opacity-40"
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        disabled={
                          routineIndex === activeRoutine.poseIds.length - 1
                        }
                        onClick={() => handleRoutineStep(routineIndex + 1)}
                        className="nura-gradient flex-1 rounded-full py-2.5 text-xs font-semibold text-white disabled:opacity-40"
                      >
                        Next Pose
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-dashed border-[#DCEAE4] bg-white p-8 text-center">
                  <Play className="h-9 w-9 text-[#4EA984]" />
                  <h4 className="mt-3 text-lg font-bold text-[#1F3D34]">
                    Start a Guided 3D Sequence
                  </h4>
                  <p className="mt-1.5 text-sm text-[#4A5F58]">
                    Play our Easy Morning Starter or launch any sequence from
                    the Pain Relief AI page.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleStartRoutine(YOGA_ROUTINES[0])}
                    className="nura-gradient mt-5 rounded-full px-6 py-3 text-xs font-semibold text-white"
                  >
                    Start Easy Morning Flow
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
