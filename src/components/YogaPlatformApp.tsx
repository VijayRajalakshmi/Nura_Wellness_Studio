"use client";

import React, { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Activity,
  Award,
  Camera,
  Check,
  ChevronRight,
  Clock,
  Compass,
  Gift,
  Grid3X3,
  Heart,
  Leaf,
  Lock,
  MapPin,
  MessageCircle,
  Play,
  RotateCw,
  Search,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  SUBSCRIPTION_PLANS,
  SubscriptionPlan,
  SubscriptionTier,
  YOGA_POSES,
  YOGA_ROUTINES,
  YogaPose,
  YogaRoutine,
} from "@/data/poses";
import { useSubscription } from "@/context/SubscriptionContext";
import type { CameraPreset, ModelMode } from "@/components/YogaScene3D";
import SketchfabViewer from "@/components/SketchfabViewer";
import BreathTimer from "@/components/BreathTimer";
import GPayCheckoutModal from "@/components/GPayCheckoutModal";
import DoctorSettingsModal from "@/components/DoctorSettingsModal";
import PainAssistant from "@/components/PainAssistant";
import DoctorConsultation from "@/components/DoctorConsultation";
import NuraAIBot from "@/components/NuraAIBot";
import { speakText, stopSpeaking } from "@/utils/voice";

