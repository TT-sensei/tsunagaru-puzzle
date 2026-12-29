// 自前の Web Audio 管理（BGM再生と効果音バス、ミュート保存）
class LocalAudioManager {
  context: AudioContext | null = null;
  sfxGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private bgmBuffer: AudioBuffer | null = null;
  private bgmSource: AudioBufferSourceNode | null = null;
  private muted: boolean;
  private readonly bgmVolume: number;
  private readonly sfxVolume: number;

  constructor(opts: { bgmVolume: number; sfxVolume: number; muted: boolean }) {
    this.bgmVolume = opts.bgmVolume;
    this.sfxVolume = opts.sfxVolume;
    this.muted = opts.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.context) return this.context;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.context = new AC();
      this.sfxGain = this.context.createGain();
      this.sfxGain.gain.value = this.muted ? 0 : this.sfxVolume;
      this.sfxGain.connect(this.context.destination);
      this.bgmGain = this.context.createGain();
      this.bgmGain.gain.value = 0;
      this.bgmGain.connect(this.context.destination);
    } catch {
      this.context = null;
    }
    return this.context;
  }

  async unlock(): Promise<void> {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      try { await ctx.resume(); } catch { /* ignore */ }
    }
  }

  async load(sources: { bgm: string }): Promise<{ loaded: string[] }> {
    const ctx = this.ensureContext();
    if (!ctx) return { loaded: [] };
    try {
      const res = await fetch(sources.bgm);
      if (!res.ok) return { loaded: [] };
      const buf = await res.arrayBuffer();
      this.bgmBuffer = await ctx.decodeAudioData(buf);
      return { loaded: ['bgm'] };
    } catch {
      return { loaded: [] };
    }
  }

  playBgm(_id: string, opts: { loop: boolean; volume: number; fadeMs: number }): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.bgmBuffer || !this.bgmGain || this.bgmSource) return;
    const src = ctx.createBufferSource();
    src.buffer = this.bgmBuffer;
    src.loop = opts.loop;
    src.connect(this.bgmGain);
    const target = this.muted ? 0 : Math.min(opts.volume, this.bgmVolume);
    this.bgmGain.gain.cancelScheduledValues(ctx.currentTime);
    this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, ctx.currentTime);
    this.bgmGain.gain.linearRampToValueAtTime(target, ctx.currentTime + opts.fadeMs / 1000);
    src.start();
    this.bgmSource = src;
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.context) return;
    const now = this.context.currentTime;
    if (this.sfxGain) this.sfxGain.gain.setValueAtTime(muted ? 0 : this.sfxVolume, now);
    if (this.bgmGain) {
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, now);
      this.bgmGain.gain.linearRampToValueAtTime(muted ? 0 : this.bgmVolume, now + 0.4);
    }
  }
}
type AudioManager = LocalAudioManager;
function createAudio(opts: {
  bgmVolume: number;
  sfxVolume: number;
  muted: boolean;
  muteStorageKey: string;
  defaultSfxMinGapMs: number;
}): LocalAudioManager {
  return new LocalAudioManager(opts);
}

// Pentatonic C-major scale frequencies spanning two octaves for gentle storybook chimes
const PENTATONIC_HZ = [
  329.63, // E4
  392.00, // G4
  440.00, // A4
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.00, // A5
  1046.50, // C6
  1174.66, // D6
  1318.51, // E6
];

const MUTE_STORAGE_KEY = 'tentsunagi_muted';

function readMutedFromLocalStorage(): boolean {
  try {
    const raw = window.localStorage?.getItem(MUTE_STORAGE_KEY);
    if (raw === null) return false;
    return raw === 'true' || JSON.parse(raw) === true;
  } catch {
    return false;
  }
}

