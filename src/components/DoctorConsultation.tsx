"use client";

import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Video,
} from "lucide-react";
import { useSubscription } from "@/context/SubscriptionContext";

interface ConsultOption {
  id: "video" | "clinic" | "chronic";
  title: string;
  subtitle: string;
  duration: string;
  priceInr: number;
  badge?: string;
}

const CONSULT_OPTIONS: ConsultOption[] = [
  {
    id: "video",
    title: "1-on-1 Video Consultation",
    subtitle: "Live posture check + custom 3D yoga & naturopathy plan",
    duration: "30 mins",
    priceInr: 499,
    badge: "Most Booked",
  },
  {
    id: "clinic",
    title: "In-Clinic Visit (Chennai)",
    subtitle: "Arumbakkam studio assessment, diet chart & therapy guidance",
    duration: "45 mins",
    priceInr: 699,
  },
  {
    id: "chronic",
    title: "Chronic Pain & Hormone Protocol",
    subtitle: "Deep BNYS consultation + 7-day WhatsApp doctor follow-up",
    duration: "45 mins + 7d",
    priceInr: 999,
    badge: "Complete Care",
  },
];

const CONCERNS = [
  "Lower Back & Sciatica",
  "Neck & Posture",
  "Thyroid & PCOS",
  "Stress & Sleep",
  "Digestion & Gut",
  "Knee & Joints",
  "Weight & Metabolism",
  "General Wellness",
];

const DAYS = ["Today", "Tomorrow", "This Saturday", "This Sunday"];
const SLOTS = [
  "6:30 AM",
  "8:00 AM",
  "10:30 AM",
  "5:30 PM",
  "6:30 PM",
  "7:30 PM",
];

