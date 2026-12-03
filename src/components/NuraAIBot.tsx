"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bot,
  ChevronRight,
  Lock,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { PAIN_GUIDES, PainGuide } from "@/data/painGuides";
import { SubscriptionTier, YOGA_POSES, YogaPose } from "@/data/poses";
import { useSubscription } from "@/context/SubscriptionContext";
import { speakText, stopSpeaking } from "@/utils/voice";

interface NuraAIBotProps {
  onSelectPose: (pose: YogaPose) => void;
  onUpgradeTier: (tier: SubscriptionTier) => void;
}

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  poses?: YogaPose[];
  remedy?: string;
  breath?: string;
}

const FREE_QUESTION_LIMIT = 2;
const COUNT_STORAGE_KEY = "nura_ai_questions_used_v1";

const QUICK_PROMPTS = [
  "Best easy yoga for lower back pain?",
  "Naturopathy relief for neck & shoulder stiffness",
  "How to calm anxiety & sleep better?",
  "Yoga for thyroid & digestion",
];

function matchPainGuide(query: string): PainGuide | null {
  const q = query.toLowerCase();
  const keywordMap: [string[], PainGuide["id"]][] = [
    [["back", "lumbar", "sciatica", "spine", "disc"], "lower-back"],
    [["neck", "cervical", "shoulder", "frozen", "trapezius"], "neck-shoulder"],
    [["knee", "joint", "arthritis", "cartilage"], "knee-joint"],
    [["upper back", "posture", "hunch", "desk", "slouch"], "upper-back"],
    [["hip", "pelvic", "groin", "piriformis", "psoas"], "hip-pelvic"],
    [["migraine", "headache", "eye", "head"], "migraine-headache"],
    [["digest", "gas", "bloat", "acidity", "gut", "stomach", "constipat"], "digestion-gut"],
    [["stress", "anxiety", "cortisol", "panic", "calm", "mental"], "stress-anxiety"],
    [["sleep", "insomnia", "night", "bedtime", "rest"], "insomnia-sleep"],
    [["thyroid", "pcos", "hormone", "endocrine", "period"], "thyroid-hormone"],
    [["blood pressure", "bp", "hypertension", "heart"], "blood-pressure"],
    [["diabetes", "sugar", "glucose", "metabol", "weight"], "diabetes-metabolism"],
    [["asthma", "breath", "sinus", "lung", "cold", "cough"], "respiratory-asthma"],
    [["wrist", "ankle", "carpal", "fatigue", "tired"], "wrist-fatigue"],
  ];

  for (const [keywords, id] of keywordMap) {
    if (keywords.some((k) => q.includes(k))) {
      return PAIN_GUIDES.find((g) => g.id === id) ?? null;
    }
  }
  return null;
}

function generateWellnessReply(query: string): Omit<ChatMessage, "id" | "role"> {
  const q = query.toLowerCase();

  // 1. Check for specific pain or health condition
  const guide = matchPainGuide(q);
  if (guide) {
    const matchedPoses = YOGA_POSES.filter((p) =>
      p.painTargets.includes(guide.id)
    )
      .sort((a, b) => (a.tier === "free" ? -1 : b.tier === "free" ? 1 : 0))
      .slice(0, 3);

    return {
      text: `For ${guide.title}, ${guide.summary} Here are ${matchedPoses.length} recommended 3D postures you can preview right now:`,
      poses: matchedPoses,
      remedy: guide.naturopathyRemedies[0],
      breath: guide.breathRecommendation,
    };
  }

  // 2. Check for specific pose name or Sanskrit match
  const poseMatches = YOGA_POSES.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.sanskritName.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
  ).slice(0, 3);

  if (poseMatches.length > 0) {
    const top = poseMatches[0];
    return {
      text: `${top.name} (${top.sanskritName}) — ${top.naturopathyBenefits[0]} Key alignment: ${top.alignmentCues[0]}`,
      poses: poseMatches,
      breath: top.breathPattern.label,
    };
  }

  // 3. Morning / Beginner / General wellness
  const starterPoses = YOGA_POSES.filter((p) => p.tier === "free").slice(0, 3);
  return {
    text: "At Nura Wellness Studio, we recommend starting with gentle foundational postures paired with slow nasal breathing. Tap any easy pose below to open it in the 3D Studio:",
    poses: starterPoses,
    remedy:
      "Drink a glass of warm water with a few drops of lemon 20 minutes before morning practice.",
    breath: "Dirga (Three-Part) Yogic Breathing — 4s inhale, 2s hold, 6s exhale.",
  };
}

