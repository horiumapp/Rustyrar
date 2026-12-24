const SOUND_STORAGE_KEY = "rustyrar.soundEnabled";

export function getStoredSoundEnabled(): boolean {
  try {
    return localStorage.getItem(SOUND_STORAGE_KEY) !== "false";
  } catch {
    return true;
  }
}

export function storeSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
  } catch {
    // Ignore storage errors
  }
}

export function playCompletionSound(kind: "success" | "error" = "success"): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const notes: { freq: number; start: number; duration: number; gain: number; type: OscillatorType }[] =
      kind === "success"
        ? [
            { freq: 587.33, start: 0, duration: 0.16, gain: 0.14, type: "sine" }, // D5
            { freq: 880.0, start: 0.11, duration: 0.34, gain: 0.16, type: "sine" }, // A5
          ]
        : [
            { freq: 329.63, start: 0, duration: 0.16, gain: 0.13, type: "triangle" }, // E4
            { freq: 246.94, start: 0.13, duration: 0.28, gain: 0.14, type: "triangle" }, // B3
          ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = n.type;
      osc.frequency.setValueAtTime(n.freq, now + n.start);

      gain.gain.setValueAtTime(0.0001, now + n.start);
      gain.gain.linearRampToValueAtTime(n.gain, now + n.start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.duration + 0.02);
    }

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 650);
  } catch {
    // Ignore audio errors when device is unavailable
  }
}