function writeMutedToLocalStorage(muted: boolean): void {
  try {
    window.localStorage?.setItem(MUTE_STORAGE_KEY, JSON.stringify(muted));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export class StorybookAudio {
  private manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private bgmRequested = false;

  constructor() {
    const initialMuted = readMutedFromLocalStorage();
    this.manager = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.72,
      muted: initialMuted,
      muteStorageKey: MUTE_STORAGE_KEY,
      defaultSfxMinGapMs: 40,
    });
  }

  async init(): Promise<void> {
    try {
      const res = await this.manager.load({
        bgm: 'assets/audio/bgm_storybook.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
      if (this.bgmLoaded && this.bgmRequested && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 900 });
      }
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.bgmRequested = true;
    void this.manager.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 900 });
    }
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  setMuted(muted: boolean): boolean {
    const next = Boolean(muted);
    this.manager.setMuted(next);
    writeMutedToLocalStorage(next);
    if (!next) {
      this.bgmRequested = true;
      void this.manager.unlock().then(() => {
        if (this.bgmLoaded && !this.bgmStarted && !this.manager.isMuted()) {
          this.bgmStarted = true;
          this.manager.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 600 });
        }
      });
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 600 });
      }
    }
    return this.manager.isMuted();
  }

  toggleMute(): boolean {
    const nextMuted = !this.manager.isMuted();
    const muted = this.setMuted(nextMuted);
    if (!muted) {
      this.playClick();
    }
    return muted;
  }

  playClick(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.06);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.09);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playConnect(stepIndex: number, totalSteps: number): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const progress = totalSteps > 1 ? stepIndex / (totalSteps - 1) : 0;
    const noteIdx = Math.min(
      PENTATONIC_HZ.length - 1,
      Math.floor(progress * (PENTATONIC_HZ.length - 1)) + (stepIndex % 2 === 0 ? 0 : 1),
    );
    const freq = PENTATONIC_HZ[Math.min(noteIdx, PENTATONIC_HZ.length - 1)];

    // Warm celesta fundamental
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    gain1.gain.setValueAtTime(0.001, now);
    gain1.gain.linearRampToValueAtTime(0.24, now + 0.014);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    osc1.connect(gain1);
    gain1.connect(bus);
    osc1.start(now);
    osc1.stop(now + 0.45);

    // Sparkling octave shimmer
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain2.gain.setValueAtTime(0.001, now);
    gain2.gain.linearRampToValueAtTime(0.09, now + 0.01);
    gain2.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);

    osc2.connect(gain2);
    gain2.connect(bus);
    osc2.start(now);
    osc2.stop(now + 0.3);
  }

  playWrong(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playPageTurn(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const duration = 0.28;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      const env = Math.sin(t * Math.PI) * (1 - t * 0.35);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.12);
    filter.frequency.exponentialRampToValueAtTime(1100, now + duration);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.055);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    src.start(now);

    // Subtle warm paper body rustle for thick picture-book feel
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'lowpass';
    bodyFilter.frequency.setValueAtTime(520, now);
    bodyFilter.frequency.exponentialRampToValueAtTime(240, now + duration);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.001, now);
    bodyGain.gain.linearRampToValueAtTime(0.11, now + 0.04);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(bodyFilter);
    bodyFilter.connect(bodyGain);
    bodyGain.connect(bus);
  }

  playPageFlipFlutter(leaves = 3): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    for (let k = 0; k < leaves; k++) {
      const start = now + k * 0.085;
      const duration = 0.22;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const t = i / sampleCount;
        const env = Math.sin(t * Math.PI) * (1 - t * 0.38);
        data[i] = (Math.random() * 2 - 1) * env;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(980 + k * 230, start);
      filter.frequency.exponentialRampToValueAtTime(2550 + k * 210, start + 0.095);
      filter.frequency.exponentialRampToValueAtTime(1150, start + duration);
      filter.Q.value = 1.7;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.17 - k * 0.02, start + 0.038);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      src.start(start);
    }
  }

  playComplete(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime;

    // Gentle festive confetti pop (soft warm burst, never harsh)
    const popDur = 0.14;
    const popSamples = Math.floor(ctx.sampleRate * popDur);
    const popBuf = ctx.createBuffer(1, popSamples, ctx.sampleRate);
    const popData = popBuf.getChannelData(0);
    for (let i = 0; i < popSamples; i++) {
      const t = i / popSamples;
      popData[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.6);
    }
    const popSrc = ctx.createBufferSource();
    popSrc.buffer = popBuf;
    const popFilter = ctx.createBiquadFilter();
    popFilter.type = 'bandpass';
    popFilter.frequency.setValueAtTime(1400, now);
    popFilter.frequency.exponentialRampToValueAtTime(3200, now + popDur);
    popFilter.Q.value = 1.2;
    const popGain = ctx.createGain();
    popGain.gain.setValueAtTime(0.001, now);
    popGain.gain.linearRampToValueAtTime(0.15, now + 0.012);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + popDur);
    popSrc.connect(popFilter);
    popFilter.connect(popGain);
    popGain.connect(bus);
    popSrc.start(now);

    // Warm Cmaj9 harp/celesta celebration arpeggio
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.50, 1174.66, 1567.98];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gain = ctx.createGain();
      const hGain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 2, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.2, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 1.15);

      hGain.gain.setValueAtTime(0.001, start);
      hGain.gain.linearRampToValueAtTime(0.075, start + 0.015);
      hGain.gain.exponentialRampToValueAtTime(0.0008, start + 0.72);

      osc.connect(gain);
      harmonic.connect(hGain);
      gain.connect(bus);
      hGain.connect(bus);

      osc.start(start);
      osc.stop(start + 1.2);
      harmonic.start(start);
      harmonic.stop(start + 0.75);
    });

    // Delicate twinkling sparkle chimes floating after the arpeggio
    const twinkles = [2093.0, 2349.32, 2637.02, 3135.96];
    twinkles.forEach((freq, idx) => {
      const start = now + 0.56 + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0006, start + 0.52);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(start);
      osc.stop(start + 0.55);
    });
  }

  /** Soft marimba + watercolor splash pop when coloring an illustration region */
  playPaintDab(colorIndex: number): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const baseFreq = PENTATONIC_HZ[colorIndex % PENTATONIC_HZ.length];

    // Warm wooden-marimba pop
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * 0.92, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, now + 0.045);
    osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.16);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.24);

    // Subtle soft brush-water shimmer
    const overtone = ctx.createOscillator();
    const oGain = ctx.createGain();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(baseFreq * 2, now);

    oGain.gain.setValueAtTime(0.001, now);
    oGain.gain.linearRampToValueAtTime(0.055, now + 0.008);
    oGain.gain.exponentialRampToValueAtTime(0.0006, now + 0.12);

    overtone.connect(oGain);
    oGain.connect(bus);
    overtone.start(now);
    overtone.stop(now + 0.14);
  }

  /** Soft descending two-note chime for undo / reset in Coloring Mode */
  playUndo(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const freqs = [587.33, 440.0];
    freqs.forEach((f, idx) => {
      const start = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.13);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(start);
      osc.stop(start + 0.15);
    });
  }
}
