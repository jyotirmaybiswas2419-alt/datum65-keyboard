import type { SoundProfile } from "./keyboard-data";

/**
 * Procedural mechanical switch acoustic synthesizer using native Web Audio API.
 * Produces zero-latency switch bottom-out, POM housing resonance, stabilizer thump,
 * and subtle top-out return transients with live AnalyserNode waveform readback.
 */
class MechanicalSoundEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.72;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      // Prebuild filtered noise buffer once for crisp mechanical transient impulses
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 0.09);
      this.noiseBuffer = this.ctx.createBuffer(1, len, sr);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sr * 0.011));
      }
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(next: boolean) {
    this.enabled = next;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public unlock() {
    this.ensureContext();
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public triggerDown(profileId: SoundProfile["id"], isSpace: boolean, isStab: boolean) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const pitchJitter = 0.94 + Math.random() * 0.12;
    const scaleFactor = isSpace ? 0.68 : isStab ? 0.82 : 1.0;

    // 1. Acoustic chamber & plate fundamental thock
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = "lowpass";

    if (profileId === "linear") {
      bodyOsc.type = "triangle";
      const fStart = 310 * scaleFactor * pitchJitter;
      bodyOsc.frequency.setValueAtTime(fStart, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(108 * scaleFactor, now + 0.038);
      bodyFilter.frequency.setValueAtTime(isSpace ? 920 : 1420, now);
      bodyGain.gain.setValueAtTime(0.001, now);
      bodyGain.gain.linearRampToValueAtTime(isSpace ? 0.42 : 0.28, now + 0.002);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
    } else if (profileId === "tactile") {
      bodyOsc.type = "sine";
      const fStart = 420 * scaleFactor * pitchJitter;
      bodyOsc.frequency.setValueAtTime(fStart, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(145 * scaleFactor, now + 0.042);
      bodyFilter.frequency.setValueAtTime(isSpace ? 1350 : 2100, now);
      bodyGain.gain.setValueAtTime(0.001, now);
      bodyGain.gain.linearRampToValueAtTime(isSpace ? 0.45 : 0.32, now + 0.0018);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.052);
    } else {
      // silent damped
      bodyOsc.type = "sine";
      const fStart = 185 * scaleFactor * pitchJitter;
      bodyOsc.frequency.setValueAtTime(fStart, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(78 * scaleFactor, now + 0.028);
      bodyFilter.frequency.setValueAtTime(480, now);
      bodyGain.gain.setValueAtTime(0.001, now);
      bodyGain.gain.linearRampToValueAtTime(isSpace ? 0.19 : 0.14, now + 0.003);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
    }

    bodyOsc.connect(bodyFilter);
    bodyFilter.connect(bodyGain);
    bodyGain.connect(this.masterGain);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.06);

    // 2. Crisp PBT cap + housing bottom-out transient click
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.Q.value = profileId === "tactile" ? 1.8 : 1.15;
    band.frequency.setValueAtTime(
      profileId === "tactile"
        ? (isSpace ? 1650 : 2650) * pitchJitter
        : profileId === "linear"
        ? (isSpace ? 1250 : 1950) * pitchJitter
        : 650 * pitchJitter,
      now
    );

    const nGain = ctx.createGain();
    const nPeak = profileId === "silent" ? 0.07 : profileId === "tactile" ? 0.36 : 0.25;
    nGain.gain.setValueAtTime(nPeak * (isSpace ? 1.15 : 1.0), now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + (profileId === "silent" ? 0.018 : 0.026));

    noise.connect(band);
    band.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now);

    // 3. Subtle mid-stroke tactile bump 4 ms prior on tactile switches
    if (profileId === "tactile") {
      const tact = ctx.createOscillator();
      const tGain = ctx.createGain();
      tact.type = "triangle";
      tact.frequency.setValueAtTime(1180 * pitchJitter, now);
      tact.frequency.exponentialRampToValueAtTime(520, now + 0.008);
      tGain.gain.setValueAtTime(0.09, now);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.01);
      tact.connect(tGain);
      tGain.connect(this.masterGain);
      tact.start(now);
      tact.stop(now + 0.012);
    }
  }

  public triggerUp(profileId: SoundProfile["id"], isSpace: boolean) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.Q.value = 1.4;
    hp.frequency.setValueAtTime(
      (profileId === "silent" ? 950 : profileId === "tactile" ? 2800 : 2350) *
        (isSpace ? 0.78 : 1.0) *
        jitter,
      now
    );

    const g = ctx.createGain();
    const peak = profileId === "silent" ? 0.035 : 0.11;
    g.gain.setValueAtTime(peak, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

    noise.connect(hp);
    hp.connect(g);
    g.connect(this.masterGain);
    noise.start(now);
  }
}

export const soundEngine = new MechanicalSoundEngine();
