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
  SlidersHorizontal,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  MuscleZone,
  PoseCategory,
  YOGA_POSES,
  YOGA_ROUTINES,
  YogaPose,
  YogaRoutine,
} from "@/data/poses";
import { PAIN_GUIDES, PainId } from "@/data/painGuides";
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

const CATEGORIES: PoseCategory[] = [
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
];

const MUSCLE_ZONES: MuscleZone[] = [
  "spine",
  "core",
  "legs",
  "hips",
  "shoulders",
];

type FilterGroup = "tier" | "category" | "pain" | "muscle";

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
  const [selectedCategories, setSelectedCategories] = useState<PoseCategory[]>(
    []
  );
  const [selectedPains, setSelectedPains] = useState<PainId[]>([]);
  const [selectedMuscles, setSelectedMuscles] = useState<MuscleZone[]>([]);
  const [scopeFilter, setScopeFilter] = useState<
    "all" | "essential50" | "freeEasy"
  >("all");
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);
  const [activeFilterGroup, setActiveFilterGroup] =
    useState<FilterGroup>("tier");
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

  const activeFilterCount =
    (scopeFilter !== "all" ? 1 : 0) +
    selectedCategories.length +
    selectedPains.length +
    selectedMuscles.length;

  const toggleItem = <T,>(list: T[], setList: (next: T[]) => void, item: T) => {
    setList(
      list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
    );
  };

  const clearAllFilters = () => {
    setScopeFilter("all");
    setSelectedCategories([]);
    setSelectedPains([]);
    setSelectedMuscles([]);
  };

  const filteredPoses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return YOGA_POSES.filter((p) => {
      if (scopeFilter === "essential50" && !p.isEssential50) return false;
      if (scopeFilter === "freeEasy" && p.tier !== "free") return false;
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(p.category)
      ) {
        return false;
      }
      if (
        selectedPains.length > 0 &&
        !selectedPains.some((pain) => p.painTargets.includes(pain))
      ) {
        return false;
      }
      if (
        selectedMuscles.length > 0 &&
        !selectedMuscles.some((m) => p.targetMuscles.includes(m))
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sanskritName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.painTargets.some((t) => t.replace("-", " ").includes(q)) ||
        p.shortDescription.toLowerCase().includes(q)
      );
    });
  }, [
    scopeFilter,
    selectedCategories,
    selectedPains,
    selectedMuscles,
    searchQuery,
  ]);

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

          {/* TAB 1: POSE LIBRARY WITH FLIPKART-STYLE FILTER DRAWER */}
          {inspectorTab === "poses" && (
            <div className="mt-5 flex flex-1 flex-col">
              {/* Clean Search + Flipkart-style Filter Button */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5F58]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search pose, Sanskrit, or pain..."
                    className="w-full rounded-full border border-[#DCEAE4] bg-white py-2.5 pl-10 pr-4 text-xs text-[#1F3D34] placeholder:text-[#7E968E] focus:border-[#6BBF9C] focus:outline-none sm:text-sm"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setFilterDrawerOpen(true)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
                    activeFilterCount > 0
                      ? "nura-gradient border-transparent text-white shadow-xs"
                      : "border-[#DCEAE4] bg-white text-[#1F3D34] hover:border-[#6BBF9C]"
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-white/25 px-1 text-[10px] font-bold">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>

              {/* Applied Filter Chips (only visible when filters are active) */}
              {activeFilterCount > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {scopeFilter !== "all" && (
                    <button
                      type="button"
                      onClick={() => setScopeFilter("all")}
                      className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EF] px-2.5 py-1 text-[11px] font-semibold text-[#1F3D34]"
                    >
                      {scopeFilter === "essential50"
                        ? "Top 50 Essential"
                        : "Free Easy"}
                      <X className="h-3 w-3" />
                    </button>
                  )}
                  {selectedCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() =>
                        toggleItem(selectedCategories, setSelectedCategories, cat)
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EF] px-2.5 py-1 text-[11px] font-semibold text-[#1F3D34]"
                    >
                      {cat}
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                  {selectedPains.map((pid) => {
                    const label =
                      PAIN_GUIDES.find((g) => g.id === pid)?.shortLabel ?? pid;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() =>
                          toggleItem(selectedPains, setSelectedPains, pid)
                        }
                        className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EF] px-2.5 py-1 text-[11px] font-semibold text-[#1F3D34]"
                      >
                        {label}
                        <X className="h-3 w-3" />
                      </button>
                    );
                  })}
                  {selectedMuscles.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() =>
                        toggleItem(selectedMuscles, setSelectedMuscles, m)
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EF] px-2.5 py-1 text-[11px] font-semibold capitalize text-[#1F3D34]"
                    >
                      {m}
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="ml-1 text-[11px] font-semibold text-[#4EA984] hover:underline"
                  >
                    Clear All
                  </button>
                </div>
              )}

              <div className="mt-3 flex items-center justify-between text-xs text-[#4A5F58]">
                <span>Showing {filteredPoses.length} postures</span>
                <span>{freeEasyCount} Easy Free</span>
              </div>

              {/* Spacious Pose List */}
              <div className="mt-2.5 max-h-[450px] space-y-2.5 overflow-y-auto pr-1">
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
      {/* ===================================================================
          FLIPKART-STYLE SPLIT-PANE FILTER DRAWER
          =================================================================== */}
      {filterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#1F3D34]/55 backdrop-blur-xs sm:items-center sm:p-4">
          <div className="flex h-[82vh] max-h-[600px] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[#DCEAE4] bg-white shadow-2xl sm:rounded-3xl">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#DCEAE4] px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-[#1F3D34]">
                  Filter Yoga Postures
                </h3>
                <p className="text-[11px] text-[#4A5F58]">
                  {filteredPoses.length} matching poses
                </p>
              </div>
              <div className="flex items-center gap-3">
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-xs font-semibold text-[#4EA984] hover:underline"
                  >
                    Clear All
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setFilterDrawerOpen(false)}
                  aria-label="Close filters"
                  className="rounded-full p-1.5 text-[#4A5F58] hover:bg-[#E8F4EF] hover:text-[#1F3D34]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Split-Pane Body (Left: Groups, Right: Checkboxes) */}
            <div className="flex flex-1 overflow-hidden">
              {/* Left Filter Categories */}
              <div className="w-36 shrink-0 border-r border-[#DCEAE4] bg-[#F4FAF7] sm:w-44">
                {(
                  [
                    ["tier", "Access & Tier", scopeFilter !== "all" ? 1 : 0],
                    ["category", "Category", selectedCategories.length],
                    ["pain", "Pain & Relief", selectedPains.length],
                    ["muscle", "Muscles", selectedMuscles.length],
                  ] as [FilterGroup, string, number][]
                ).map(([key, label, count]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveFilterGroup(key)}
                    className={`flex w-full items-center justify-between border-l-4 px-4 py-3.5 text-left text-xs font-semibold transition ${
                      activeFilterGroup === key
                        ? "border-[#4EA984] bg-white text-[#1F3D34]"
                        : "border-transparent text-[#4A5F58] hover:bg-white/50"
                    }`}
                  >
                    <span>{label}</span>
                    {count > 0 && (
                      <span className="rounded-full bg-[#E8F4EF] px-1.5 py-0.5 text-[10px] font-bold text-[#1F3D34]">
                        {count}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Right Filter Options */}
              <div className="flex-1 overflow-y-auto p-4">
                {activeFilterGroup === "tier" && (
                  <div className="space-y-2.5">
                    {[
                      {
                        id: "all",
                        label: `All Postures (${YOGA_POSES.length})`,
                        sub: "Complete Yoga & Naturopathy library",
                      },
                      {
                        id: "essential50",
                        label: "Top 50 Essential",
                        sub: "Most important core daily & therapeutic poses",
                      },
                      {
                        id: "freeEasy",
                        label: `Easy Free Only (${freeEasyCount})`,
                        sub: "Beginner-friendly basic yogas included free",
                      },
                    ].map((opt) => (
                      <label
                        key={opt.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition ${
                          scopeFilter === opt.id
                            ? "border-[#4EA984] bg-[#F4FAF7]"
                            : "border-[#DCEAE4] hover:border-[#6BBF9C]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="scopeFilter"
                          checked={scopeFilter === opt.id}
                          onChange={() =>
                            setScopeFilter(
                              opt.id as "all" | "essential50" | "freeEasy"
                            )
                          }
                          className="mt-0.5 accent-[#4EA984]"
                        />
                        <div>
                          <div className="text-xs font-semibold text-[#1F3D34]">
                            {opt.label}
                          </div>
                          <div className="text-[11px] text-[#4A5F58]">
                            {opt.sub}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}

                {activeFilterGroup === "category" && (
                  <div className="space-y-2">
                    {CATEGORIES.map((cat) => {
                      const checked = selectedCategories.includes(cat);
                      return (
                        <label
                          key={cat}
                          className="flex cursor-pointer items-center justify-between rounded-xl border border-[#DCEAE4] px-3.5 py-2.5 text-xs font-medium text-[#1F3D34] hover:border-[#6BBF9C]"
                        >
                          <span className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                toggleItem(
                                  selectedCategories,
                                  setSelectedCategories,
                                  cat
                                )
                              }
                              className="h-4 w-4 accent-[#4EA984]"
                            />
                            {cat}
                          </span>
                          <span className="text-[11px] text-[#4A5F58]">
                            {YOGA_POSES.filter((p) => p.category === cat).length}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}

                {activeFilterGroup === "pain" && (
                  <div className="space-y-2">
                    {PAIN_GUIDES.map((g) => {
                      const checked = selectedPains.includes(g.id);
                      return (
                        <label
                          key={g.id}
                          className="flex cursor-pointer items-center justify-between rounded-xl border border-[#DCEAE4] px-3.5 py-2.5 text-xs font-medium text-[#1F3D34] hover:border-[#6BBF9C]"
                        >
                          <span className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                toggleItem(selectedPains, setSelectedPains, g.id)
                              }
                              className="h-4 w-4 accent-[#4EA984]"
                            />
                            {g.shortLabel}
                          </span>
                          <span className="text-[11px] text-[#4A5F58]">
                            {
                              YOGA_POSES.filter((p) =>
                                p.painTargets.includes(g.id)
                              ).length
                            }
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}

                {activeFilterGroup === "muscle" && (
                  <div className="space-y-2">
                    {MUSCLE_ZONES.map((m) => {
                      const checked = selectedMuscles.includes(m);
                      return (
                        <label
                          key={m}
                          className="flex cursor-pointer items-center justify-between rounded-xl border border-[#DCEAE4] px-3.5 py-2.5 text-xs font-medium capitalize text-[#1F3D34] hover:border-[#6BBF9C]"
                        >
                          <span className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                toggleItem(
                                  selectedMuscles,
                                  setSelectedMuscles,
                                  m
                                )
                              }
                              className="h-4 w-4 accent-[#4EA984]"
                            />
                            {m}
                          </span>
                          <span className="text-[11px] text-[#4A5F58]">
                            {
                              YOGA_POSES.filter((p) =>
                                p.targetMuscles.includes(m)
                              ).length
                            }
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Bottom Apply Bar */}
            <div className="flex items-center justify-between gap-3 border-t border-[#DCEAE4] bg-[#F7FAF8] px-5 py-3.5">
              <button
                type="button"
                onClick={clearAllFilters}
                className="rounded-full border border-[#DCEAE4] bg-white px-5 py-2.5 text-xs font-semibold text-[#4A5F58] hover:text-[#1F3D34]"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(false)}
                className="nura-gradient flex-1 rounded-full py-2.5 text-xs font-semibold text-white shadow-xs"
              >
                Apply Filters ({filteredPoses.length} Poses)
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
