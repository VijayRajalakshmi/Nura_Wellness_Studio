"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { SUBSCRIPTION_PLANS, SubscriptionTier } from "@/data/poses";
import { useSubscription } from "@/context/SubscriptionContext";

export default function PricingPage() {
  const { tier, setTier, doctorConfig, payments, openCheckout } =
    useSubscription();
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">(
    "monthly"
  );

  return (
    <section className="min-h-[78vh] bg-[#F4FAF7] py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4EF] px-3 py-1 text-xs font-semibold text-[#1F3D34]">
            ❄ Holiday Wellness Offer · Instant Activation
          </span>
          <h1 className="font-editorial mt-3 text-3xl font-bold text-[#1F3D34] sm:text-5xl">
            Nura Sanctuary Pass
          </h1>
          <p className="mt-3 text-sm text-[#4A5F58]">
            Easy beginner yogas are always free. Upgrade to the{" "}
            <strong className="text-[#1F3D34]">Sanctuary Pass</strong> to unlock
            all 105+ 3D asanas, 14 Pain-Relief flows &amp; Unlimited AI
            guidance.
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
                className={`relative flex flex-col justify-between rounded-3xl border bg-white p-6 sm:p-7 ${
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

                  <h2 className="mt-3 text-2xl font-bold text-[#1F3D34]">
                    {plan.name}
                  </h2>
                  <p className="mt-1 text-xs text-[#4A5F58]">{plan.tagline}</p>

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
                      onClick={() => openCheckout(plan, billingCycle)}
                      className="nura-gradient w-full rounded-full py-3 text-xs font-semibold text-white shadow-xs transition"
                    >
                      Activate {plan.name} · ₹{price.toLocaleString("en-IN")}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Demo Tier Switcher */}
        <div className="mx-auto mt-10 max-w-lg rounded-2xl border border-[#DCEAE4] bg-white p-4 text-center">
          <div className="text-xs font-semibold text-[#1F3D34]">
            Demo Preview — Test Any Tier Instantly
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {(["free", "sadhana", "therapeutic"] as SubscriptionTier[]).map(
              (t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTier(t)}
                  className={`rounded-xl py-2 text-xs font-semibold capitalize transition ${
                    tier === t
                      ? "nura-gradient text-white"
                      : "border border-[#DCEAE4] bg-[#F7FAF8] text-[#4A5F58]"
                  }`}
                >
                  {t === "therapeutic" ? "Pro (₹4,999)" : t === "sadhana" ? "Sadhana (₹1,499)" : "Free (₹0)"}
                </button>
              )
            )}
          </div>
        </div>

        {/* Recent UPI Receipts */}
        {payments.length > 0 && (
          <div className="mt-8 rounded-2xl border border-[#DCEAE4] bg-white p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2C4A3F]">
              Recent GPay / UPI Activations
            </h3>
            <div className="mt-3 divide-y divide-[#E8F4EF] text-xs">
              {payments.slice(0, 5).map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2"
                >
                  <span className="font-semibold capitalize text-[#1F3D34]">
                    {p.tier} ({p.billingCycle}) — ₹
                    {p.amountInr.toLocaleString("en-IN")}
                  </span>
                  <span className="font-mono text-[#4A5F58]">UTR: {p.utr}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
