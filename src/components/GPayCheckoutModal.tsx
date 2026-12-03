"use client";

import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import { SubscriptionPlan } from "@/data/poses";
import { useSubscription } from "@/context/SubscriptionContext";

interface GPayCheckoutModalProps {
  plan: SubscriptionPlan | null;
  billingCycle: "monthly" | "annual";
  onClose: () => void;
}

export default function GPayCheckoutModal({
  plan,
  billingCycle,
  onClose,
}: GPayCheckoutModalProps) {
  const { doctorConfig, recordUpiPayment } = useSubscription();
  const [copied, setCopied] = useState(false);
  const [utr, setUtr] = useState("");
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  if (!plan) return null;

  const amount =
    billingCycle === "monthly" ? plan.monthlyInr : plan.annualInr;
  const note = `${doctorConfig.studioName} - ${plan.name} (${billingCycle})`;
  const upiUrl = `upi://pay?pa=${encodeURIComponent(
    doctorConfig.upiId
  )}&pn=${encodeURIComponent(
    doctorConfig.upiPayeeName
  )}&am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(doctorConfig.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = utr.trim();
    if (cleaned.length < 6) {
      setError("Please enter your Google Pay / UPI Transaction ID (UTR).");
      return;
    }
    setError("");
    recordUpiPayment({
      tier: plan.id,
      amountInr: amount,
      billingCycle,
      utr: cleaned,
    });
    setConfirmed(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F3D34]/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#DCEAE4] bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close payment modal"
          className="absolute right-4 top-4 rounded-full p-2 text-[#4A5F58] transition hover:bg-[#E8F4EF] hover:text-[#1F3D34]"
        >
          <X className="h-5 w-5" />
        </button>

        {confirmed ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F4EF] text-[#4EA984]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h3 className="font-editorial mt-4 text-3xl font-bold text-[#1F3D34]">
              Membership Activated
            </h3>
            <p className="mt-2 text-sm text-[#4A5F58]">
              Welcome to <strong className="text-[#1F3D34]">{plan.name}</strong>
              . All postures, pain protocols, and 3D models in this tier are now
              unlocked.
            </p>
            <div className="mt-5 rounded-2xl border border-[#DCEAE4] bg-[#F4FAF7] p-4 text-left text-xs text-[#4A5F58]">
              <div className="flex justify-between py-1">
                <span>Amount Paid</span>
                <span className="font-semibold text-[#1F3D34]">₹{amount}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>UPI Reference (UTR)</span>
                <span className="font-mono font-semibold text-[#1F3D34]">
                  {utr}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span>Payee</span>
                <span className="font-semibold text-[#1F3D34]">
                  {doctorConfig.upiPayeeName}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="nura-gradient mt-6 w-full rounded-full py-3 text-sm font-semibold text-white transition"
            >
              Return to 3D Yoga Studio
            </button>
          </div>
        ) : (
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F4EF] px-3 py-1 text-xs font-semibold text-[#1F3D34]">
              <Smartphone className="h-3.5 w-3.5 text-[#4EA984]" />
              GPay &amp; UPI QR Checkout
            </div>
            <h3 className="font-editorial mt-3 text-3xl font-bold text-[#1F3D34]">
              {plan.name}
            </h3>
            <p className="mt-1 text-sm text-[#4A5F58]">
              Scan with Google Pay, PhonePe, Paytm, or any UPI app to pay{" "}
              <strong className="text-[#1F3D34]">
                ₹{amount.toLocaleString("en-IN")}
              </strong>{" "}
              ({billingCycle}).
            </p>

            {/* QR Card */}
            <div className="mt-5 flex flex-col items-center rounded-2xl border border-[#DCEAE4] bg-[#F4FAF7] p-5">
              <div className="qr-keep-white rounded-2xl bg-white p-3 shadow-xs">
                <QRCodeSVG
                  value={upiUrl}
                  size={196}
                  bgColor="#FFFFFF"
                  fgColor="#1F3D34"
                  level="M"
                />
              </div>
              <div className="mt-3 text-center">
                <div className="text-xs font-semibold text-[#1F3D34]">
                  {doctorConfig.upiPayeeName}
                </div>
                <div className="mt-1 flex items-center justify-center gap-2">
                  <code className="rounded-md bg-white px-2.5 py-1 text-xs text-[#1F3D34]">
                    {doctorConfig.upiId}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 rounded-md border border-[#DCEAE4] bg-white px-2 py-1 text-xs font-medium text-[#2C4A3F] hover:bg-[#E8F4EF]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              <a
                href={upiUrl}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#6BBF9C] bg-white px-4 py-2 text-xs font-semibold text-[#1F3D34] transition hover:bg-[#E8F4EF]"
              >
                Open directly in GPay / UPI App
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Step 2: UTR Confirmation */}
            <form onSubmit={handleConfirm} className="mt-5 space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5F58]">
                  Step 2 — Enter GPay / UPI Transaction ID (UTR)
                </label>
                <input
                  type="text"
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  placeholder="Enter 12-digit UTR (or DEMO123456)"
                  className="mt-1.5 w-full rounded-xl border border-[#DCEAE4] bg-white px-3.5 py-2.5 text-xs text-[#1F3D34] placeholder:text-[#7E968E] focus:border-[#6BBF9C] focus:outline-none sm:text-sm"
                />
                {error && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="nura-gradient w-full rounded-full px-4 py-3 text-xs font-semibold text-white transition sm:text-sm"
              >
                Verify &amp; Unlock {plan.name}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#4A5F58]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#4EA984]" />
                Direct zero-fee UPI transfer to {doctorConfig.upiPayeeName}.
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
