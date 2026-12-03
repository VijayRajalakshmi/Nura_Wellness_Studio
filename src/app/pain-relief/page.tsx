"use client";

import React from "react";
import { useRouter } from "next/navigation";
import PainAssistant from "@/components/PainAssistant";
import { useSubscription } from "@/context/SubscriptionContext";

export default function PainReliefPage() {
  const router = useRouter();
  const { openCheckout, setPendingPoseId, setPendingRoutine } =
    useSubscription();

  return (
    <div className="min-h-[75vh]">
      <PainAssistant
        onSelectPose={(pose) => {
          setPendingPoseId(pose.id);
          router.push("/studio");
        }}
        onStartPainFlow={(routine) => {
          setPendingRoutine(routine);
          router.push("/studio");
        }}
        onUpgradeTier={(tier) => openCheckout(tier, "monthly")}
      />
    </div>
  );
}
