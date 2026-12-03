"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  SUBSCRIPTION_PLANS,
  SubscriptionPlan,
  SubscriptionTier,
  TIER_RANK,
  YogaRoutine,
} from "@/data/poses";

export interface DoctorConfig {
  doctorName: string;
  doctorCredentials: string;
  studioName: string;
  upiId: string;
  upiPayeeName: string;
  giftNote: string;
}

export interface PaymentRecord {
  id: string;
  tier: SubscriptionTier;
  amountInr: number;
  billingCycle: "monthly" | "annual";
  utr: string;
  paidAt: string;
}

interface SubscriptionContextValue {
  tier: SubscriptionTier;
  setTier: (tier: SubscriptionTier) => void;
  hasAccess: (required: SubscriptionTier) => boolean;
  doctorConfig: DoctorConfig;
  updateDoctorConfig: (next: DoctorConfig) => void;
  payments: PaymentRecord[];
  recordUpiPayment: (record: Omit<PaymentRecord, "id" | "paidAt">) => void;
  favorites: string[];
  toggleFavorite: (poseId: string) => void;
  completedMinutes: number;
  addPracticeMinutes: (mins: number) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  checkoutPlan: SubscriptionPlan | null;
  checkoutCycle: "monthly" | "annual";
  openCheckout: (
    tierOrPlan: SubscriptionTier | SubscriptionPlan,
    cycle?: "monthly" | "annual"
  ) => void;
  closeCheckout: () => void;
  doctorModalOpen: boolean;
  setDoctorModalOpen: (open: boolean) => void;
  pendingPoseId: string | null;
  setPendingPoseId: (id: string | null) => void;
  pendingRoutine: YogaRoutine | null;
  setPendingRoutine: (r: YogaRoutine | null) => void;
}

const DEFAULT_DOCTOR_CONFIG: DoctorConfig = {
  doctorName: "Nura Yoga & Naturopathy Physician",
  doctorCredentials: "BNYS — Yoga & Naturopathy · Arumbakkam, Chennai",
  studioName: "Nura Wellness Studio",
  upiId: "nurawellness@okaxis",
  upiPayeeName: "Nura Wellness Studio",
  giftNote:
    "A Calm Space to Heal, Move & Breathe — Dedicated 3D Yoga & Naturopathy Sanctuary for Nura Wellness Studio, Chennai.",
};

const STORAGE_KEY = "nura_wellness_3d_v1";
const THEME_KEY = "nura_theme_v1";

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

export function SubscriptionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [tier, setTier] = useState<SubscriptionTier>("free");
  const [doctorConfig, setDoctorConfig] =
    useState<DoctorConfig>(DEFAULT_DOCTOR_CONFIG);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [favorites, setFavorites] = useState<string[]>([
    "bhujangasana",
    "sukhasana",
  ]);
  const [completedMinutes, setCompletedMinutes] = useState<number>(15);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlan | null>(
    null
  );
  const [checkoutCycle, setCheckoutCycle] = useState<"monthly" | "annual">(
    "monthly"
  );
  const [doctorModalOpen, setDoctorModalOpen] = useState<boolean>(false);
  const [pendingPoseId, setPendingPoseId] = useState<string | null>(null);
  const [pendingRoutine, setPendingRoutine] = useState<YogaRoutine | null>(
    null
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.tier) setTier(parsed.tier);
        if (parsed.doctorConfig) {
          setDoctorConfig({ ...DEFAULT_DOCTOR_CONFIG, ...parsed.doctorConfig });
        }
        if (Array.isArray(parsed.payments)) setPayments(parsed.payments);
        if (Array.isArray(parsed.favorites)) setFavorites(parsed.favorites);
        if (typeof parsed.completedMinutes === "number") {
          setCompletedMinutes(parsed.completedMinutes);
        }
      }
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
        document.documentElement.setAttribute("data-theme", savedTheme);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          tier,
          doctorConfig,
          payments,
          favorites,
          completedMinutes,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [tier, doctorConfig, payments, favorites, completedMinutes, hydrated]);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore
    }
  };

  const hasAccess = (required: SubscriptionTier) =>
    TIER_RANK[tier] >= TIER_RANK[required];

  const updateDoctorConfig = (next: DoctorConfig) => {
    setDoctorConfig(next);
  };

  const recordUpiPayment = (record: Omit<PaymentRecord, "id" | "paidAt">) => {
    const newRecord: PaymentRecord = {
      ...record,
      id: `UPI-${Date.now()}`,
      paidAt: new Date().toISOString(),
    };
    setPayments((prev) => [newRecord, ...prev]);
    setTier(record.tier);
  };

  const toggleFavorite = (poseId: string) => {
    setFavorites((prev) =>
      prev.includes(poseId)
        ? prev.filter((id) => id !== poseId)
        : [...prev, poseId]
    );
  };

  const addPracticeMinutes = (mins: number) => {
    setCompletedMinutes((prev) => prev + mins);
  };

  const openCheckout = (
    tierOrPlan: SubscriptionTier | SubscriptionPlan,
    cycle: "monthly" | "annual" = "monthly"
  ) => {
    const plan =
      typeof tierOrPlan === "string"
        ? SUBSCRIPTION_PLANS.find((p) => p.id === tierOrPlan) ??
          SUBSCRIPTION_PLANS[1]
        : tierOrPlan;
    setCheckoutCycle(cycle);
    setCheckoutPlan(plan);
  };

  const closeCheckout = () => setCheckoutPlan(null);

  return (
    <SubscriptionContext.Provider
      value={{
        tier,
        setTier,
        hasAccess,
        doctorConfig,
        updateDoctorConfig,
        payments,
        recordUpiPayment,
        favorites,
        toggleFavorite,
        completedMinutes,
        addPracticeMinutes,
        theme,
        toggleTheme,
        checkoutPlan,
        checkoutCycle,
        openCheckout,
        closeCheckout,
        doctorModalOpen,
        setDoctorModalOpen,
        pendingPoseId,
        setPendingPoseId,
        pendingRoutine,
        setPendingRoutine,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) {
    throw new Error("useSubscription must be used inside SubscriptionProvider");
  }
  return ctx;
}