const YogaScene3D = dynamic(() => import("@/components/YogaScene3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[520px] w-full items-center justify-center rounded-3xl bg-[#F4FAF7] text-sm text-[#4A5F58]">
      Loading Nura 3D Studio...
    </div>
  ),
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

export default function YogaPlatformApp() {
  const {
    tier,
    setTier,
    hasAccess,
    doctorConfig,
    payments,
    favorites,
    toggleFavorite,
    completedMinutes,
    addPracticeMinutes,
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

  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">(
    "monthly"
  );
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlan | null>(
    null
  );
  const [doctorModalOpen, setDoctorModalOpen] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedPose: YogaPose = useMemo(
    () => YOGA_POSES.find((p) => p.id === selectedPoseId) ?? YOGA_POSES[0],
    [selectedPoseId]
  );

  const freeEasyCount = useMemo(
    () => YOGA_POSES.filter((p) => p.tier === "free").length,
    []
  );
  const essential50Count = useMemo(
    () => YOGA_POSES.filter((p) => p.isEssential50).length,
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

  const openUpgradeForTier = (requiredTier: SubscriptionTier) => {
    const plan =
      SUBSCRIPTION_PLANS.find((p) => p.id === requiredTier) ??
      SUBSCRIPTION_PLANS[1];
    setCheckoutPlan(plan);
  };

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
      openUpgradeForTier(pose.tier);
      return;
    }
    stopSpeaking();
    setSpeakingPose(false);
    setSelectedPoseId(pose.id);
    setActiveRoutine(null);
  };

  const handleStartRoutine = (routine: YogaRoutine) => {
    if (!hasAccess(routine.tier)) {
      openUpgradeForTier(routine.tier);
      return;
    }
    setActiveRoutine(routine);
    setRoutineIndex(0);
    setSelectedPoseId(routine.poseIds[0]);
    setInspectorTab("routine");
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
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

  const tierLabel =
    tier === "free"
      ? "Free Seeker"
      : tier === "sadhana"
      ? "Holistic Sadhana"
      : "Naturopathy Pro";

  return (
    <div className="min-h-screen bg-white text-[#2E3F3A]">
      {/* Gen-Z Floating Glass Pill Navbar */}
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
        <div className="nura-glass mx-auto flex max-w-7xl items-center justify-between rounded-full border border-[#DCEAE4]/90 px-4 py-2.5 shadow-sm sm:px-6">
          <a href="#top" className="flex items-center gap-2.5">
            <div className="nura-gradient flex h-9 w-9 items-center justify-center rounded-full text-white shadow-xs">
              <Leaf className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-sm font-bold leading-none text-[#1F3D34] sm:text-base">
                <span>{doctorConfig.studioName}</span>
                <span className="hidden rounded-full bg-[#E8F4EF] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#2C4A3F] sm:inline-block">
                  AI + 3D
                </span>
              </div>
              <div className="text-[10px] text-[#4A5F58]">
                Yoga · Naturopathy · Doctor Care
              </div>
            </div>
          </a>

          <nav className="hidden items-center gap-6 text-xs font-semibold text-[#355F52] lg:flex">
            <a href="#studio" className="transition hover:text-[#1F3D34]">
              3D Studio ({YOGA_POSES.length}+)
            </a>
            <a
              href="#pain-assistant"
              className="transition hover:text-[#1F3D34]"
            >
              Pain AI
            </a>
            <a
              href="#consultation"
              className="inline-flex items-center gap-1 text-[#1F3D34] transition hover:text-[#4EA984]"
            >
              <Stethoscope className="h-3.5 w-3.5 text-[#4EA984]" />
              Book Doctor
            </a>
            <a href="#pricing" className="transition hover:text-[#1F3D34]">
              GPay Plans
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDoctorModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCEAE4] bg-white px-3 py-1.5 text-xs font-semibold text-[#2C4A3F] transition hover:border-[#6BBF9C] hover:bg-[#E8F4EF]"
            >
              <Gift className="h-3.5 w-3.5 text-[#4EA984]" />
              <span className="hidden sm:inline">Customize</span>
            </button>

            <a
              href="#pricing"
              className="nura-gradient inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {tierLabel}
            </a>
          </div>
        </div>
      </header>

      {/* Gen-Z Bento Mesh Hero Section */}
      <section
        id="top"
        className="nura-mesh-bg relative -mt-16 overflow-hidden border-b border-[#E3EBE7] pt-24 pb-14 lg:pt-28 lg:pb-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#DCEAE4] bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-[#1F3D34] shadow-2xs">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4EA984] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4EA984]" />
                </span>
                <span>
                  {doctorConfig.studioName} · AI + 3D + BNYS Doctor Sanctuary
                </span>
              </div>

              <h1 className="font-editorial mt-5 text-4xl font-bold leading-[1.08] text-[#1F3D34] sm:text-5xl lg:text-[56px]">
                A Calm Space to{" "}
                <span className="nura-text-gradient">
                  Heal, Move &amp; Breathe
                </span>{" "}
                in AI &amp; 3D.
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#4A5F58] sm:text-base">
                The next-gen Yoga &amp; Naturopathy platform for{" "}
                <strong className="text-[#1F3D34]">
                  Nura Wellness Studio, Chennai
                </strong>
                . Explore <strong className="text-[#1F3D34]">105+ 3D asanas</strong>{" "}
                with multi-model instructors, voice guidance, an AI Pain
                Assistant, and direct{" "}
                <strong className="text-[#1F3D34]">
                  1-on-1 BNYS Doctor Consultations
                </strong>
                .
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#studio"
                  className="nura-gradient inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5"
                >
                  Launch 3D Studio
                  <ChevronRight className="h-4 w-4" />
                </a>
                <a
                  href="#consultation"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1F3D34] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#2C4A3F]"
                >
                  <Stethoscope className="h-4 w-4 text-[#6BBF9C]" />
                  Book Doctor Care
                </a>
                <a
                  href="#pain-assistant"
                  className="inline-flex items-center gap-2 rounded-full border border-[#6BBF9C] bg-white/90 px-5 py-3.5 text-sm font-semibold text-[#1F3D34] transition hover:bg-[#E8F4EF]"
                >
                  Pain Relief AI
                </a>
              </div>
            </div>

            {/* Gen-Z Interactive Bento Card */}
            <div className="lg:col-span-5">
              <div className="nura-glass rounded-3xl border border-[#DCEAE4] p-5 shadow-lg">
                {/* Quick Body Vibe Check */}
                <div className="rounded-2xl bg-[#1F3D34] p-4 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6BBF9C]">
                      Instant Vibe Check
                    </span>
                    <span className="rounded-full bg-[#2C5C4F] px-2 py-0.5 text-[10px] font-semibold text-[#B8E0D2]">
                      Voice + 3D Ready
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-bold">
                    How&apos;s your body feeling right now?
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {[
                      { label: "Stiff Back", poseId: "bhujangasana" },
                      { label: "Desk Neck", poseId: "greeva-sanchalana" },
                      { label: "Stressed / Sleep", poseId: "balasana" },
                      { label: "Gut / Bloating", poseId: "vajrasana" },
                    ].map((vibe) => (
                      <button
                        key={vibe.label}
                        type="button"
                        onClick={() => {
                          setSelectedPoseId(vibe.poseId);
                          setInspectorTab("guide");
                          document
                            .getElementById("studio")
                            ?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="rounded-full bg-white/12 px-3 py-1 text-[11px] font-medium text-[#E6F2ED] transition hover:bg-[#4EA984] hover:text-white"
                      >
                        {vibe.label} →
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bento Metrics */}
                <div className="mt-3 grid grid-cols-4 gap-2">
                  <div className="rounded-2xl bg-white p-3 text-center shadow-2xs">
                    <div className="text-lg font-bold text-[#1F3D34]">
                      {YOGA_POSES.length}+
                    </div>
                    <div className="text-[10px] text-[#4A5F58]">3D Poses</div>
                  </div>
                  <div className="rounded-2xl bg-white p-3 text-center shadow-2xs">
                    <div className="text-lg font-bold text-[#4EA984]">4</div>
                    <div className="text-[10px] text-[#4A5F58]">3D Models</div>
                  </div>
                  <div className="rounded-2xl bg-white p-3 text-center shadow-2xs">
                    <div className="text-lg font-bold text-[#1F3D34]">14</div>
                    <div className="text-[10px] text-[#4A5F58]">Pain AI</div>
                  </div>
                  <div className="rounded-2xl bg-white p-3 text-center shadow-2xs">
                    <div className="text-lg font-bold text-[#F8B500]">
                      {completedMinutes}m
                    </div>
                    <div className="text-[10px] text-[#4A5F58]">Streak</div>
                  </div>
                </div>

                {/* Tier Preview Switcher */}
                <div className="mt-3 rounded-2xl border border-[#DCEAE4] bg-white p-3.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#1F3D34]">
                      Demo Tier Switcher
                    </span>
                    <span className="text-[#4A5F58]">
                      Free = {freeEasyCount} Easy Yogas + 2 AI Qs
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {(
                      ["free", "sadhana", "therapeutic"] as SubscriptionTier[]
                    ).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTier(t)}
                        className={`rounded-xl px-2 py-1.5 text-xs font-semibold capitalize transition ${
                          tier === t
                            ? "nura-gradient text-white"
                            : "border border-[#DCEAE4] bg-[#F7FAF8] text-[#4A5F58] hover:bg-[#E8F4EF]"
                        }`}
                      >
                        {t === "therapeutic" ? "Pro (105+)" : t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 3D Studio Section */}
      <section
        id="studio"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4EA984]">
              Multi-Model Interactive 3D Workspace
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-bold text-[#1F3D34] sm:text-4xl">
              3D Asana &amp; Alignment Studio
            </h2>
          </div>
          <p className="text-xs text-[#4A5F58]">
            Switch between 4 3D models · Drag 360° · Scroll to zoom · Search
            105+ yogas by name or pain
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Multi-Model 3D Canvas & Controls */}
          <div className="flex flex-col gap-3 lg:col-span-7">
            {/* Multi-Model Switcher Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DCEAE4] bg-[#F7FAF8] px-3 py-2">
              <div className="flex flex-wrap items-center gap-1 rounded-xl bg-white p-1">
                {(
                  [
                    ["photoreal", "Photoreal 3D"],
                    ["avatar-female", "Female 3D"],
                    ["avatar-athletic", "Athletic 3D"],
                    ["anatomy", "Anatomy"],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewerMode(mode)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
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
                  className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                    speakingPose
                      ? "nura-gradient text-white"
                      : "bg-white text-[#2C4A3F] hover:bg-[#E8F4EF]"
                  }`}
                >
                  {speakingPose ? (
                    <>
                      <VolumeX className="h-3.5 w-3.5" />
                      Stop Voice
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-[#4EA984]" />
                      Voice Guide
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                    autoRotate
                      ? "bg-[#E8F4EF] text-[#1F3D34]"
                      : "bg-white text-[#4A5F58]"
                  }`}
                >
                  <RotateCw className="h-3.5 w-3.5 text-[#4EA984]" />
                  Auto-Spin
                </button>
              </div>
            </div>

            <div className="relative h-[520px] w-full rounded-3xl border border-[#DCEAE4] bg-[#181715] shadow-sm sm:h-[560px]">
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

              {/* Top-left Pose Overlay Badge */}
              <div className="pointer-events-none absolute left-4 top-4 z-20 rounded-2xl border border-[#DCEAE4]/90 bg-white/92 px-4 py-2.5 backdrop-blur-md">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#4EA984]">
                  {selectedPose.isEssential50 && !customModelName && (
                    <Sparkles className="h-3 w-3 text-[#F8B500]" />
                  )}
                  <span>
                    {customModelName
                      ? "Custom 3D Model"
                      : selectedPose.sanskritName}
                  </span>
                </div>
                <div className="text-lg font-bold leading-tight text-[#1F3D34] sm:text-xl">
                  {customModelName ?? selectedPose.name}
                </div>
                {!customModelName && (
                  <div className="mt-1 flex flex-wrap gap-1">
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
                className="absolute right-4 top-4 z-20 rounded-full border border-[#DCEAE4] bg-white/92 p-2.5 text-[#4A5F58] backdrop-blur-md transition hover:text-[#4EA984]"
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
                <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DCEAE4] bg-white/92 p-2.5 backdrop-blur-md">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="mr-1 hidden items-center gap-1 pl-1.5 text-[11px] font-semibold text-[#4A5F58] sm:inline-flex">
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
                        className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                          cameraPreset === key
                            ? "nura-gradient text-white"
                            : "bg-[#F4FAF7] text-[#4A5F58] hover:text-[#1F3D34]"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setViewerMode("anatomy");
                        setShowMuscles((v) => !v);
                      }}
                      className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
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
                      className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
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
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E8F4EF] text-[#4EA984]">
                  <Upload className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#1F3D34]">
                    Custom 3D Instructor (.GLB / .GLTF)
                  </div>
                  <div className="text-[11px] text-[#4A5F58]">
                    {customModelName
                      ? `Loaded: ${customModelName}`
                      : "Upload any custom Blender or Mixamo 3D yoga model anytime."}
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
                    className="inline-flex items-center gap-1 rounded-full border border-[#DCEAE4] bg-white px-3 py-1.5 text-xs font-semibold text-[#4A5F58] hover:text-[#1F3D34]"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (!hasAccess("therapeutic")) {
                      openUpgradeForTier("therapeutic");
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
          <div className="flex flex-col rounded-3xl border border-[#DCEAE4] bg-[#F7FAF8] p-5 shadow-sm lg:col-span-5">
            {/* Tabs */}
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

            {/* Tab 1: 105+ Pose Library with Search & Scope Filters */}
            {inspectorTab === "poses" && (
              <div className="mt-4 flex flex-1 flex-col">
                {/* Search Input */}
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4A5F58]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search 105+ yogas or pain (e.g. Cobra, neck, sleep)"
                    className="w-full rounded-xl border border-[#DCEAE4] bg-white py-2 pl-9 pr-3 text-xs text-[#1F3D34] placeholder:text-[#7E968E] focus:border-[#6BBF9C] focus:outline-none"
                  />
                </div>

                {/* Scope Filter Row */}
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
                    Top 50 Essential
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

                {/* Category Chips */}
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
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition ${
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
                                pose.tier === "free"
                                  ? "bg-[#E8F4EF] text-[#1F3D34]"
                                  : unlocked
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
                  {filteredPoses.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#DCEAE4] bg-white p-6 text-center text-xs text-[#4A5F58]">
                      No matching poses. Try clearing the search or category
                      filter.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab 2: Naturopathy & Alignment Guide */}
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

            {/* Tab 3: Guided Flow Player */}
            {inspectorTab === "routine" && (
              <div className="mt-4 flex flex-1 flex-col justify-between space-y-4">
                {activeRoutine ? (
                  <>
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4EA984]">
                          Active Relief Protocol
                        </span>
                        <span className="text-xs font-medium text-[#4A5F58]">
                          Pose {routineIndex + 1} of{" "}
                          {activeRoutine.poseIds.length}
                        </span>
                      </div>
                      <h3 className="font-editorial mt-1 text-xl font-bold text-[#1F3D34]">
                        {activeRoutine.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#4A5F58]">
                        {activeRoutine.subtitle}
                      </p>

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
                              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                                isCurrent
                                  ? "border-[#4EA984] bg-[#E8F4EF] font-semibold text-[#1F3D34]"
                                  : "border-[#DCEAE4] bg-white text-[#4A5F58]"
                              }`}
                            >
                              <span>
                                {idx + 1}. {p.name} ({p.sanskritName})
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
                          Previous Pose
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
                      Start our Easy Morning Starter or pick any condition from
                      the Pain Relief Assistant below.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleStartRoutine(YOGA_ROUTINES[0])}
                      className="nura-gradient mt-4 rounded-full px-5 py-2.5 text-xs font-semibold text-white transition"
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

      {/* Interactive 14-Condition Pain & Symptom Relief Assistant */}
      <PainAssistant
        onSelectPose={(pose) => {
          setSelectedPoseId(pose.id);
          setActiveRoutine(null);
          setInspectorTab("guide");
        }}
        onStartPainFlow={handleStartRoutine}
        onUpgradeTier={openUpgradeForTier}
      />

      {/* 1-on-1 BNYS Doctor Consultation Booking */}
      <DoctorConsultation />

      {/* Guided Naturopathy Protocols Section */}
      <section id="routines" className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4EA984]">
              Curated Studio Flows
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-bold text-[#1F3D34] sm:text-4xl">
              Therapeutic Yoga &amp; Naturopathy Protocols
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {YOGA_ROUTINES.map((routine) => {
              const unlocked = hasAccess(routine.tier);
              return (
                <div
                  key={routine.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#DCEAE4] bg-[#F7FAF8] p-6 transition hover:border-[#6BBF9C]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#2C4A3F]">
                        {routine.durationMinutes} min · {routine.poseIds.length}{" "}
                        poses
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${
                          unlocked
                            ? "bg-[#E8F4EF] text-[#1F3D34]"
                            : "bg-[#FFF6DA] text-[#9C7100]"
                        }`}
                      >
                        {!unlocked && <Lock className="h-2.5 w-2.5" />}
                        {routine.tier === "free"
                          ? "Easy Free"
                          : routine.tier === "sadhana"
                          ? "Sadhana"
                          : "Naturopathy Pro"}
                      </span>
                    </div>

                    <h3 className="mt-4 text-xl font-bold text-[#1F3D34]">
                      {routine.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#4A5F58]">
                      {routine.subtitle}
                    </p>
                    <div className="mt-3 text-[11px] font-semibold text-[#4EA984]">
                      Focus: {routine.focus}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleStartRoutine(routine)}
                    className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold transition ${
                      unlocked
                        ? "nura-gradient text-white"
                        : "border border-[#6BBF9C] bg-white text-[#1F3D34] hover:bg-[#E8F4EF]"
                    }`}
                  >
                    {unlocked ? (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        Play in 3D Studio
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        Unlock with GPay QR
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Membership & GPay UPI Pricing Section */}
      <section
        id="pricing"
        className="border-t border-[#DCEAE4] bg-[#F4FAF7] py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4EA984]">
              Direct GPay &amp; UPI Membership
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-bold text-[#1F3D34] sm:text-4xl">
              Nura Wellness 3D Memberships
            </h2>
            <p className="mt-3 text-sm text-[#4A5F58]">
              Basic easy yogas are always free. Upgrade via Google Pay / UPI QR
              directly to{" "}
              <strong className="text-[#1F3D34]">
                {doctorConfig.upiPayeeName}
              </strong>{" "}
              to unlock all 105+ poses &amp; full Pain Relief flows.
            </p>

            <div className="mt-6 inline-flex items-center rounded-full border border-[#DCEAE4] bg-white p-1">
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  billingCycle === "monthly"
                    ? "nura-gradient text-white"
                    : "text-[#4A5F58]"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("annual")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  billingCycle === "annual"
                    ? "nura-gradient text-white"
                    : "text-[#4A5F58]"
                }`}
              >
                Annual (2 Months Free)
              </button>
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const price =
                billingCycle === "monthly" ? plan.monthlyInr : plan.annualInr;
              const isCurrent = tier === plan.id;
              const isHighlighted = plan.id === "therapeutic";

              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col justify-between rounded-3xl border bg-white p-7 ${
                    isHighlighted
                      ? "border-[#4EA984] shadow-lg"
                      : "border-[#DCEAE4]"
                  }`}
                >
                  <div>
                    {plan.badge && (
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-[11px] font-semibold ${
                          isHighlighted
                            ? "nura-gradient text-white"
                            : "bg-[#E8F4EF] text-[#1F3D34]"
                        }`}
                      >
                        {plan.badge}
                      </span>
                    )}

                    <h3 className="mt-3 text-2xl font-bold text-[#1F3D34]">
                      {plan.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#4A5F58]">
                      {plan.tagline}
                    </p>

                    <div className="mt-5 flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-[#1F3D34]">
                        ₹{price.toLocaleString("en-IN")}
                      </span>
                      {price > 0 && (
                        <span className="text-xs text-[#4A5F58]">
                          /{billingCycle === "monthly" ? "month" : "year"}
                        </span>
                      )}
                    </div>

                    <ul className="mt-6 space-y-2.5 text-xs text-[#2E3F3A]">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4EA984]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8">
                    {isCurrent ? (
                      <div className="w-full rounded-full border border-[#6BBF9C] bg-[#E8F4EF] py-3 text-center text-xs font-semibold text-[#1F3D34]">
                        Current Active Plan
                      </div>
                    ) : plan.id === "free" ? (
                      <button
                        type="button"
                        onClick={() => setTier("free")}
                        className="w-full rounded-full border border-[#DCEAE4] bg-white py-3 text-xs font-semibold text-[#2C4A3F] transition hover:bg-[#E8F4EF]"
                      >
                        Switch to Free Seeker
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setCheckoutPlan(plan)}
                        className="nura-gradient w-full rounded-full py-3 text-xs font-semibold text-white shadow-xs transition"
                      >
                        Pay ₹{price.toLocaleString("en-IN")} via GPay QR
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recent UPI Receipts */}
          {payments.length > 0 && (
            <div className="mt-10 rounded-2xl border border-[#DCEAE4] bg-white p-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#2C4A3F]">
                Recent GPay / UPI Activations
              </h4>
              <div className="mt-3 divide-y divide-[#E8F4EF] text-xs">
                {payments.slice(0, 3).map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2"
                  >
                    <span className="font-semibold capitalize text-[#1F3D34]">
                      {p.tier} ({p.billingCycle}) — ₹{p.amountInr}
                    </span>
                    <span className="font-mono text-[#4A5F58]">
                      UTR: {p.utr}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Authentic Nura Wellness Studio Forest Footer */}
      <footer className="bg-[#1F3D34] text-[#E6F2ED]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2 text-lg font-bold text-[#B8E0D2]">
                <Leaf className="h-5 w-5 text-[#6BBF9C]" />
                {doctorConfig.studioName}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#D6EBE3]">
                A peaceful sanctuary in Chennai where Yoga &amp; Naturopathy
                become a calm, guided way of living — now enhanced with
                interactive 3D posture guidance.
              </p>
              <button
                type="button"
                onClick={() => setDoctorModalOpen(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#355F52] bg-[#2C5C4F]/60 px-3.5 py-1.5 text-xs font-semibold text-[#E6F2ED] transition hover:bg-[#2C5C4F]"
              >
                <Gift className="h-3.5 w-3.5 text-[#6BBF9C]" />
                Edit Doctor &amp; GPay UPI Settings
              </button>
            </div>

            <div className="space-y-2 text-xs text-[#D6EBE3]">
              <h4 className="font-semibold text-[#B8E0D2]">
                Studio Location &amp; Timings
              </h4>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#6BBF9C]" />
                <span>
                  Arumbakkam, Chennai – 600106 (Serving Anna Nagar, Vadapalani
                  &amp; Koyambedu)
                </span>
              </p>
              <p className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#6BBF9C]" />
                <span>
                  Morning: 5:30 AM – 7:30 AM · Evening: 5:30 PM – 7:30 PM
                </span>
              </p>
            </div>

            <div className="space-y-3 text-xs text-[#D6EBE3]">
              <h4 className="font-semibold text-[#B8E0D2]">
                Connect with Nura Wellness
              </h4>
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://wa.me/919025785623"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp +91 90257 85623
                </a>
                <a
                  href="https://www.instagram.com/nura_wellness_/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#355F52] bg-[#2C5C4F] px-4 py-2 text-xs font-semibold text-[#E6F2ED] transition hover:bg-[#355F52]"
                >
                  @nura_wellness_
                </a>
              </div>
              <p className="text-[11px] text-[#B5D6CA]">
                © {new Date().getFullYear()} {doctorConfig.studioName}. All
                rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals & Floating AI Bot */}
      <GPayCheckoutModal
        plan={checkoutPlan}
        billingCycle={billingCycle}
        onClose={() => setCheckoutPlan(null)}
      />
      <DoctorSettingsModal
        open={doctorModalOpen}
        onClose={() => setDoctorModalOpen(false)}
      />
      <NuraAIBot
        onSelectPose={(pose) => {
          stopSpeaking();
          setSpeakingPose(false);
          setSelectedPoseId(pose.id);
          setActiveRoutine(null);
          setInspectorTab("guide");
        }}
        onUpgradeTier={openUpgradeForTier}
      />
    </div>
  );
}
