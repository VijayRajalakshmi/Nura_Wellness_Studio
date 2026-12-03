"use client";

import React, { useState } from "react";
import { ExternalLink } from "lucide-react";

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
  }&ui_infos=0&ui_stop=0&ui_inspector=0&ui_hint=0&ui_theme=dark&dnt=1`;

  return (
    <div className="relative h-full w-full overflow-hidden rounded-3xl bg-[#181715]">
      {!loaded && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#1E1C1A] text-center">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C9A461]/30 border-t-[#C9A461]" />
          <p className="mt-3 text-xs font-medium text-[#DFD4C4]">
            Loading Photorealistic 3D Model...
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

      <a
        href={`https://sketchfab.com/3d-models/${uid}`}
        target="_blank"
        rel="noreferrer"
        className="absolute right-14 top-4 z-20 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[10px] font-medium text-white/80 backdrop-blur-md transition hover:bg-black/70 hover:text-white"
      >
        3D Credit
        <ExternalLink className="h-2.5 w-2.5" />
      </a>
    </div>
  );
}
