"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  ChevronRight,
  HeartPulse,
  Leaf,
  Lock,
  Play,
  Search,
  ShieldAlert,
  Sparkles,
  Wind,
} from "lucide-react";
import { PAIN_GUIDES, PainGuide, PainId } from "@/data/painGuides";
import { SubscriptionTier, YOGA_POSES, YogaPose, YogaRoutine } from "@/data/poses";
import { useSubscription } from "@/context/SubscriptionContext";

interface PainAssistantProps {
  onSelectPose: (pose: YogaPose) => void;
  onStartPainFlow: (routine: YogaRoutine) => void;
  onUpgradeTier: (tier: SubscriptionTier) => void;
}

export default function PainAssistant({
  onSelectPose,
  onStartPainFlow,
  onUpgradeTier,
}: PainAssistantProps) {
  const { hasAccess, doctorConfig } = useSubscription();
  const [selectedPainId, setSelectedPainId] = useState<PainId>("lower-back");
  const [painQuery, setPainQuery] = useState("");

  const filteredGuides = useMemo(() => {
    const q = painQuery.trim().toLowerCase();
    if (!q) return PAIN_GUIDES;
    return PAIN_GUIDES.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.shortLabel.toLowerCase().includes(q) ||
        g.bodyArea.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q)
    );
  }, [painQuery]);

  const activeGuide: PainGuide = useMemo(
    () => PAIN_GUIDES.find((g) => g.id === selectedPainId) ?? PAIN_GUIDES[0],
    [selectedPainId]
  );

  const recommendedPoses = useMemo(() => {
    return YOGA_POSES.filter((p) => p.painTargets.includes(activeGuide.id)).sort(
      (a, b) => {
        // Show free easy yogas first, then essential 50
        if (a.tier === "free" && b.tier !== "free") return -1;
        if (a.tier !== "free" && b.tier === "free") return 1;
        if (a.isEssential50 && !b.isEssential50) return -1;
        if (!a.isEssential50 && b.isEssential50) return 1;
        return 0;
      }
    );
  }, [activeGuide.id]);

  const freeCount = recommendedPoses.filter((p) => p.tier === "free").length;

  const handleLaunchPainFlow = () => {
    const unlockedPoses = recommendedPoses.filter((p) => hasAccess(p.tier));
    if (unlockedPoses.length === 0) {
      onUpgradeTier("therapeutic");
      return;
    }
    const flow: YogaRoutine = {
      id: `pain-flow-${activeGuide.id}`,
      title: `${activeGuide.shortLabel} Relief Flow`,
      subtitle: activeGuide.summary,
      tier: "free",
      durationMinutes: Math.max(4, Math.min(12, unlockedPoses.length * 2)),
      focus: activeGuide.bodyArea,
      poseIds: unlockedPoses.slice(0, 6).map((p) => p.id),
    };
    onStartPainFlow(flow);
  };

  return (
    <section
      id="pain-assistant"
      className="border-y border-[#DCEAE4] bg-[#F4FAF7] py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4EA984]">
              <HeartPulse className="h-3.5 w-3.5" />
              Interactive Pain &amp; Symptom Relief Assistant
            </span>
            <h2 className="font-editorial mt-1 text-3xl font-bold text-[#1F3D34] sm:text-4xl">
              Where Do You Feel Pain or Discomfort Today?
            </h2>
            <p className="mt-2 text-sm text-[#4A5F58]">
              Select any pain or health concern to receive{" "}
              <strong className="text-[#1F3D34]">
                {doctorConfig.studioName}&apos;s
              </strong>{" "}
              curated 3D yoga poses, BNYS naturopathy remedies, and breath
              guidance.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5F58]" />
            <input
              type="text"
              value={painQuery}
              onChange={(e) => setPainQuery(e.target.value)}
              placeholder="Search pain (e.g. sciatica, neck, sleep)"
              className="w-full rounded-full border border-[#DCEAE4] bg-white py-2.5 pl-10 pr-4 text-xs text-[#1F3D34] placeholder:text-[#7E968E] focus:border-[#6BBF9C] focus:outline-none"
            />
          </div>
        </div>

        {/* 14 Pain Condition Selector Pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          {filteredGuides.map((guide) => {
            const active = guide.id === activeGuide.id;
            return (
              <button
                key={guide.id}
                type="button"
                onClick={() => setSelectedPainId(guide.id)}
                className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "nura-gradient border-transparent text-white shadow-xs"
                    : "border-[#DCEAE4] bg-white text-[#2E3F3A] hover:border-[#6BBF9C] hover:bg-[#E8F4EF]"
                }`}
              >
                {guide.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Active Pain Relief Dashboard */}
        <div className="mt-7 grid gap-6 lg:grid-cols-12">
          {/* Left: Doctor's Naturopathy Assessment & Remedies */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#DCEAE4] bg-white p-6 shadow-xs lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#E8F4EF] px-3 py-1 text-[11px] font-semibold text-[#1F3D34]">
                  Target: {activeGuide.bodyArea}
                </span>
                <span className="text-xs font-medium text-[#4A5F58]">
                  {recommendedPoses.length} poses ({freeCount} free easy)
                </span>
              </div>

              <h3 className="font-editorial mt-3 text-2xl font-bold text-[#1F3D34]">
                {activeGuide.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#4A5F58]">
                {activeGuide.summary}
              </p>

              {/* BNYS Naturopathy Home Remedies */}
              <div className="mt-5">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2C4A3F]">
                  <Leaf className="h-3.5 w-3.5 text-[#4EA984]" />
                  Naturopathy Home Remedies &amp; Lifestyle
                </h4>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#2E3F3A]">
                  {activeGuide.naturopathyRemedies.map((rem) => (
                    <li key={rem} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4EA984]" />
                      <span>{rem}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Breath Recommendation */}
              <div className="mt-4 rounded-2xl border border-[#DCEAE4] bg-[#F4FAF7] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F3D34]">
                  <Wind className="h-3.5 w-3.5 text-[#4EA984]" />
                  Recommended Breathwork
                </div>
                <p className="mt-1 text-xs text-[#4A5F58]">
                  {activeGuide.breathRecommendation}
                </p>
              </div>

              {/* Caution */}
              <div className="mt-3 rounded-2xl border border-[#F8B500]/35 bg-[#FFFBF0] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9C7100]">
                  <ShieldAlert className="h-3.5 w-3.5 text-[#F8B500]" />
                  Clinical Safety Note
                </div>
                <p className="mt-1 text-xs text-[#4A5F58]">
                  {activeGuide.cautionNote}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLaunchPainFlow}
              className="nura-gradient mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-semibold text-white shadow-xs transition"
            >
              <Play className="h-3.5 w-3.5" />
              Start Guided 3D Relief Flow ({activeGuide.shortLabel})
            </button>
          </div>

          {/* Right: Matching 3D Poses Grid */}
          <div className="rounded-3xl border border-[#DCEAE4] bg-white p-6 shadow-xs lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-[#1F3D34]">
                Recommended 3D Yoga Asanas for {activeGuide.shortLabel}
              </h4>
              <span className="text-[11px] text-[#4A5F58]">
                Easy yogas are Free · Therapeutic unlock with Sanctuary Pass
              </span>
            </div>

            <div className="mt-4 grid max-h-[470px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
              {recommendedPoses.map((pose) => {
                const unlocked = hasAccess(pose.tier);
                return (
                  <button
                    key={pose.id}
                    type="button"
                    onClick={() => {
                      if (!unlocked) {
                        onUpgradeTier(pose.tier);
                        return;
                      }
                      onSelectPose(pose);
                      document
                        .getElementById("studio")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition ${
                      unlocked
                        ? "border-[#DCEAE4] bg-[#F7FAF8] hover:border-[#6BBF9C]"
                        : "border-[#E3EBE7] bg-white hover:border-[#6BBF9C]/70"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-[#1F3D34]">
                          {pose.name}
                        </span>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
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
                      <div className="mt-0.5 text-[11px] text-[#4A5F58]">
                        {pose.sanskritName} · {pose.category}
                      </div>
                      <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-[#4A5F58]">
                        {pose.naturopathyBenefits[0]}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-[#2C4A3F]">
                      <span className="inline-flex items-center gap-1">
                        {pose.isEssential50 && (
                          <Sparkles className="h-3 w-3 text-[#F8B500]" />
                        )}
                        {unlocked ? "Open in 3D Studio" : "Unlock Full Access"}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-[#4EA984]" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
