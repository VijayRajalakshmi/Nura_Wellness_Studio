"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Box,
  Clock,
  Crown,
  Gift,
  HeartPulse,
  Home,
  Leaf,
  MapPin,
  MessageCircle,
  Moon,
  Snowflake,
  Sparkles,
  Stethoscope,
  Sun,
} from "lucide-react";
import { useSubscription } from "@/context/SubscriptionContext";
import GPayCheckoutModal from "@/components/GPayCheckoutModal";
import DoctorSettingsModal from "@/components/DoctorSettingsModal";
import NuraAIBot from "@/components/NuraAIBot";
import FestiveSnowfall from "@/components/FestiveSnowfall";
import NuraLoader from "@/components/NuraLoader";

const NAV_ITEMS = [
  { href: "/", label: "Home", mobileLabel: "Home", icon: Home },
  { href: "/studio", label: "3D Studio", mobileLabel: "3D Studio", icon: Box },
  {
    href: "/pain-relief",
    label: "Pain AI",
    mobileLabel: "Pain AI",
    icon: HeartPulse,
  },
  {
    href: "/consultation",
    label: "Book Doctor",
    mobileLabel: "Doctor",
    icon: Stethoscope,
  },
  {
    href: "/pricing",
    label: "Sanctuary Pass",
    mobileLabel: "Pass",
    icon: Crown,
  },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [snowEnabled, setSnowEnabled] = useState(true);

  const {
    tier,
    doctorConfig,
    theme,
    toggleTheme,
    checkoutPlan,
    checkoutCycle,
    openCheckout,
    closeCheckout,
    doctorModalOpen,
    setDoctorModalOpen,
    setPendingPoseId,
  } = useSubscription();

  const tierLabel =
    tier === "free" ? "Free" : tier === "sadhana" ? "Sadhana" : "Pro";

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#2E3F3A]">
      {/* Unique Lotus & Prana Splash Loader */}
      <NuraLoader splash />

      {/* Gentle Christmas Snowfall & Gold Sparkles */}
      <FestiveSnowfall enabled={snowEnabled} />

      {/* Razor-Clean Gen-Z Floating Capsule Header */}
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="nura-glass mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full border border-[#DCEAE4]/90 px-3.5 py-2 shadow-[0_8px_32px_rgba(31,61,52,0.08)] sm:px-5 sm:py-2.5">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <div className="nura-gradient relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white shadow-xs sm:h-9 sm:w-9">
              <Leaf className="h-4 w-4" />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#F8B500]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 truncate text-xs font-bold tracking-tight text-[#1F3D34] sm:text-sm">
                <span className="truncate">{doctorConfig.studioName}</span>
              </div>
              <div className="hidden truncate text-[10px] font-medium text-[#4A5F58] sm:block">
                AI · 3D Yoga · Naturopathy
              </div>
            </div>
          </Link>

          {/* Desktop Capsule Nav */}
          <nav className="hidden items-center gap-1 rounded-full bg-[#F4FAF7]/90 p-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#1F3D34] text-white shadow-xs"
                      : "text-[#355F52] hover:bg-white hover:text-[#1F3D34]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Christmas Snow, Dark/Light, Customize, Tier */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSnowEnabled((s) => !s)}
              aria-label="Toggle holiday snowfall animation"
              title={snowEnabled ? "Holiday snow: On" : "Holiday snow: Off"}
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition sm:h-9 sm:w-9 ${
                snowEnabled
                  ? "border-[#6BBF9C] bg-[#E8F4EF] text-[#1F3D34]"
                  : "border-[#DCEAE4] bg-white text-[#4A5F58]"
              }`}
            >
              <Snowflake className="h-3.5 w-3.5 text-[#4EA984]" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark or light mode"
              title={
                theme === "dark"
                  ? "Switch to Light Mode"
                  : "Switch to Dark Mode"
              }
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DCEAE4] bg-white text-[#1F3D34] transition hover:border-[#6BBF9C] hover:bg-[#E8F4EF] sm:h-9 sm:w-9"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-[#F8B500]" />
              ) : (
                <Moon className="h-4 w-4 text-[#2C4A3F]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setDoctorModalOpen(true)}
              aria-label="Customize studio settings"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#DCEAE4] bg-white text-[#2C4A3F] transition hover:border-[#6BBF9C] hover:bg-[#E8F4EF] sm:inline-flex"
            >
              <Gift className="h-3.5 w-3.5 text-[#4EA984]" />
            </button>

            <Link
              href="/pricing"
              className="nura-gradient inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-xs font-semibold text-white shadow-xs transition sm:h-9"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{tierLabel}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="flex-1">{children}</main>

      {/* Modern Gen-Z Bento Dark Forest Footer */}
      <footer className="relative overflow-hidden bg-[#0E201A] pb-24 pt-12 text-[#E6F2ED] lg:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Top Holiday CTA Bento Strip */}
          <div className="mb-8 flex flex-col items-start justify-between gap-4 rounded-3xl border border-[#24473B] bg-gradient-to-r from-[#173329] via-[#1F3D34] to-[#173329] p-6 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F8B500]">
                ❄ Festive Wellness Gift
              </div>
              <h3 className="mt-2 text-xl font-bold text-white sm:text-2xl">
                Ready for Pain-Free Movement &amp; Mindful Calm?
              </h3>
              <p className="mt-1 text-xs text-[#B8E0D2]">
                Start free with 18 easy 3D yogas, or unlock all 105+ asanas &amp;
                unlimited AI care with the Sanctuary Pass.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/pricing"
                className="nura-gradient inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition"
              >
                <Crown className="h-3.5 w-3.5" />
                View Sanctuary Pass
              </Link>
              <Link
                href="/consultation"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#355F52] bg-white/5 px-5 py-2.5 text-xs font-semibold text-[#E6F2ED] transition hover:bg-white/10"
              >
                Book Doctor
              </Link>
            </div>
          </div>

          {/* 3-Column Bento Grid */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-[#1E3B30] bg-[#132922] p-5">
              <div className="flex items-center gap-2 text-base font-bold text-white">
                <Leaf className="h-4 w-4 text-[#6BBF9C]" />
                {doctorConfig.studioName}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#B8E0D2]">
                Chennai’s next-gen Yoga &amp; Naturopathy sanctuary blending
                authentic BNYS doctor care with interactive 3D &amp; AI
                guidance.
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-full bg-white/8 px-3 py-1 text-[11px] font-medium text-[#D6EBE3] transition hover:bg-[#4EA984] hover:text-white"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[#1E3B30] bg-[#132922] p-5 text-xs text-[#D6EBE3]">
              <h4 className="font-semibold text-white">
                Chennai Studio &amp; Timings
              </h4>
              <p className="mt-3 flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#6BBF9C]" />
                <span>
                  Arumbakkam, Chennai – 600106 (Anna Nagar, Vadapalani &amp;
                  Koyambedu)
                </span>
              </p>
              <p className="mt-2.5 flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#6BBF9C]" />
                <span>
                  Morning: 5:30 AM – 7:30 AM · Evening: 5:30 PM – 7:30 PM
                </span>
              </p>
              <button
                type="button"
                onClick={() => setDoctorModalOpen(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#2C5C4F] bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-[#B8E0D2] transition hover:bg-white/10"
              >
                <Gift className="h-3.5 w-3.5 text-[#6BBF9C]" />
                Personalize Doctor &amp; UPI
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-[#1E3B30] bg-[#132922] p-5 text-xs text-[#D6EBE3]">
              <div>
                <h4 className="font-semibold text-white">Direct Connect</h4>
                <p className="mt-1.5 text-[#B8E0D2]">
                  Instant booking &amp; wellness queries on WhatsApp or
                  Instagram.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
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
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#2C5C4F] bg-white/5 px-3.5 py-2 text-xs font-semibold text-[#E6F2ED] transition hover:bg-white/10"
                  >
                    @nura_wellness_
                  </a>
                </div>
              </div>
              <p className="mt-4 text-[11px] text-[#7DA898]">
                © 2026 {doctorConfig.studioName} · Crafted with care.
              </p>
            </div>
          </div>

          {/* Gen-Z Oversized Subtle Wordmark */}
          <div className="pointer-events-none mt-8 select-none text-center text-3xl font-bold tracking-[0.22em] text-white/[0.06] sm:text-6xl">
            NURA WELLNESS
          </div>
        </div>
      </footer>

      {/* Mobile Native-Style Bottom Navigation Bar (< lg) */}
      <nav
        aria-label="Mobile navigation"
        className="nura-mobile-bar fixed bottom-0 left-0 right-0 z-40 border-t border-[#DCEAE4] px-2 py-1.5 lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center rounded-2xl py-1.5 text-[10px] font-semibold transition ${
                  active
                    ? "bg-[#E8F4EF] text-[#1F3D34]"
                    : "text-[#4A5F58] hover:text-[#1F3D34]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active ? "text-[#4EA984]" : "text-[#4A5F58]"
                  }`}
                />
                <span className="mt-0.5 truncate">{item.mobileLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Global Modals & Floating AI Bot */}
      <GPayCheckoutModal
        plan={checkoutPlan}
        billingCycle={checkoutCycle}
        onClose={closeCheckout}
      />
      <DoctorSettingsModal
        open={doctorModalOpen}
        onClose={() => setDoctorModalOpen(false)}
      />
      <NuraAIBot
        onSelectPose={(pose) => {
          setPendingPoseId(pose.id);
          router.push("/studio");
        }}
        onUpgradeTier={(t) => openCheckout(t, "monthly")}
      />
    </div>
  );
}
