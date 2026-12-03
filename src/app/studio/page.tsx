"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Activity,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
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
  const [openSections, setOpenSections] = useState<Record<FilterGroup, boolean>>(
    {
      tier: true,
      category: true,
      pain: true,
      muscle: false,
    }
  );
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

  const toggleAccordion = (group: FilterGroup) => {
    setOpenSections((prev) => ({ ...prev, [group]: !prev[group] }));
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
    window.scrollTo({ top: 0, behavior: "smooth" });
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
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* ===================================================================
            LEFT SIDEBAR (3 COLS — DESKTOP): FLIPKART-STYLE ACCORDION FILTERS
            =================================================================== */}
        <aside className="sticky top-24 hidden overflow-hidden rounded-3xl border border-[#DCEAE4] bg-white shadow-xs lg:col-span-3 lg:block">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between border-b border-[#DCEAE4] px-5 py-4">
            <h2 className="text-base font-bold text-[#1F3D34]">Filters</h2>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[11px] font-bold uppercase tracking-wider text-[#4EA984] hover:underline"
              >
                Clear All
              </button>
            )}
          </div>

          <div className="max-h-[calc(100vh-11rem)] divide-y divide-[#E8F4EF] overflow-y-auto">
            {/* Accordion 1: Access & Tier */}
            <div className="px-5 py-4">
              <button
                type="button"
                onClick={() => toggleAccordion("tier")}
                className="flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-[#1F3D34]"
              >
                <span>Access &amp; Tier</span>
                {openSections.tier ? (
                  <ChevronUp className="h-4 w-4 text-[#4A5F58]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#4A5F58]" />
                )}
              </button>
              {openSections.tier && (
                <div className="mt-3 space-y-2.5">
                  {[
                    { id: "all", label: `All Postures (${YOGA_POSES.length})` },
                    { id: "essential50", label: "Top 50 Essential" },
                    {
                      id: "freeEasy",
                      label: `Easy Free Only (${freeEasyCount})`,
                    },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[#2E3F3A] hover:text-[#1F3D34]"
                    >
                      <input
                        type="radio"
                        name="desktopScope"
                        checked={scopeFilter === opt.id}
                        onChange={() =>
                          setScopeFilter(
                            opt.id as "all" | "essential50" | "freeEasy"
                          )
                        }
                        className="h-3.5 w-3.5 accent-[#4EA984]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Accordion 2: Category */}
            <div className="px-5 py-4">
              <button
                type="button"
                onClick={() => toggleAccordion("category")}
                className="flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-[#1F3D34]"
              >
                <span>
                  Categories
                  {selectedCategories.length > 0 &&
                    ` (${selectedCategories.length})`}
                </span>
                {openSections.category ? (
                  <ChevronUp className="h-4 w-4 text-[#4A5F58]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#4A5F58]" />
                )}
              </button>
              {openSections.category && (
                <div className="mt-3 space-y-2">
                  {CATEGORIES.map((cat) => {
                    const checked = selectedCategories.includes(cat);
                    const count = YOGA_POSES.filter(
                      (p) => p.category === cat
                    ).length;
                    return (
                      <label
                        key={cat}
                        className="flex cursor-pointer items-center justify-between text-xs text-[#2E3F3A] hover:text-[#1F3D34]"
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
                            className="h-3.5 w-3.5 rounded accent-[#4EA984]"
                          />
                          <span>{cat}</span>
                        </span>
                        <span className="text-[11px] text-[#7E968E]">
                          {count}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Accordion 3: Pain & Relief */}
            <div className="px-5 py-4">
              <button
                type="button"
                onClick={() => toggleAccordion("pain")}
                className="flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-[#1F3D34]"
              >
                <span>
                  Pain &amp; Relief
                  {selectedPains.length > 0 && ` (${selectedPains.length})`}
                </span>
                {openSections.pain ? (
                  <ChevronUp className="h-4 w-4 text-[#4A5F58]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#4A5F58]" />
                )}
              </button>
              {openSections.pain && (
                <div className="mt-3 space-y-2">
                  {PAIN_GUIDES.map((g) => {
                    const checked = selectedPains.includes(g.id);
                    return (
                      <label
                        key={g.id}
                        className="flex cursor-pointer items-center justify-between text-xs text-[#2E3F3A] hover:text-[#1F3D34]"
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleItem(selectedPains, setSelectedPains, g.id)
                            }
                            className="h-3.5 w-3.5 rounded accent-[#4EA984]"
                          />
                          <span className="truncate">{g.shortLabel}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Accordion 4: Target Muscles */}
            <div className="px-5 py-4">
              <button
                type="button"
                onClick={() => toggleAccordion("muscle")}
                className="flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider text-[#1F3D34]"
              >
                <span>
                  Target Muscles
                  {selectedMuscles.length > 0 && ` (${selectedMuscles.length})`}
                </span>
                {openSections.muscle ? (
                  <ChevronUp className="h-4 w-4 text-[#4A5F58]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#4A5F58]" />
                )}
              </button>
              {openSections.muscle && (
                <div className="mt-3 space-y-2">
                  {MUSCLE_ZONES.map((m) => {
                    const checked = selectedMuscles.includes(m);
                    return (
                      <label
                        key={m}
                        className="flex cursor-pointer items-center justify-between text-xs capitalize text-[#2E3F3A] hover:text-[#1F3D34]"
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleItem(selectedMuscles, setSelectedMuscles, m)
                            }
                            className="h-3.5 w-3.5 rounded accent-[#4EA984]"
                          />
                          <span>{m}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* ===================================================================
            RIGHT MAIN CONTENT (9 COLS): CINEMA 3D STUDIO + POSE GRID
            =================================================================== */}
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-9">
          {/* 1. Zero-Overlap Cinema 3D Studio Stage */}
          <div className="overflow-hidden rounded-[32px] border border-[#DCEAE4] bg-[#111C18] shadow-[0_20px_55px_rgba(31,61,52,0.14)]">
            {/* Integrated Top Studio Header */}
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

            {/* Pure Unobstructed 3D Viewport */}
            <div className="relative h-[380px] w-full overflow-hidden bg-[#141816] sm:h-[460px] lg:h-[490px]">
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

            {/* Integrated Bottom Dock */}
            <div className="space-y-3 border-t border-white/10 bg-[#0D1613] px-4 py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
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

          {/* 2. Spacious Pose Library, Guide & Flow Card */}
          <div className="rounded-[32px] border border-[#DCEAE4] bg-[#F7FAF8] p-5 shadow-xs sm:p-6">
            {/* Top Bar: Tabs + Search + Mobile Filter Trigger */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-full bg-[#E8F4EF] p-1">
                {[
                  ["poses", `Library (${filteredPoses.length})`],
                  ["guide", "Guide & Breath"],
                  ["routine", "Flow Player"],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setInspectorTab(key as "poses" | "guide" | "routine")
                    }
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                      inspectorTab === key
                        ? "bg-white text-[#1F3D34] shadow-xs"
                        : "text-[#355F52] hover:text-[#1F3D34]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {inspectorTab === "poses" && (
                <div className="flex w-full items-center gap-2 sm:w-auto sm:flex-1 sm:justify-end">
                  <div className="relative flex-1 sm:max-w-xs">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5F58]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search pose, Sanskrit, or pain..."
                      className="w-full rounded-full border border-[#DCEAE4] bg-white py-2 pl-10 pr-4 text-xs text-[#1F3D34] placeholder:text-[#7E968E] focus:border-[#6BBF9C] focus:outline-none"
                    />
                  </div>

                  {/* Mobile-only Filters Drawer button */}
                  <button
                    type="button"
                    onClick={() => setFilterDrawerOpen(true)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition lg:hidden ${
                      activeFilterCount > 0
                        ? "nura-gradient border-transparent text-white"
                        : "border-[#DCEAE4] bg-white text-[#1F3D34]"
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span>Filters</span>
                    {activeFilterCount > 0 && (
                      <span className="rounded-full bg-white/25 px-1.5 text-[10px]">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Active Applied Filter Chips */}
            {inspectorTab === "poses" && activeFilterCount > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                {scopeFilter !== "all" && (
                  <button
                    type="button"
                    onClick={() => setScopeFilter("all")}
                    className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EF] px-3 py-1 text-[11px] font-semibold text-[#1F3D34]"
                  >
                    {scopeFilter === "essential50"
                      ? "Top 50 Essential"
                      : "Easy Free"}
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
                    className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EF] px-3 py-1 text-[11px] font-semibold text-[#1F3D34]"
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
                      className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EF] px-3 py-1 text-[11px] font-semibold text-[#1F3D34]"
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
                    className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EF] px-3 py-1 text-[11px] font-semibold capitalize text-[#1F3D34]"
                  >
                    {m}
                    <X className="h-3 w-3" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="ml-1 text-xs font-semibold text-[#4EA984] hover:underline"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* TAB 1: 2-COLUMN READABLE POSE CARDS GRID */}
            {inspectorTab === "poses" && (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {filteredPoses.map((pose) => {
                  const unlocked = hasAccess(pose.tier);
                  const isSelected = pose.id === selectedPose.id;
                  return (
                    <button
                      key={pose.id}
                      type="button"
                      onClick={() => handleSelectPose(pose)}
                      className={`group flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                        isSelected
                          ? "border-[#4EA984] bg-[#E8F4EF] shadow-xs"
                          : "border-[#DCEAE4] bg-white hover:border-[#6BBF9C]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {pose.isEssential50 && (
                            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#F8B500]" />
                          )}
                          <span className="truncate text-sm font-bold text-[#1F3D34]">
                            {pose.name}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-xs text-[#4A5F58]">
                          {pose.sanskritName} · {pose.category} ·{" "}
                          {pose.durationSeconds}s
                        </div>
                        <p className="mt-1.5 line-clamp-1 text-[11px] text-[#4A5F58]">
                          {pose.naturopathyBenefits[0]}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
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
                {filteredPoses.length === 0 && (
                  <div className="col-span-full rounded-2xl border border-dashed border-[#DCEAE4] bg-white p-8 text-center text-sm text-[#4A5F58]">
                    No yoga poses match the selected filters.{" "}
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="font-semibold text-[#4EA984] underline"
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: NATUROPATHY & BREATH GUIDE */}
            {inspectorTab === "guide" && (
              <div className="mt-5 space-y-5">
                <BreathTimer
                  pattern={selectedPose.breathPattern}
                  poseDuration={selectedPose.durationSeconds}
                  onCompleteSession={() => addPracticeMinutes(1)}
                />

                <div className="grid gap-5 md:grid-cols-2">
                  <div className="rounded-2xl border border-[#DCEAE4] bg-white p-5">
                    <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2C4A3F]">
                      <Leaf className="h-4 w-4 text-[#4EA984]" />
                      Naturopathy Benefits
                    </h4>
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#2E3F3A]">
                      {selectedPose.naturopathyBenefits.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="mt-1 h-4 w-4 shrink-0 text-[#4EA984]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-[#DCEAE4] bg-white p-5">
                    <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1F3D34]">
                      <Compass className="h-4 w-4 text-[#4EA984]" />
                      Alignment Cues
                    </h4>
                    <ol className="mt-3 space-y-2 text-sm leading-relaxed text-[#4A5F58]">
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
                </div>

                <div className="rounded-2xl border border-[#F8B500]/35 bg-[#FFFBF0] p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9C7100]">
                    <ShieldAlert className="h-4 w-4 text-[#F8B500]" />
                    Doctor&apos;s Safety Note
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4A5F58]">
                    {selectedPose.contraindications}
                  </p>
                </div>
              </div>
            )}

            {/* TAB 3: GUIDED FLOW PLAYER */}
            {inspectorTab === "routine" && (
              <div className="mt-5 space-y-4">
                {activeRoutine ? (
                  <>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#4EA984]">
                          Active Protocol
                        </span>
                        <h3 className="mt-0.5 text-xl font-bold text-[#1F3D34]">
                          {activeRoutine.title}
                        </h3>
                      </div>
                      <span className="text-xs font-semibold text-[#4A5F58]">
                        Pose {routineIndex + 1} of{" "}
                        {activeRoutine.poseIds.length}
                      </span>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2">
                      {activeRoutine.poseIds.map((pid, idx) => {
                        const p = YOGA_POSES.find((x) => x.id === pid);
                        if (!p) return null;
                        const isCurrent = idx === routineIndex;
                        return (
                          <button
                            key={`${pid}-${idx}`}
                            type="button"
                            onClick={() => handleRoutineStep(idx)}
                            className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-xs transition ${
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
                        Previous Pose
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
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DCEAE4] bg-white p-10 text-center">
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
      </div>

      {/* ===================================================================
          MOBILE FLIPKART-STYLE SPLIT-PANE FILTER DRAWER (< lg)
          =================================================================== */}
      {filterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#1F3D34]/55 backdrop-blur-xs sm:items-center sm:p-4 lg:hidden">
          <div className="flex h-[82vh] max-h-[600px] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[#DCEAE4] bg-white shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-[#DCEAE4] px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-[#1F3D34]">
                  Filter Yoga Postures
                </h3>
                <p className="text-[11px] text-[#4A5F58]">
                  {filteredPoses.length} matching poses
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(false)}
                aria-label="Close filters"
                className="rounded-full p-1.5 text-[#4A5F58]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-1 overflow-hidden">
              <div className="w-36 shrink-0 border-r border-[#DCEAE4] bg-[#F4FAF7]">
                {(
                  [
                    ["tier", "Access & Tier", scopeFilter !== "all" ? 1 : 0],
                    ["category", "Categories", selectedCategories.length],
                    ["pain", "Pain & Relief", selectedPains.length],
                    ["muscle", "Muscles", selectedMuscles.length],
                  ] as [FilterGroup, string, number][]
                ).map(([key, label, count]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveFilterGroup(key)}
                    className={`flex w-full items-center justify-between border-l-4 px-3.5 py-3.5 text-left text-xs font-semibold ${
                      activeFilterGroup === key
                        ? "border-[#4EA984] bg-white text-[#1F3D34]"
                        : "border-transparent text-[#4A5F58]"
                    }`}
                  >
                    <span>{label}</span>
                    {count > 0 && (
                      <span className="rounded-full bg-[#E8F4EF] px-1.5 py-0.5 text-[10px] font-bold">
                        {count}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {activeFilterGroup === "tier" && (
                  <div className="space-y-2.5">
                    {[
                      { id: "all", label: `All (${YOGA_POSES.length})` },
                      { id: "essential50", label: "Top 50 Essential" },
                      { id: "freeEasy", label: `Easy Free (${freeEasyCount})` },
                    ].map((opt) => (
                      <label
                        key={opt.id}
                        className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#DCEAE4] p-3 text-xs font-semibold text-[#1F3D34]"
                      >
                        <input
                          type="radio"
                          name="mobileScope"
                          checked={scopeFilter === opt.id}
                          onChange={() =>
                            setScopeFilter(
                              opt.id as "all" | "essential50" | "freeEasy"
                            )
                          }
                          className="accent-[#4EA984]"
                        />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                )}

                {activeFilterGroup === "category" && (
                  <div className="space-y-2">
                    {CATEGORIES.map((cat) => (
                      <label
                        key={cat}
                        className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#DCEAE4] p-2.5 text-xs font-medium text-[#1F3D34]"
                      >
                        <input
                          type="checkbox"
                          checked={selectedCategories.includes(cat)}
                          onChange={() =>
                            toggleItem(
                              selectedCategories,
                              setSelectedCategories,
                              cat
                            )
                          }
                          className="accent-[#4EA984]"
                        />
                        {cat}
                      </label>
                    ))}
                  </div>
                )}

                {activeFilterGroup === "pain" && (
                  <div className="space-y-2">
                    {PAIN_GUIDES.map((g) => (
                      <label
                        key={g.id}
                        className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#DCEAE4] p-2.5 text-xs font-medium text-[#1F3D34]"
                      >
                        <input
                          type="checkbox"
                          checked={selectedPains.includes(g.id)}
                          onChange={() =>
                            toggleItem(selectedPains, setSelectedPains, g.id)
                          }
                          className="accent-[#4EA984]"
                        />
                        {g.shortLabel}
                      </label>
                    ))}
                  </div>
                )}

                {activeFilterGroup === "muscle" && (
                  <div className="space-y-2">
                    {MUSCLE_ZONES.map((m) => (
                      <label
                        key={m}
                        className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#DCEAE4] p-2.5 text-xs font-medium capitalize text-[#1F3D34]"
                      >
                        <input
                          type="checkbox"
                          checked={selectedMuscles.includes(m)}
                          onChange={() =>
                            toggleItem(selectedMuscles, setSelectedMuscles, m)
                          }
                          className="accent-[#4EA984]"
                        />
                        {m}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 border-t border-[#DCEAE4] bg-[#F7FAF8] px-5 py-3.5">
              <button
                type="button"
                onClick={clearAllFilters}
                className="rounded-full border border-[#DCEAE4] bg-white px-5 py-2.5 text-xs font-semibold text-[#4A5F58]"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(false)}
                className="nura-gradient flex-1 rounded-full py-2.5 text-xs font-semibold text-white"
              >
                Apply ({filteredPoses.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
