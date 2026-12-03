"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Box,
  Crown,
  HeartPulse,
  Play,
  Sparkles,
  Stethoscope,
  Volume2,
} from "lucide-react";
import { YOGA_POSES } from "@/data/poses";
import { useSubscription } from "@/context/SubscriptionContext";
import SketchfabViewer from "@/components/SketchfabViewer";

const HERO_PREVIEW_POSES = [
  {
    id: "bhujangasana",
    label: "Cobra Pose",
    sanskrit: "Bhujangasana",
    focus: "Spine & Chest Relief",
    uid: "2f1e3867b56d4d738886f81c21dd0412",
  },
  {
    id: "vrikshasana",
    label: "Tree Pose",
    sanskrit: "Vrikshasana",
    focus: "Balance & Calm Focus",
    uid: "8971e68b3b70483987c05e861825c48b",
  },
  {
    id: "sukhasana",
    label: "Lotus Seat",
    sanskrit: "Sukhasana",
    focus: "Pranayama & Stress Reset",
    uid: "341d8e21e6dc4d32a1c9f170402a5e44",
  },
];

const MARQUEE_TAGS = [
  "105+ 3D Yoga Asanas",
  "Lower Back & Sciatica Relief",
  "BNYS Doctor Consultations",
  "Voice-Guided Pranayama",
  "Neck & Desk Posture Care",
  "Thyroid & Hormonal Harmony",
  "Deep Sleep & Stress Reset",
  "4 Interactive 3D Models",
];

