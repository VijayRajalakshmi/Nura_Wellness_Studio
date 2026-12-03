"use client";

import React, { useState } from "react";

interface SketchfabViewerProps {
  uid: string;
  title: string;
  autoRotate: boolean;
}

export default function SketchfabViewer({
  uid,
  title,
  autoRotate,
}: SketchfabViewerProps) {
  const [loaded, setLoaded] = useState(false);

  const embedUrl = `https://sketchfab.com/models/${uid}/embed?autostart=1&preload=1&autospin=${
    autoRotate ? "0.18" : "0"
  }&ui_infos=0&ui_stop=0&ui_inspector=0&ui_hint=0&ui_watermark=0&ui_watermark_link=0&ui_theme=dark&dnt=1`;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#141816]">
      {!loaded && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#141816] text-center">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#6BBF9C]/25 border-t-[#6BBF9C]" />
          <p className="mt-3 text-xs font-medium text-[#B8E0D2]">
            Loading 3D Posture...
          </p>
        </div>
      )}

      <iframe
        key={`${uid}-${autoRotate ? "spin" : "still"}`}
        title={title}
        src={embedUrl}
        onLoad={() => setLoaded(true)}
        allow="autoplay; fullscreen; xr-spatial-tracking"
        allowFullScreen
        className="h-full w-full border-0"
      />
    </div>
  );
}