export default function NuraAIBot({
  onSelectPose,
  onUpgradeTier,
}: NuraAIBotProps) {
  const { tier, hasAccess, doctorConfig } = useSubscription();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [voiceReply, setVoiceReply] = useState(true);
  const [listening, setListening] = useState(false);
  const [usedQuestions, setUsedQuestions] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Namaste! I’m Nura’s AI Yoga & Naturopathy Assistant. Ask me about any pain (back, neck, knee, sleep, thyroid, digestion) or yoga pose — you have 2 free questions to try!",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(COUNT_STORAGE_KEY) || "0");
      if (!Number.isNaN(saved) && saved >= 0) {
        setUsedQuestions(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const isPaidMember = tier !== "free";
  const remainingFree = Math.max(0, FREE_QUESTION_LIMIT - usedQuestions);
  const isLimitReached = !isPaidMember && remainingFree === 0;

  const handleSend = (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text) return;
    if (isLimitReached) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
    };

    const replyData = generateWellnessReply(text);
    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      ...replyData,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");

    if (!isPaidMember) {
      const nextCount = usedQuestions + 1;
      setUsedQuestions(nextCount);
      try {
        localStorage.setItem(COUNT_STORAGE_KEY, String(nextCount));
      } catch {
        // Ignore storage errors
      }
    }

    if (voiceReply) {
      const spoken = `${replyData.text}${
        replyData.remedy ? ` Naturopathy tip: ${replyData.remedy}` : ""
      }`;
      speakText(spoken, { rate: 0.92 });
    }
  };

  const handleVoiceInput = () => {
    if (typeof window === "undefined") return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike })
        .SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        }
      ).webkitSpeechRecognition;

    if (!SpeechRec) {
      setInput("Best easy yoga for lower back pain?");
      return;
    }

    if (listening) {
      setListening(false);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = "en-IN";
      recognition.interimResults = false;
      recognition.onstart = () => setListening(true);
      recognition.onend = () => setListening(false);
      recognition.onerror = () => setListening(false);
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setInput(transcript);
        }
      };
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <>
      {/* Floating Launcher Button (sits cleanly above mobile bottom nav) */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="nura-gradient fixed bottom-20 right-3 z-40 inline-flex items-center gap-2 rounded-full px-4 py-3 text-xs font-semibold text-white shadow-xl transition hover:scale-[1.02] sm:px-5 sm:py-3.5 sm:text-sm lg:bottom-5 lg:right-5"
        >
          <Bot className="h-4 w-4 sm:h-5 sm:w-5" />
          <span>Ask Nura AI</span>
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
            {isPaidMember ? "Unlimited" : `${remainingFree} Free`}
          </span>
        </button>
      )}

      {/* Floating AI Chat Panel */}
      {open && (
        <div className="fixed bottom-20 right-3 z-50 flex h-[74vh] max-h-[540px] w-[calc(100vw-1.5rem)] max-w-md flex-col overflow-hidden rounded-3xl border border-[#DCEAE4] bg-white shadow-2xl lg:bottom-5 lg:right-5">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#1F3D34] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="nura-gradient flex h-9 w-9 items-center justify-center rounded-full">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-bold leading-tight">
                  {doctorConfig.studioName} AI
                </div>
                <div className="text-[11px] text-[#B8E0D2]">
                  {isPaidMember
                    ? "Unlimited Member Access"
                    : `${remainingFree} of ${FREE_QUESTION_LIMIT} free questions left`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  if (voiceReply) stopSpeaking();
                  setVoiceReply((v) => !v);
                }}
                title={voiceReply ? "Mute AI voice" : "Enable AI voice"}
                className="rounded-full p-2 text-[#B8E0D2] transition hover:bg-[#2C5C4F] hover:text-white"
              >
                {voiceReply ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setOpen(false);
                }}
                aria-label="Close AI assistant"
                className="rounded-full p-2 text-[#B8E0D2] transition hover:bg-[#2C5C4F] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto bg-[#F4FAF7] p-4"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "nura-gradient text-white"
                      : "border border-[#DCEAE4] bg-white text-[#2E3F3A]"
                  }`}
                >
                  <p>{msg.text}</p>

                  {msg.remedy && (
                    <div className="mt-2 rounded-xl bg-[#F4FAF7] p-2 text-[11px] text-[#2C4A3F]">
                      <strong>Naturopathy Tip:</strong> {msg.remedy}
                    </div>
                  )}

                  {msg.breath && (
                    <div className="mt-1.5 text-[11px] font-medium text-[#4EA984]">
                      Breathwork: {msg.breath}
                    </div>
                  )}

                  {msg.poses && msg.poses.length > 0 && (
                    <div className="mt-2.5 space-y-1.5">
                      {msg.poses.map((pose) => {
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
                            className="flex w-full items-center justify-between rounded-xl border border-[#DCEAE4] bg-[#F7FAF8] px-2.5 py-2 text-left text-[11px] font-semibold text-[#1F3D34] transition hover:border-[#6BBF9C]"
                          >
                            <span className="flex items-center gap-1.5 truncate">
                              {!unlocked && (
                                <Lock className="h-3 w-3 text-[#9C7100]" />
                              )}
                              {pose.name} ({pose.sanskritName})
                            </span>
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#4EA984]" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* 2-Question Free Paywall Card */}
            {isLimitReached && (
              <div className="rounded-2xl border border-[#6BBF9C] bg-white p-4 text-center shadow-xs">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#E8F4EF] text-[#1F3D34]">
                  <Sparkles className="h-5 w-5 text-[#4EA984]" />
                </div>
                <h4 className="mt-2 text-sm font-bold text-[#1F3D34]">
                  2 Free AI Questions Used
                </h4>
                <p className="mt-1 text-[11px] leading-relaxed text-[#4A5F58]">
                  Activate the <strong>Holistic Sadhana (₹1,499/mo)</strong> or{" "}
                  <strong>Naturopathy Pro (₹4,999/mo)</strong> Sanctuary Pass
                  for unlimited AI Yoga &amp; Naturopathy consultations + 105+
                  3D poses.
                </p>
                <button
                  type="button"
                  onClick={() => onUpgradeTier("sadhana")}
                  className="nura-gradient mt-3 w-full rounded-full py-2.5 text-xs font-semibold text-white transition"
                >
                  Unlock Unlimited AI Pass
                </button>
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          {!isLimitReached && messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#DCEAE4] bg-white px-3 py-2">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => handleSend(qp)}
                  className="rounded-full border border-[#DCEAE4] bg-[#F7FAF8] px-2.5 py-1 text-[10px] font-medium text-[#2C4A3F] transition hover:border-[#6BBF9C] hover:bg-[#E8F4EF]"
                >
                  {qp}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-[#DCEAE4] bg-white p-3"
          >
            <button
              type="button"
              disabled={isLimitReached}
              onClick={handleVoiceInput}
              title="Speak your question"
              className={`rounded-full p-2.5 transition disabled:opacity-40 ${
                listening
                  ? "bg-red-100 text-red-600"
                  : "bg-[#F4FAF7] text-[#2C4A3F] hover:bg-[#E8F4EF]"
              }`}
            >
              {listening ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>

            <input
              type="text"
              disabled={isLimitReached}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isLimitReached
                  ? "Upgrade via GPay QR for unlimited AI..."
                  : "Ask about any pain or yoga pose..."
              }
              className="flex-1 rounded-full border border-[#DCEAE4] bg-[#F7FAF8] px-3.5 py-2 text-xs text-[#1F3D34] placeholder:text-[#7E968E] focus:border-[#6BBF9C] focus:outline-none disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={isLimitReached || !input.trim()}
              aria-label="Send message"
              className="nura-gradient rounded-full p-2.5 text-white transition disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  onresult:
    | ((event: { results?: { 0?: { 0?: { transcript?: string } } } }) => void)
    | null;
  start: () => void;
}
