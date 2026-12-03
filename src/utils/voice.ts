"use client";

let cachedVoice: SpeechSynthesisVoice | null = null;

function pickCalmVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return cachedVoice;

  const preferred = [
    (v: SpeechSynthesisVoice) =>
      /en-IN/i.test(v.lang) && /female|heera|neerja|google/i.test(v.name),
    (v: SpeechSynthesisVoice) =>
      /en-GB|en-US/i.test(v.lang) &&
      /google.*female|samantha|aria|jenny|zira|natural/i.test(v.name),
    (v: SpeechSynthesisVoice) => /en-IN/i.test(v.lang),
    (v: SpeechSynthesisVoice) => /^en/i.test(v.lang),
  ];

  for (const match of preferred) {
    const found = voices.find(match);
    if (found) {
      cachedVoice = found;
      return found;
    }
  }
  return voices[0] ?? null;
}

export function isVoiceSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeaking(): void {
  if (isVoiceSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(
  text: string,
  options?: { rate?: number; pitch?: number; onEnd?: () => void }
): void {
  if (!isVoiceSupported() || !text.trim()) return;
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const voice = pickCalmVoice();
  if (voice) utterance.voice = voice;
  utterance.rate = options?.rate ?? 0.9;
  utterance.pitch = options?.pitch ?? 1.0;
  utterance.volume = 1.0;

  if (options?.onEnd) {
    utterance.onend = options.onEnd;
    utterance.onerror = options.onEnd;
  }

  window.speechSynthesis.speak(utterance);
}
