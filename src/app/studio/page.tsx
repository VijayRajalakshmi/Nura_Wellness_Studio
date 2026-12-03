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

  // Pick up pose or routine launched from Home / Pain AI / AI Bot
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
    <section className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4EA984]">
            Multi-Model Interactive 3D Workspace
          </span>
          <h1 className="font-editorial mt-0.5 text-2xl font-bold text-[#1F3D34] sm:text-4xl">
            3D Asana &amp; Alignment Studio
          </h1>
        </div>
        <p className="text-[11px] text-[#4A5F58] sm:text-xs">
          4 3D models · Voice guide · Search 105+ yogas by name or pain
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Multi-Model 3D Canvas & Controls */}
        <div className="flex min-w-0 flex-col gap-3 lg:col-span-7">
          {/* Multi-Model Switcher + Voice Guide Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DCEAE4] bg-[#F7FAF8] p-2 sm:px-3">
            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-white p-1">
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
                  className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition sm:px-2.5 sm:text-xs ${
                    viewerMode === mode && !customModelUrl
                      ? "nura-gradient text-white shadow-2xs"
                      : "text-[#4A5F58] hover:text-[#1F3D34]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleVoiceGuide}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition sm:text-xs ${
                  speakingPose
                    ? "nura-gradient text-white"
                    : "bg-white text-[#2C4A3F] hover:bg-[#E8F4EF]"
                }`}
              >
                {speakingPose ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5" />
                    Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-[#4EA984]" />
                    Voice
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition sm:text-xs ${
                  autoRotate
                    ? "bg-[#E8F4EF] text-[#1F3D34]"
                    : "bg-white text-[#4A5F58]"
                }`}
              >
                <RotateCw className="h-3.5 w-3.5 text-[#4EA984]" />
                Spin
              </button>
            </div>
          </div>

          {/* 3D Viewport (Responsive height for mobile!) */}
          <div className="relative h-[390px] w-full overflow-hidden rounded-3xl border border-[#DCEAE4] bg-[#181715] shadow-sm sm:h-[520px] lg:h-[560px]">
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

            {/* Top-left Pose Overlay Badge (compact on mobile) */}
            <div className="pointer-events-none absolute left-3 top-3 z-20 max-w-[68%] rounded-2xl border border-[#DCEAE4]/90 bg-white/92 px-3 py-2 backdrop-blur-md sm:left-4 sm:top-4 sm:px-4 sm:py-2.5">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#4EA984] sm:text-[11px]">
                {selectedPose.isEssential50 && !customModelName && (
                  <Sparkles className="h-3 w-3 shrink-0 text-[#F8B500]" />
                )}
                <span className="truncate">
                  {customModelName
                    ? "Custom 3D Model"
                    : selectedPose.sanskritName}
                </span>
              </div>
              <div className="truncate text-sm font-bold leading-tight text-[#1F3D34] sm:text-xl">
                {customModelName ?? selectedPose.name}
              </div>
              {!customModelName && (
                <div className="mt-1 hidden flex-wrap gap-1 sm:flex">
                  {selectedPose.targetMuscles.map((m) => (
                    <span
                      key={m}
                      className="rounded-full bg-[#E8F4EF] px-2 py-0.5 text-[10px] font-semibold capitalize text-[#2C4A3F]"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Top-right Favorite button */}
            <button
              type="button"
              onClick={() => toggleFavorite(selectedPose.id)}
              aria-label="Favorite pose"
              className="absolute right-3 top-3 z-20 rounded-full border border-[#DCEAE4] bg-white/92 p-2 text-[#4A5F58] backdrop-blur-md transition hover:text-[#4EA984] sm:right-4 sm:top-4 sm:p-2.5"
            >
              <Heart
                className={`h-4 w-4 ${
                  favorites.includes(selectedPose.id)
                    ? "fill-[#4EA984] text-[#4EA984]"
                    : ""
                }`}
              />
            </button>

            {/* Bottom Floating Camera & Studio Controls (Local WebGL modes) */}
            {(viewerMode !== "photoreal" || customModelUrl) && (
              <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DCEAE4] bg-white/92 p-2 backdrop-blur-md sm:bottom-4 sm:left-4 sm:right-4 sm:p-2.5">
                <div className="flex flex-wrap items-center gap-1">
                  <span className="mr-1 hidden items-center gap-1 pl-1 text-[11px] font-semibold text-[#4A5F58] sm:inline-flex">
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
                      className={`rounded-xl px-2 py-1 text-[11px] font-semibold transition sm:px-2.5 sm:py-1.5 sm:text-xs ${
                        cameraPreset === key
                          ? "nura-gradient text-white"
                          : "bg-[#F4FAF7] text-[#4A5F58] hover:text-[#1F3D34]"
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
                    className={`inline-flex items-center gap-1 rounded-xl px-2 py-1 text-[11px] font-semibold transition sm:px-2.5 sm:py-1.5 sm:text-xs ${
                      viewerMode === "anatomy" && showMuscles
                        ? "bg-[#E8F4EF] text-[#1F3D34]"
                        : "bg-[#F4FAF7] text-[#4A5F58]"
                    }`}
                  >
                    <Activity className="h-3.5 w-3.5 text-[#4EA984]" />
                    Muscles
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAlignment((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-xl px-2 py-1 text-[11px] font-semibold transition sm:px-2.5 sm:py-1.5 sm:text-xs ${
                      showAlignment
                        ? "bg-[#E8F4EF] text-[#1F3D34]"
                        : "bg-[#F4FAF7] text-[#4A5F58]"
                    }`}
                  >
                    <Grid3X3 className="h-3.5 w-3.5 text-[#4EA984]" />
                    Grid
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Custom .GLB Model Loader Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCEAE4] bg-[#F7FAF8] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E8F4EF] text-[#4EA984]">
                <Upload className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#1F3D34]">
                  Custom 3D Instructor (.GLB / .GLTF)
                </div>
                <div className="text-[11px] text-[#4A5F58]">
                  {customModelName
                    ? `Loaded: ${customModelName}`
                    : "Upload any custom Blender or Mixamo 3D yoga model."}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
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
                  className="inline-flex items-center gap-1 rounded-full border border-[#DCEAE4] bg-white px-3 py-1.5 text-xs font-semibold text-[#4A5F58]"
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
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1F3D34] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2C4A3F]"
              >
                {!hasAccess("therapeutic") && <Lock className="h-3 w-3" />}
                Upload .GLB
              </button>
            </div>
          </div>
        </div>

        {/* Right: 105+ Pose Library, Naturopathy Guide & Routine Player */}
        <div className="flex flex-col rounded-3xl border border-[#DCEAE4] bg-[#F7FAF8] p-4 shadow-sm sm:p-5 lg:col-span-5">
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#E8F4EF] p-1">
            {[
              ["poses", `Poses (${YOGA_POSES.length})`],
              ["guide", "Naturopathy"],
              ["routine", "Flow Player"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() =>
                  setInspectorTab(key as "poses" | "guide" | "routine")
                }
                className={`rounded-xl py-2 text-xs font-semibold transition ${
                  inspectorTab === key
                    ? "bg-white text-[#1F3D34] shadow-2xs"
                    : "text-[#355F52] hover:text-[#1F3D34]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {inspectorTab === "poses" && (
            <div className="mt-4 flex flex-1 flex-col">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4A5F58]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 105+ yogas or pain (e.g. Cobra, neck)"
                  className="w-full rounded-xl border border-[#DCEAE4] bg-white py-2 pl-9 pr-3 text-xs text-[#1F3D34] placeholder:text-[#7E968E] focus:border-[#6BBF9C] focus:outline-none"
                />
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setScopeFilter("all")}
                  className={`rounded-xl py-1.5 text-[11px] font-semibold transition ${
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
                  className={`rounded-xl py-1.5 text-[11px] font-semibold transition ${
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
                  className={`rounded-xl py-1.5 text-[11px] font-semibold transition ${
                    scopeFilter === "freeEasy"
                      ? "nura-gradient text-white"
                      : "border border-[#DCEAE4] bg-white text-[#2C4A3F]"
                  }`}
                >
                  Free Easy ({freeEasyCount})
                </button>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                      activeCategory === cat
                        ? "nura-gradient text-white"
                        : "bg-white text-[#4A5F58] hover:bg-[#E8F4EF]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="mt-2 text-[11px] text-[#4A5F58]">
                Showing {filteredPoses.length} yoga postures
              </div>

              <div className="mt-2 max-h-[380px] space-y-2 overflow-y-auto pr-1">
                {filteredPoses.map((pose) => {
                  const unlocked = hasAccess(pose.tier);
                  const isSelected = pose.id === selectedPose.id;
                  return (
                    <button
                      key={pose.id}
                      type="button"
                      onClick={() => handleSelectPose(pose)}
                      className={`flex w-full items-center justify-between gap-2 rounded-2xl border p-3 text-left transition ${
                        isSelected
                          ? "border-[#4EA984] bg-[#E8F4EF]"
                          : "border-[#DCEAE4] bg-white hover:border-[#6BBF9C]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {pose.isEssential50 && (
                            <Sparkles className="h-3 w-3 shrink-0 text-[#F8B500]" />
                          )}
                          <span className="truncate text-xs font-semibold text-[#1F3D34] sm:text-sm">
                            {pose.name}
                          </span>
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase ${
                              pose.tier === "free" || unlocked
                                ? "bg-[#E8F4EF] text-[#1F3D34]"
                                : "bg-[#FFF6DA] text-[#9C7100]"
                            }`}
                          >
                            {!unlocked && <Lock className="h-2.5 w-2.5" />}
                            {pose.tier === "free"
                              ? "Easy Free"
                              : pose.tier === "sadhana"
                              ? "Sadhana"
                              : "Pro"}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-[#4A5F58]">
                          {pose.sanskritName} · {pose.category} ·{" "}
                          {pose.durationSeconds}s
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#6BBF9C]" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {inspectorTab === "guide" && (
            <div className="mt-4 max-h-[510px] space-y-4 overflow-y-auto pr-1">
              <BreathTimer
                pattern={selectedPose.breathPattern}
                poseDuration={selectedPose.durationSeconds}
                onCompleteSession={() => addPracticeMinutes(1)}
              />

              <div>
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2C4A3F]">
                  <Leaf className="h-3.5 w-3.5 text-[#4EA984]" />
                  Naturopathy &amp; Therapeutic Benefits
                </h4>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#2E3F3A]">
                  {selectedPose.naturopathyBenefits.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4EA984]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1F3D34]">
                  <Compass className="h-3.5 w-3.5 text-[#4EA984]" />
                  Anatomical Alignment Cues
                </h4>
                <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#4A5F58]">
                  {selectedPose.alignmentCues.map((cue, idx) => (
                    <li key={cue} className="flex items-start gap-2">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E8F4EF] text-[10px] font-bold text-[#1F3D34]">
                        {idx + 1}
                      </span>
                      <span>{cue}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-2xl border border-[#F8B500]/35 bg-[#FFFBF0] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9C7100]">
                  <ShieldAlert className="h-4 w-4 text-[#F8B500]" />
                  Doctor&apos;s Safety Note
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#4A5F58]">
                  {selectedPose.contraindications}
                </p>
              </div>
            </div>
          )}

          {inspectorTab === "routine" && (
            <div className="mt-4 flex flex-1 flex-col justify-between space-y-4">
              {activeRoutine ? (
                <>
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4EA984]">
                        Active Protocol
                      </span>
                      <span className="text-xs font-medium text-[#4A5F58]">
                        Pose {routineIndex + 1} of{" "}
                        {activeRoutine.poseIds.length}
                      </span>
                    </div>
                    <h3 className="mt-1 text-lg font-bold text-[#1F3D34]">
                      {activeRoutine.title}
                    </h3>
                    <div className="mt-3 max-h-[240px] space-y-2 overflow-y-auto pr-1">
                      {activeRoutine.poseIds.map((pid, idx) => {
                        const p = YOGA_POSES.find((x) => x.id === pid);
                        if (!p) return null;
                        const isCurrent = idx === routineIndex;
                        return (
                          <button
                            key={`${pid}-${idx}`}
                            type="button"
                            onClick={() => handleRoutineStep(idx)}
                            className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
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
                        className="flex-1 rounded-full border border-[#DCEAE4] bg-white py-2 text-xs font-semibold text-[#1F3D34] disabled:opacity-40"
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        disabled={
                          routineIndex === activeRoutine.poseIds.length - 1
                        }
                        onClick={() => handleRoutineStep(routineIndex + 1)}
                        className="nura-gradient flex-1 rounded-full py-2 text-xs font-semibold text-white disabled:opacity-40"
                      >
                        Next Pose
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[#DCEAE4] bg-white p-6 text-center">
                  <Play className="h-8 w-8 text-[#4EA984]" />
                  <h4 className="mt-3 text-lg font-bold text-[#1F3D34]">
                    Start a Guided 3D Sequence
                  </h4>
                  <p className="mt-1 text-xs text-[#4A5F58]">
                    Play our Easy Morning Starter or launch any sequence from
                    the Pain Relief AI page.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleStartRoutine(YOGA_ROUTINES[0])}
                    className="nura-gradient mt-4 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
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