export default function HomePage() {
  const router = useRouter();
  const { doctorConfig, setPendingPoseId } = useSubscription();
  const [heroPoseIdx, setHeroPoseIdx] = useState(0);

  const activeHeroPose = HERO_PREVIEW_POSES[heroPoseIdx];

  const openPose = (poseId: string) => {
    setPendingPoseId(poseId);
    router.push("/studio");
  };

  return (
    <div className="overflow-x-hidden">
      {/* =====================================================================
          HERO: AIRY EDITORIAL TYPOGRAPHY + LIVE INTERACTIVE 3D STAGE
          ===================================================================== */}
      <section className="nura-mesh-bg relative -mt-16 pb-16 pt-28 sm:pb-24 sm:pt-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Copy — Clean, Spacious, High-Impact */}
            <div className="nura-fade-up lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#DCEAE4] bg-white/90 px-4 py-1.5 text-xs font-semibold text-[#1F3D34] shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-[#4EA984]" />
                <span>{doctorConfig.studioName} · Chennai</span>
              </div>

              <h1 className="font-editorial mt-6 text-4xl font-bold leading-[1.08] text-[#1F3D34] sm:text-5xl lg:text-[58px]">
                Heal, Move &amp; Breathe in{" "}
                <span className="nura-text-gradient">Living 3D.</span>
              </h1>

              <p className="mt-6 max-w-lg text-base leading-relaxed text-[#4A5F58]">
                A calm, modern Yoga &amp; Naturopathy sanctuary blending{" "}
                <strong className="font-semibold text-[#1F3D34]">
                  105+ interactive 3D postures
                </strong>
                , gentle voice guidance, AI pain relief, and personal{" "}
                <strong className="font-semibold text-[#1F3D34]">
                  BNYS Doctor consultations
                </strong>
                .
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/studio"
                  className="nura-gradient inline-flex items-center gap-2 rounded-full px-7 py-4 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5"
                >
                  Open 3D Studio
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/consultation"
                  className="inline-flex items-center gap-2 rounded-full border border-[#DCEAE4] bg-white px-7 py-4 text-sm font-semibold text-[#1F3D34] shadow-2xs transition hover:-translate-y-0.5 hover:border-[#6BBF9C]"
                >
                  <Stethoscope className="h-4 w-4 text-[#4EA984]" />
                  Book Doctor
                </Link>
              </div>

              {/* Clean, Quiet Trust Metrics (No heavy boxes) */}
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#DCEAE4] pt-6">
                <div>
                  <div className="text-xl font-bold text-[#1F3D34]">
                    {YOGA_POSES.length}+
                  </div>
                  <div className="text-xs text-[#4A5F58]">3D Yoga Asanas</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-[#1F3D34]">14</div>
                  <div className="text-xs text-[#4A5F58]">Pain Relief Guides</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-[#1F3D34]">4</div>
                  <div className="text-xs text-[#4A5F58]">3D Human Models</div>
                </div>
              </div>
            </div>

            {/* Right: Live Interactive 3D Showcase Stage (Zero-Overlap Cinema Frame) */}
            <div className="nura-fade-up nura-delay-2 lg:col-span-6">
              <div className="overflow-hidden rounded-[32px] border border-[#DCEAE4] bg-[#111C18] shadow-[0_24px_60px_rgba(31,61,52,0.16)]">
                {/* Clean Integrated Stage Header (No overlap on 3D canvas) */}
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-white">
                  <div>
                    <div className="text-[11px] font-medium text-[#6BBF9C]">
                      {activeHeroPose.sanskrit} · {activeHeroPose.focus}
                    </div>
                    <div className="text-base font-bold leading-tight">
                      {activeHeroPose.label}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openPose(activeHeroPose.id)}
                    className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#B8E0D2] transition hover:bg-[#4EA984] hover:text-white"
                  >
                    Full Studio
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Unobstructed 3D Canvas */}
                <div className="h-[360px] w-full sm:h-[430px]">
                  <SketchfabViewer
                    uid={activeHeroPose.uid}
                    title={activeHeroPose.label}
                    autoRotate
                  />
                </div>

                {/* Clean Bottom Pose Switcher Pill */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0D1613] px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    {HERO_PREVIEW_POSES.map((p, idx) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setHeroPoseIdx(idx)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          idx === heroPoseIdx
                            ? "nura-gradient text-white"
                            : "bg-white/8 text-[#B8E0D2] hover:bg-white/15 hover:text-white"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] text-[#7DA898]">
                    Drag 360° · Scroll to Zoom
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SMOOTH KINETIC WELLNESS MARQUEE
          ===================================================================== */}
      <div className="overflow-hidden border-b border-[#DCEAE4] bg-white py-5">
        <div className="nura-marquee items-center gap-4">
          {[...MARQUEE_TAGS, ...MARQUEE_TAGS].map((tag, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-2 rounded-full border border-[#DCEAE4] bg-[#F7FAF8] px-5 py-2 text-xs font-semibold text-[#2C4A3F]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#4EA984]" />
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* =====================================================================
          SPACIOUS 2-COLUMN EDITORIAL BENTO GRID (NO CRAMPED BOXES)
          ===================================================================== */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4EA984]">
            Designed for Effortless Healing
          </p>
          <h2 className="font-editorial mt-3 text-3xl font-bold leading-tight text-[#1F3D34] sm:text-4xl">
            Four calm spaces, one complete sanctuary.
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {/* Card 1: Deep Forest Emerald Hero Card — 3D Studio */}
          <Link
            href="/studio"
            className="nura-bento-card group flex flex-col justify-between rounded-[32px] bg-[#1F3D34] p-8 text-white shadow-md sm:p-10"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="nura-gradient flex h-12 w-12 items-center justify-center rounded-2xl text-white">
                  <Box className="h-6 w-6" />
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#B8E0D2]">
                  <Volume2 className="h-3.5 w-3.5 text-[#6BBF9C]" />
                  Voice Guided
                </span>
              </div>
              <h3 className="mt-8 text-2xl font-bold sm:text-3xl">
                Interactive 3D Yoga Studio
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#D6EBE3]">
                Switch seamlessly between Photoreal 3D, Female 3D, Athletic 3D,
                and glowing Anatomy muscle focus across 105+ therapeutic
                postures.
              </p>
            </div>
            <div className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#6BBF9C]">
              Enter 3D Studio
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Card 2: Soft Mint Surface — Pain Relief AI */}
          <Link
            href="/pain-relief"
            className="nura-bento-card group flex flex-col justify-between rounded-[32px] border border-[#DCEAE4] bg-[#F4FAF7] p-8 sm:p-10"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#4EA984] shadow-2xs">
                  <HeartPulse className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-[#E8F4EF] px-3.5 py-1.5 text-xs font-semibold text-[#1F3D34]">
                  14 Conditions
                </span>
              </div>
              <h3 className="mt-8 text-2xl font-bold text-[#1F3D34] sm:text-3xl">
                AI Pain &amp; Symptom Assistant
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#4A5F58]">
                Select lower back, sciatica, neck stiffness, thyroid, digestion,
                or sleep to get instant BNYS naturopathy home remedies and
                guided 3D flows.
              </p>
            </div>
            <div className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#1F3D34]">
              Explore Pain Relief AI
              <ArrowRight className="h-4 w-4 text-[#4EA984] transition group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Card 3: Clean Crisp White — 1-on-1 BNYS Doctor Care */}
          <Link
            href="/consultation"
            className="nura-bento-card group flex flex-col justify-between rounded-[32px] border border-[#DCEAE4] bg-white p-8 shadow-xs sm:p-10"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F4EF] text-[#1F3D34]">
                  <Stethoscope className="h-6 w-6 text-[#4EA984]" />
                </div>
                <span className="rounded-full bg-[#F4FAF7] px-3.5 py-1.5 text-xs font-semibold text-[#2C4A3F]">
                  Video &amp; Chennai Clinic
                </span>
              </div>
              <h3 className="mt-8 text-2xl font-bold text-[#1F3D34] sm:text-3xl">
                1-on-1 BNYS Doctor Care
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#4A5F58]">
                Book a personal video session or in-clinic visit at Arumbakkam,
                Chennai for root-cause naturopathic diet, therapy, and custom
                3D prescriptions.
              </p>
            </div>
            <div className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#1F3D34]">
              Book Doctor Slot (From ₹499)
              <ArrowRight className="h-4 w-4 text-[#4EA984] transition group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Card 4: Luminous Mint Gradient — Sanctuary Pass */}
          <Link
            href="/pricing"
            className="nura-bento-card nura-gradient group flex flex-col justify-between rounded-[32px] p-8 text-white shadow-md sm:p-10"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-white backdrop-blur-sm">
                  <Crown className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-white/20 px-3.5 py-1.5 text-xs font-semibold text-white">
                  ❄ Holiday Pass
                </span>
              </div>
              <h3 className="mt-8 text-2xl font-bold sm:text-3xl">
                Nura Sanctuary Pass
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/90">
                Begin free with 18 Easy beginner yogas and 2 free AI questions.
                Unlock all 105+ asanas and Unlimited AI from ₹1,499/month.
              </p>
            </div>
            <div className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-white">
              View Sanctuary Pass
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </div>
          </Link>
        </div>
      </section>

      {/* =====================================================================
          CALM "HOW ARE YOU FEELING TODAY?" QUICK-START BAND
          ===================================================================== */}
      <section className="border-t border-[#DCEAE4] bg-[#F4FAF7] py-20">
        <div className="mx-auto max-w-5xl px-5 text-center sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4EA984]">
            Instant 3D Practice
          </p>
          <h2 className="font-editorial mt-3 text-3xl font-bold text-[#1F3D34] sm:text-4xl">
            How is your body feeling right now?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#4A5F58]">
            Tap a feeling below to open a gentle, easy-to-follow 3D posture with
            voice cues right away.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Stiff Lower Back",
                pose: "Cobra Pose",
                poseId: "bhujangasana",
              },
              {
                title: "Tight Neck & Desk",
                pose: "Neck Mobility",
                poseId: "greeva-sanchalana",
              },
              {
                title: "Stressed or Restless",
                pose: "Child's Pose",
                poseId: "balasana",
              },
              {
                title: "Heavy Digestion",
                pose: "Vajrasana Seat",
                poseId: "vajrasana",
              },
            ].map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => openPose(item.poseId)}
                className="nura-bento-card flex flex-col items-start rounded-3xl border border-[#DCEAE4] bg-white p-6 text-left hover:border-[#6BBF9C] hover:shadow-md"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#E8F4EF] text-[#4EA984]">
                  <Play className="h-4 w-4" />
                </span>
                <span className="mt-4 text-base font-bold text-[#1F3D34]">
                  {item.title}
                </span>
                <span className="mt-1 text-xs text-[#4A5F58]">
                  Try {item.pose} in 3D →
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
