let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationMs: number,
  type: OscillatorType = "sine",
  gainPeak = 0.06,
  delayMs = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const start = ctx.currentTime + delayMs / 1000;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationMs / 1000);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationMs / 1000 + 0.02);
  } catch {
    // Ignore audio errors on restricted environments
  }
}

export function playCardSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(320, 70, "triangle", 0.05);
}

export function playBidSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(520, 90, "sine", 0.05);
}

export function playTrickWinSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(440, 110, "sine", 0.05, 0);
  playTone(587.33, 140, "sine", 0.05, 80);
}

export function playRoundEndSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 130, "sine", 0.05, 0);
  playTone(659.25, 130, "sine", 0.05, 90);
  playTone(783.99, 220, "sine", 0.06, 180);
}