export default function DoctorConsultation() {
  const { doctorConfig } = useSubscription();
  const [selectedType, setSelectedType] = useState<ConsultOption>(
    CONSULT_OPTIONS[0]
  );
  const [concern, setConcern] = useState<string>(CONCERNS[0]);
  const [day, setDay] = useState<string>(DAYS[1]);
  const [slot, setSlot] = useState<string>(SLOTS[3]);
  const [patientName, setPatientName] = useState<string>("");
  const [patientPhone, setPatientPhone] = useState<string>("");
  const [booked, setBooked] = useState<boolean>(false);

  const upiNote = `Nura Consult - ${selectedType.title} (${day} ${slot})`;
  const upiUrl = `upi://pay?pa=${encodeURIComponent(
    doctorConfig.upiId
  )}&pn=${encodeURIComponent(
    doctorConfig.upiPayeeName
  )}&am=${selectedType.priceInr}&cu=INR&tn=${encodeURIComponent(upiNote)}`;

  const whatsappText = encodeURIComponent(
    `Namaste ${doctorConfig.studioName}! I would like to confirm a ${selectedType.title} (₹${selectedType.priceInr}).\nName: ${
      patientName || "Guest"
    }\nPhone: ${patientPhone || "Not provided"}\nConcern: ${concern}\nPreferred Slot: ${day} at ${slot}`
  );
  const whatsappHref = `https://wa.me/919025785623?text=${whatsappText}`;

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    setBooked(true);
  };

  return (
    <section
      id="consultation"
      className="relative overflow-hidden border-y border-[#DCEAE4] bg-white py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4EF] px-3 py-1 text-xs font-semibold text-[#1F3D34]">
              <Stethoscope className="h-3.5 w-3.5 text-[#4EA984]" />
              1-on-1 BNYS Doctor Consultation
            </span>
            <h2 className="font-editorial mt-3 text-3xl font-bold text-[#1F3D34] sm:text-4xl">
              Personal Yoga &amp; Naturopathy Doctor Care
            </h2>
            <p className="mt-2 text-sm text-[#4A5F58]">
              Pair our 3D AI studio with real clinical guidance from{" "}
              <strong className="text-[#1F3D34]">
                {doctorConfig.doctorName}
              </strong>
              . Book a live video session or visit our Arumbakkam, Chennai
              studio.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-[#DCEAE4] bg-[#F4FAF7] px-4 py-2.5 text-xs text-[#2C4A3F]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4EA984] opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#4EA984]" />
            </span>
            <span>Accepting online &amp; Chennai clinic slots today</span>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Left: Consultation Types & Doctor Credentials Bento */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            {CONSULT_OPTIONS.map((opt) => {
              const active = opt.id === selectedType.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSelectedType(opt);
                    setBooked(false);
                  }}
                  className={`group rounded-3xl border p-5 text-left transition duration-200 hover:-translate-y-0.5 ${
                    active
                      ? "border-[#4EA984] bg-[#F4FAF7] shadow-md"
                      : "border-[#DCEAE4] bg-white hover:border-[#6BBF9C]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
                          active
                            ? "nura-gradient text-white"
                            : "bg-[#E8F4EF] text-[#1F3D34]"
                        }`}
                      >
                        {opt.id === "clinic" ? (
                          <MapPin className="h-4 w-4" />
                        ) : opt.id === "video" ? (
                          <Video className="h-4 w-4" />
                        ) : (
                          <Sparkles className="h-4 w-4" />
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#1F3D34]">
                          {opt.title}
                        </div>
                        <div className="text-[11px] text-[#4A5F58]">
                          {opt.duration}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-[#1F3D34]">
                        ₹{opt.priceInr}
                      </div>
                      {opt.badge && (
                        <span className="inline-block whitespace-nowrap rounded-full bg-[#E8F4EF] px-2 py-0.5 text-[9px] font-bold uppercase text-[#1F3D34]">
                          {opt.badge}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#4A5F58]">
                    {opt.subtitle}
                  </p>
                </button>
              );
            })}

            <div className="rounded-3xl bg-[#1F3D34] p-5 text-[#E6F2ED]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#6BBF9C]">
                <ShieldCheck className="h-4 w-4" />
                Why Consult a BNYS Physician?
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#D6EBE3]">
                Receive a root-cause naturopathic diet, hydrotherapy, and
                personalized 3D asana prescription tailored to your body,
                reports, and daily schedule — zero side effects.
              </p>
            </div>
          </div>

          {/* Right: Interactive Slot Picker & Instant GPay / WhatsApp Booking */}
          <div className="rounded-3xl border border-[#DCEAE4] bg-[#F7FAF8] p-6 shadow-xs lg:col-span-7">
            {booked ? (
              <div className="flex h-full flex-col items-center justify-center py-4 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F4EF] text-[#4EA984]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="mt-3 text-2xl font-bold text-[#1F3D34]">
                  Slot Reserved — Complete via GPay or WhatsApp
                </h3>
                <p className="mt-1 max-w-md text-xs text-[#4A5F58]">
                  <strong>{selectedType.title}</strong> for{" "}
                  <strong>{concern}</strong> on <strong>{day}</strong> at{" "}
                  <strong>{slot}</strong>.
                </p>

                <div className="mt-5 grid w-full max-w-md items-center gap-4 rounded-2xl border border-[#DCEAE4] bg-white p-4 sm:grid-cols-2">
                  <div className="flex flex-col items-center">
                    <div className="qr-keep-white rounded-xl bg-white p-2">
                      <QRCodeSVG
                        value={upiUrl}
                        size={132}
                        bgColor="#FFFFFF"
                        fgColor="#1F3D34"
                      />
                    </div>
                    <span className="mt-2 text-[11px] font-semibold text-[#1F3D34]">
                      Scan GPay ₹{selectedType.priceInr}
                    </span>
                    <code className="text-[10px] text-[#4A5F58]">
                      {doctorConfig.upiId}
                    </code>
                  </div>
                  <div className="space-y-2.5 text-left">
                    <div className="text-xs font-semibold text-[#1F3D34]">
                      Instant WhatsApp Confirmation
                    </div>
                    <p className="text-[11px] text-[#4A5F58]">
                      Tap below to send your slot &amp; GPay screenshot straight
                      to Nura Wellness Studio.
                    </p>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Confirm on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => setBooked(false)}
                      className="w-full rounded-full border border-[#DCEAE4] py-2 text-[11px] font-semibold text-[#4A5F58] hover:text-[#1F3D34]"
                    >
                      Change Slot
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBook} className="space-y-5">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#2C4A3F]">
                    1. Primary Health or Pain Concern
                  </label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {CONCERNS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setConcern(c)}
                        className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                          concern === c
                            ? "nura-gradient text-white shadow-2xs"
                            : "border border-[#DCEAE4] bg-white text-[#2E3F3A] hover:border-[#6BBF9C]"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2C4A3F]">
                      <Calendar className="h-3.5 w-3.5 text-[#4EA984]" />
                      2. Choose Day
                    </label>
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      {DAYS.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setDay(d)}
                          className={`rounded-xl py-2 text-xs font-semibold transition ${
                            day === d
                              ? "bg-[#1F3D34] text-white"
                              : "border border-[#DCEAE4] bg-white text-[#4A5F58] hover:border-[#6BBF9C]"
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2C4A3F]">
                      <Clock className="h-3.5 w-3.5 text-[#4EA984]" />
                      3. Pick Time Slot
                    </label>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {SLOTS.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSlot(s)}
                          className={`rounded-xl py-2 text-[11px] font-semibold transition ${
                            slot === s
                              ? "nura-gradient text-white"
                              : "border border-[#DCEAE4] bg-white text-[#4A5F58] hover:border-[#6BBF9C]"
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5F58]">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder="Enter your name"
                      className="mt-1 w-full rounded-xl border border-[#DCEAE4] bg-white px-3.5 py-2.5 text-xs text-[#1F3D34] focus:border-[#6BBF9C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5F58]">
                      WhatsApp / Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={patientPhone}
                      onChange={(e) => setPatientPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="mt-1 w-full rounded-xl border border-[#DCEAE4] bg-white px-3.5 py-2.5 text-xs text-[#1F3D34] focus:border-[#6BBF9C] focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="nura-gradient flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold text-white shadow-sm transition"
                >
                  Reserve {selectedType.title} · ₹{selectedType.priceInr}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
