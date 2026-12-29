// Lightweight synthesized Web Audio API referee whistle chirp (zero audio assets)

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function playWhistleChirp(
  kind: "call" | "ace" | "fault" = "call",
  muted = false
) {
  if (muted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    // Pea-whistle trill modulation
    const baseFreq = kind === "fault" ? 1950 : kind === "ace" ? 2850 : 2580;
    const duration = kind === "ace" ? 0.36 : kind === "fault" ? 0.28 : 0.24;

    osc.type = "triangle";
    osc.frequency.setValueAtTime(baseFreq, now);
    if (kind === "ace") {
      osc.frequency.linearRampToValueAtTime(3020, now + duration * 0.6);
    } else if (kind === "fault") {
      osc.frequency.linearRampToValueAtTime(1680, now + duration);
    }

    lfo.type = "sine";
    lfo.frequency.setValueAtTime(34, now);
    lfoGain.gain.setValueAtTime(110, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.025);
    gain.gain.setValueAtTime(0.068, now + duration * 0.72);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + duration + 0.02);
    lfo.stop(now + duration + 0.02);
  } catch {
    // Gracefully ignore browser autoplay restrictions
  }
}
