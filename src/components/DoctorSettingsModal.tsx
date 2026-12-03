"use client";

import React, { useState } from "react";
import { Gift, Save, X } from "lucide-react";
import {
  DoctorConfig,
  useSubscription,
} from "@/context/SubscriptionContext";

interface DoctorSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function DoctorSettingsModal({
  open,
  onClose,
}: DoctorSettingsModalProps) {
  const { doctorConfig, updateDoctorConfig } = useSubscription();
  const [form, setForm] = useState<DoctorConfig>(doctorConfig);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateDoctorConfig(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F3D34]/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#DCEAE4] bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close personalization modal"
          className="absolute right-4 top-4 rounded-full p-2 text-[#4A5F58] transition hover:bg-[#E8F4EF] hover:text-[#1F3D34]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F4EF] px-3 py-1 text-xs font-semibold text-[#1F3D34]">
          <Gift className="h-3.5 w-3.5 text-[#4EA984]" />
          Personalize Nura Wellness Studio
        </div>
        <h3 className="font-editorial mt-3 text-2xl font-bold text-[#1F3D34]">
          Doctor &amp; GPay UPI Settings
        </h3>
        <p className="mt-1 text-sm text-[#4A5F58]">
          Customize her name, credentials, studio branding, and GPay UPI ID so
          every QR code pays directly to her account.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4A5F58]">
                Doctor&apos;s Name
              </label>
              <input
                type="text"
                value={form.doctorName}
                onChange={(e) =>
                  setForm({ ...form, doctorName: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#DCEAE4] bg-white px-3 py-2 text-sm text-[#1F3D34] focus:border-[#6BBF9C] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A5F58]">
                Credentials / Title
              </label>
              <input
                type="text"
                value={form.doctorCredentials}
                onChange={(e) =>
                  setForm({ ...form, doctorCredentials: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#DCEAE4] bg-white px-3 py-2 text-sm text-[#1F3D34] focus:border-[#6BBF9C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A5F58]">
              Studio / Brand Name
            </label>
            <input
              type="text"
              value={form.studioName}
              onChange={(e) =>
                setForm({ ...form, studioName: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-[#DCEAE4] bg-white px-3 py-2 text-sm text-[#1F3D34] focus:border-[#6BBF9C] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4A5F58]">
                GPay / UPI ID
              </label>
              <input
                type="text"
                value={form.upiId}
                onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                placeholder="nurawellness@okaxis"
                className="mt-1 w-full rounded-xl border border-[#DCEAE4] bg-white px-3 py-2 font-mono text-sm text-[#1F3D34] focus:border-[#6BBF9C] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A5F58]">
                UPI Payee Name
              </label>
              <input
                type="text"
                value={form.upiPayeeName}
                onChange={(e) =>
                  setForm({ ...form, upiPayeeName: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#DCEAE4] bg-white px-3 py-2 text-sm text-[#1F3D34] focus:border-[#6BBF9C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A5F58]">
              Personal Gift Dedication Note
            </label>
            <textarea
              rows={2}
              value={form.giftNote}
              onChange={(e) => setForm({ ...form, giftNote: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#DCEAE4] bg-white px-3 py-2 text-sm text-[#1F3D34] focus:border-[#6BBF9C] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="nura-gradient inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-white transition"
          >
            <Save className="h-4 w-4" />
            Save Personalization
          </button>
        </form>
      </div>
    </div>
  );
}
