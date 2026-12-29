(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // src/storage.ts
  async function loadState(key, fallback) {
    try {
      const raw = window.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }
  async function saveState(key, value) {
    try {
      window.localStorage?.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  function registerAutoSave(collect, opts) {
    const save = () => {
      try {
        const entries = collect();
        for (const [key, value] of Object.entries(entries)) {
          void saveState(key, value);
        }
      } catch {
      }
    };
    window.setInterval(save, opts?.intervalMs ?? 12e3);
    window.addEventListener("beforeunload", save);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") save();
    });
  }

  // src/audio.ts
  var LocalAudioManager = class {
    constructor(opts) {
      __publicField(this, "context", null);
      __publicField(this, "sfxGain", null);
      __publicField(this, "bgmGain", null);
      __publicField(this, "bgmBuffer", null);
      __publicField(this, "bgmSource", null);
      __publicField(this, "muted");
      __publicField(this, "bgmVolume");
      __publicField(this, "sfxVolume");
      this.bgmVolume = opts.bgmVolume;
      this.sfxVolume = opts.sfxVolume;
      this.muted = opts.muted;
    }
    ensureContext() {
      if (this.context) return this.context;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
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
    async unlock() {
      const ctx = this.ensureContext();
      if (ctx && ctx.state === "suspended") {
        try {
          await ctx.resume();
        } catch {
        }
      }
    }
    async load(sources) {
      const ctx = this.ensureContext();
      if (!ctx) return { loaded: [] };
      try {
        const res = await fetch(sources.bgm);
        if (!res.ok) return { loaded: [] };
        const buf = await res.arrayBuffer();
        this.bgmBuffer = await ctx.decodeAudioData(buf);
        return { loaded: ["bgm"] };
      } catch {
        return { loaded: [] };
      }
    }
    playBgm(_id, opts) {
      const ctx = this.ensureContext();
      if (!ctx || !this.bgmBuffer || !this.bgmGain || this.bgmSource) return;
      const src = ctx.createBufferSource();
      src.buffer = this.bgmBuffer;
      src.loop = opts.loop;
      src.connect(this.bgmGain);
      const target = this.muted ? 0 : Math.min(opts.volume, this.bgmVolume);
      this.bgmGain.gain.cancelScheduledValues(ctx.currentTime);
      this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, ctx.currentTime);
      this.bgmGain.gain.linearRampToValueAtTime(target, ctx.currentTime + opts.fadeMs / 1e3);
      src.start();
      this.bgmSource = src;
    }
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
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
  };
  function createAudio(opts) {
    return new LocalAudioManager(opts);
  }
  var PENTATONIC_HZ = [
    329.63,
    // E4
    392,
    // G4
    440,
    // A4
    523.25,
    // C5
    587.33,
    // D5
    659.25,
    // E5
    783.99,
    // G5
    880,
    // A5
    1046.5,
    // C6
    1174.66,
    // D6
    1318.51
    // E6
  ];
  var MUTE_STORAGE_KEY = "tentsunagi_muted";
  function readMutedFromLocalStorage() {
    try {
      const raw = window.localStorage?.getItem(MUTE_STORAGE_KEY);
      if (raw === null) return false;
      return raw === "true" || JSON.parse(raw) === true;
    } catch {
      return false;
    }
  }
  function writeMutedToLocalStorage(muted) {
    try {
      window.localStorage?.setItem(MUTE_STORAGE_KEY, JSON.stringify(muted));
    } catch {
    }
  }
  var StorybookAudio = class {
    constructor() {
      __publicField(this, "manager");
      __publicField(this, "bgmLoaded", false);
      __publicField(this, "bgmStarted", false);
      __publicField(this, "bgmRequested", false);
      const initialMuted = readMutedFromLocalStorage();
      this.manager = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.72,
        muted: initialMuted,
        muteStorageKey: MUTE_STORAGE_KEY,
        defaultSfxMinGapMs: 40
      });
    }
    async init() {
      try {
        const res = await this.manager.load({
          bgm: "assets/audio/bgm_storybook.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
        if (this.bgmLoaded && this.bgmRequested && !this.bgmStarted) {
          this.bgmStarted = true;
          this.manager.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 900 });
        }
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.bgmRequested = true;
      void this.manager.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 900 });
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    setMuted(muted) {
      const next = Boolean(muted);
      this.manager.setMuted(next);
      writeMutedToLocalStorage(next);
      if (!next) {
        this.bgmRequested = true;
        void this.manager.unlock().then(() => {
          if (this.bgmLoaded && !this.bgmStarted && !this.manager.isMuted()) {
            this.bgmStarted = true;
            this.manager.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 600 });
          }
        });
        if (this.bgmLoaded && !this.bgmStarted) {
          this.bgmStarted = true;
          this.manager.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 600 });
        }
      }
      return this.manager.isMuted();
    }
    toggleMute() {
      const nextMuted = !this.manager.isMuted();
      const muted = this.setMuted(nextMuted);
      if (!muted) {
        this.playClick();
      }
      return muted;
    }
    playClick() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(720, now + 0.06);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.09);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.1);
    }
    playConnect(stepIndex, totalSteps) {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const progress = totalSteps > 1 ? stepIndex / (totalSteps - 1) : 0;
      const noteIdx = Math.min(
        PENTATONIC_HZ.length - 1,
        Math.floor(progress * (PENTATONIC_HZ.length - 1)) + (stepIndex % 2 === 0 ? 0 : 1)
      );
      const freq = PENTATONIC_HZ[Math.min(noteIdx, PENTATONIC_HZ.length - 1)];
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = "triangle";
      osc1.frequency.setValueAtTime(freq, now);
      gain1.gain.setValueAtTime(1e-3, now);
      gain1.gain.linearRampToValueAtTime(0.24, now + 0.014);
      gain1.gain.exponentialRampToValueAtTime(1e-3, now + 0.42);
      osc1.connect(gain1);
      gain1.connect(bus);
      osc1.start(now);
      osc1.stop(now + 0.45);
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2, now);
      gain2.gain.setValueAtTime(1e-3, now);
      gain2.gain.linearRampToValueAtTime(0.09, now + 0.01);
      gain2.gain.exponentialRampToValueAtTime(8e-4, now + 0.28);
      osc2.connect(gain2);
      gain2.connect(bus);
      osc2.start(now);
      osc2.stop(now + 0.3);
    }
    playWrong() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(175, now + 0.14);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.18);
    }
    playPageTurn() {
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
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 0.12);
      filter.frequency.exponentialRampToValueAtTime(1100, now + duration);
      filter.Q.value = 1.6;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.055);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      src.start(now);
      const bodyFilter = ctx.createBiquadFilter();
      bodyFilter.type = "lowpass";
      bodyFilter.frequency.setValueAtTime(520, now);
      bodyFilter.frequency.exponentialRampToValueAtTime(240, now + duration);
      const bodyGain = ctx.createGain();
      bodyGain.gain.setValueAtTime(1e-3, now);
      bodyGain.gain.linearRampToValueAtTime(0.11, now + 0.04);
      bodyGain.gain.exponentialRampToValueAtTime(1e-3, now + duration);
      src.connect(bodyFilter);
      bodyFilter.connect(bodyGain);
      bodyGain.connect(bus);
    }
    playPageFlipFlutter(leaves = 3) {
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
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(980 + k * 230, start);
        filter.frequency.exponentialRampToValueAtTime(2550 + k * 210, start + 0.095);
        filter.frequency.exponentialRampToValueAtTime(1150, start + duration);
        filter.Q.value = 1.7;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.17 - k * 0.02, start + 0.038);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(bus);
        src.start(start);
      }
    }
    playComplete() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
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
      popFilter.type = "bandpass";
      popFilter.frequency.setValueAtTime(1400, now);
      popFilter.frequency.exponentialRampToValueAtTime(3200, now + popDur);
      popFilter.Q.value = 1.2;
      const popGain = ctx.createGain();
      popGain.gain.setValueAtTime(1e-3, now);
      popGain.gain.linearRampToValueAtTime(0.15, now + 0.012);
      popGain.gain.exponentialRampToValueAtTime(1e-3, now + popDur);
      popSrc.connect(popFilter);
      popFilter.connect(popGain);
      popGain.connect(bus);
      popSrc.start(now);
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1174.66, 1567.98];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.085;
        const osc = ctx.createOscillator();
        const harmonic = ctx.createOscillator();
        const gain = ctx.createGain();
        const hGain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);
        harmonic.type = "sine";
        harmonic.frequency.setValueAtTime(freq * 2, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.2, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(8e-4, start + 1.15);
        hGain.gain.setValueAtTime(1e-3, start);
        hGain.gain.linearRampToValueAtTime(0.075, start + 0.015);
        hGain.gain.exponentialRampToValueAtTime(8e-4, start + 0.72);
        osc.connect(gain);
        harmonic.connect(hGain);
        gain.connect(bus);
        hGain.connect(bus);
        osc.start(start);
        osc.stop(start + 1.2);
        harmonic.start(start);
        harmonic.stop(start + 0.75);
      });
      const twinkles = [2093, 2349.32, 2637.02, 3135.96];
      twinkles.forEach((freq, idx) => {
        const start = now + 0.56 + idx * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.055, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(6e-4, start + 0.52);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(start);
        osc.stop(start + 0.55);
      });
    }
    /** Soft marimba + watercolor splash pop when coloring an illustration region */
    playPaintDab(colorIndex) {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const baseFreq = PENTATONIC_HZ[colorIndex % PENTATONIC_HZ.length];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq * 0.92, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, now + 0.045);
      osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.16);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.22);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.24);
      const overtone = ctx.createOscillator();
      const oGain = ctx.createGain();
      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(baseFreq * 2, now);
      oGain.gain.setValueAtTime(1e-3, now);
      oGain.gain.linearRampToValueAtTime(0.055, now + 8e-3);
      oGain.gain.exponentialRampToValueAtTime(6e-4, now + 0.12);
      overtone.connect(oGain);
      oGain.connect(bus);
      overtone.start(now);
      overtone.stop(now + 0.14);
    }
    /** Soft descending two-note chime for undo / reset in Coloring Mode */
    playUndo() {
      const ctx = this.manager.context;
      const bus = this.manager.sfxGain;
      if (!ctx || !bus || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const freqs = [587.33, 440];
      freqs.forEach((f, idx) => {
        const start = now + idx * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.12, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(8e-4, start + 0.13);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(start);
        osc.stop(start + 0.15);
      });
    }
  };

  // src/fxStyle.ts
  var FX_MARK_OPTIONS = [
    { id: "star", icon: "★", label: "ほし" },
    { id: "heart", icon: "♥", label: "ハート" },
    { id: "flower", icon: "✿", label: "おはな" },
    { id: "sparkle", icon: "✦", label: "キラキラ" },
    { id: "random", icon: "🎲", label: "おまかせ" }
  ];
  var FX_COLOR_OPTIONS = [
    {
      id: "rainbow",
      label: "にじいろ",
      swatch: "conic-gradient(#ff6b81, #ffa94d, #ffe066, #55d694, #5cb8ff, #b388ff, #ff6b81)"
    },
    {
      id: "pastel",
      label: "パステル",
      swatch: "linear-gradient(135deg, #ffb8cf 0%, #fff0a8 35%, #a8ebd2 68%, #c7b8ff 100%)"
    },
    {
      id: "gold",
      label: "ゴールド",
      swatch: "linear-gradient(135deg, #fff6c2 0%, #ffd452 50%, #d98c1c 100%)"
    },
    {
      id: "theme",
      label: "テーマ色",
      swatch: "linear-gradient(135deg, #6e63b8 0%, #f5b841 55%, #ff9bb3 100%)"
    }
  ];
  var CONCRETE_MARKS = ["star", "heart", "flower", "sparkle"];
  var RAINBOW_PAIRS = [
    { front: "#ff6b81", back: "#d1435a" },
    // Strawberry pink-red
    { front: "#ff9f43", back: "#d4741a" },
    // Tangerine orange
    { front: "#ffd452", back: "#d49a1a" },
    // Sunny gold
    { front: "#55d694", back: "#2fa86b" },
    // Emerald mint
    { front: "#4eb8f7", back: "#2788c9" },
    // Sky blue
    { front: "#a77dff", back: "#7b52d4" },
    // Violet star
    { front: "#ff7eb9", back: "#d4508e" },
    // Berry pink
    { front: "#ffe873", back: "#d6b635" }
    // Lemon glow
  ];
  var PASTEL_PAIRS = [
    { front: "#ffb8ce", back: "#e08ba7" },
    // Sakura milk
    { front: "#ffd5b8", back: "#e0aa84" },
    // Peach cream
    { front: "#fff0a6", back: "#deca6d" },
    // Buttercup
    { front: "#a6ebd2", back: "#73c4a6" },
    // Mint soda
    { front: "#a8dcff", back: "#74b2de" },
    // Baby sky
    { front: "#d7c2ff", back: "#ac92e0" },
    // Lilac mist
    { front: "#ffc8e6", back: "#de96bd" },
    // Cotton candy
    { front: "#fff7d6", back: "#e0d29c" }
    // Vanilla cream
  ];
  var GOLD_PAIRS = [
    { front: "#fff6c4", back: "#e0c975" },
    // Starlight cream
    { front: "#ffe46b", back: "#d6ae24" },
    // Bright gold
    { front: "#ffd04d", back: "#c99116" },
    // Warm gold
    { front: "#f5b838", back: "#b87a12" },
    // Honey amber
    { front: "#ffda75", back: "#d19d2e" },
    // Sunbeam
    { front: "#ffefc2", back: "#d9bc6e" }
    // Champagne glow
  ];
  function isValidFxMark(v) {
    return v === "star" || v === "heart" || v === "flower" || v === "sparkle" || v === "random";
  }
  function isValidFxColorTheme(v) {
    return v === "rainbow" || v === "pastel" || v === "gold" || v === "theme";
  }
  function getFxMarkOption(mark) {
    return FX_MARK_OPTIONS.find((o) => o.id === mark) ?? FX_MARK_OPTIONS[0];
  }
  function getFxColorOption(theme) {
    return FX_COLOR_OPTIONS.find((o) => o.id === theme) ?? FX_COLOR_OPTIONS[0];
  }
  function resolveMarkShape(mark, index) {
    if (mark === "random") {
      const idx = Math.abs(index) % CONCRETE_MARKS.length;
      return CONCRETE_MARKS[idx];
    }
    return mark;
  }
  function tintHex(hex, amount) {
    const clean = hex.trim().replace(/^#/, "");
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return hex;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const mix = (c) => amount >= 0 ? Math.round(c + (255 - c) * amount) : Math.round(c * (1 + amount));
    const toHex = (n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0");
    return `#${toHex(mix(r))}${toHex(mix(g))}${toHex(mix(b))}`;
  }
  function getFxColorPairs(theme, puzzleAccent, puzzleInk) {
    if (theme === "pastel") {
      return PASTEL_PAIRS.slice();
    }
    if (theme === "gold") {
      return GOLD_PAIRS.slice();
    }
    if (theme === "theme") {
      const accent = puzzleAccent && puzzleAccent.startsWith("#") ? puzzleAccent : "#f5b841";
      const ink = puzzleInk && puzzleInk.startsWith("#") ? puzzleInk : "#594894";
      return [
        { front: accent, back: tintHex(accent, -0.26) },
        { front: tintHex(accent, 0.32), back: accent },
        { front: ink, back: tintHex(ink, -0.24) },
        { front: tintHex(ink, 0.36), back: ink },
        { front: "#fff4c2", back: "#dec36a" },
        { front: tintHex(accent, 0.52), back: tintHex(accent, 0.14) }
      ];
    }
    return RAINBOW_PAIRS.slice();
  }
  function getFxTrailColors(theme, puzzleAccent, puzzleInk) {
    const pairs = getFxColorPairs(theme, puzzleAccent, puzzleInk);
    if (theme === "gold") {
      return { trail: "#f2b838", fill: "#ffe066", stroke: "#b87812" };
    }
    if (theme === "pastel") {
      return { trail: "#d9a4ff", fill: "#ffb8ce", stroke: "#9f6ab8" };
    }
    if (theme === "theme") {
      const accent = puzzleAccent && puzzleAccent.startsWith("#") ? puzzleAccent : "#f5b841";
      const ink = puzzleInk && puzzleInk.startsWith("#") ? puzzleInk : "#594894";
      return { trail: accent, fill: tintHex(accent, 0.25), stroke: ink };
    }
    const pick = pairs[Math.floor(Math.random() * pairs.length)] ?? pairs[0];
    return { trail: pick.front, fill: pick.front, stroke: pick.back };
  }
  function drawMarkShape(ctx, shape, cx, cy, radius, fill, stroke = "", lineWidth = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    if (shape === "star") {
      const innerR = radius * 0.45;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? radius : innerR;
        const angle = i * Math.PI / 5 - Math.PI / 2;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (lineWidth > 0 && stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.lineJoin = "round";
        ctx.stroke();
      }
    } else if (shape === "sparkle") {
      const innerR = radius * 0.26;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? radius : innerR;
        const angle = i * Math.PI / 4;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (lineWidth > 0 && stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.lineJoin = "round";
        ctx.stroke();
      }
    } else if (shape === "heart") {
      const r = radius * 0.92;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.85);
      ctx.bezierCurveTo(-r * 1.18, r * 0.12, -r * 1.08, -r * 0.88, 0, -r * 0.28);
      ctx.bezierCurveTo(r * 1.08, -r * 0.88, r * 1.18, r * 0.12, 0, r * 0.85);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (lineWidth > 0 && stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.lineJoin = "round";
        ctx.stroke();
      }
    } else {
      const petalDist = radius * 0.5;
      const petalR = radius * 0.44;
      ctx.fillStyle = fill;
      for (let i = 0; i < 5; i++) {
        const angle = i * Math.PI * 2 / 5 - Math.PI / 2;
        const px = Math.cos(angle) * petalDist;
        const py = Math.sin(angle) * petalDist;
        ctx.beginPath();
        ctx.arc(px, py, petalR, 0, Math.PI * 2);
        ctx.fill();
        if (lineWidth > 0 && stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lineWidth * 0.8;
          ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = "#fff7d1";
      ctx.fill();
    }
    ctx.restore();
  }

  // src/numbering.ts
  var HIRAGANA = [
    "あ",
    "い",
    "う",
    "え",
    "お",
    "か",
    "き",
    "く",
    "け",
    "こ",
    "さ",
    "し",
    "す",
    "せ",
    "そ",
    "た",
    "ち",
    "つ",
    "て",
    "と",
    "な",
    "に",
    "ぬ",
    "ね",
    "の",
    "は",
    "ひ",
    "ふ",
    "へ",
    "ほ",
    "ま",
    "み",
    "む",
    "め",
    "も",
    "や",
    "ゆ",
    "よ",
    "ら",
    "り",
    "る",
    "れ",
    "ろ",
    "わ",
    "を",
    "ん"
  ];
  var ALL_MODES = ["numbers", "abc", "hiragana"];
  function getDotLabel(index, mode) {
    if (mode === "numbers") {
      return String(index + 1);
    }
    if (mode === "abc") {
      const cycle2 = Math.floor(index / 26);
      const letter = String.fromCharCode(65 + index % 26);
      return cycle2 === 0 ? letter : `${letter}${cycle2 + 1}`;
    }
    const cycle = Math.floor(index / HIRAGANA.length);
    const kana = HIRAGANA[index % HIRAGANA.length];
    return cycle === 0 ? kana : `${kana}${cycle + 1}`;
  }
  function getModeFullLabel(mode) {
    switch (mode) {
      case "numbers":
        return "数字";
      case "abc":
        return "ABC";
      case "hiragana":
        return "あいう";
    }
  }
  function getModeRangeText(mode, totalDots) {
    const first = getDotLabel(0, mode);
    const last = getDotLabel(Math.max(0, totalDots - 1), mode);
    return `${getModeFullLabel(mode)}（${first}〜${last}）`;
  }
  function pickRandomMode(exclude) {
    const candidates = exclude ? ALL_MODES.filter((m) => m !== exclude) : ALL_MODES;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  // src/puzzles/helpers.ts
  var CATEGORIES = [
    { id: "animals", label: "どうぶつ", icon: "🐾", color: "#c97b3a" },
    { id: "vehicles", label: "のりもの", icon: "🚂", color: "#3b6db8" },
    { id: "food", label: "たべもの", icon: "🍓", color: "#d9536f" },
    { id: "nature", label: "しぜん・うちゅう", icon: "🌈", color: "#4c9e64" },
    { id: "everyday", label: "せいかつ・おもちゃ", icon: "🎀", color: "#8f5bc2" },
    { id: "sea_bugs", label: "うみ・むし", icon: "🦋", color: "#2b91a8" }
  ];
  var DIFFICULTY_META = {
    easy: { label: "かんたん", color: "#1f6334", bg: "#daf5e0", range: "〜32てん" },
    medium: { label: "ふつう", color: "#8a5200", bg: "#fff0c2", range: "33〜46てん" },
    hard: { label: "むずかしい", color: "#9c2542", bg: "#ffe0e8", range: "47てん〜" }
  };
  function difficultyFromCount(count) {
    if (count <= 32) return "easy";
    if (count <= 46) return "medium";
    return "hard";
  }
  function r1(v) {
    return Math.round(v * 10) / 10;
  }
  function arcPts(cx, cy, rx, ry, startDeg, endDeg, count) {
    const out = [];
    const steps = Math.max(2, count);
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const a = (startDeg + (endDeg - startDeg) * t) * Math.PI / 180;
      out.push([r1(cx + Math.cos(a) * rx), r1(cy + Math.sin(a) * ry)]);
    }
    return out;
  }
  function circlePts(cx, cy, rx, ry = rx, count = 6, startDeg = -90) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const a = (startDeg + i / count * 360) * Math.PI / 180;
      out.push([r1(cx + Math.cos(a) * rx), r1(cy + Math.sin(a) * ry)]);
    }
    return out;
  }
  function quadPts(p0, p1, p2, count) {
    const out = [];
    const steps = Math.max(2, count);
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      out.push([r1(x), r1(y)]);
    }
    return out;
  }
  function radialPts(cx, cy, count, radiusFn, startAngle = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const a = startAngle + i / count * Math.PI * 2;
      const rad = radiusFn(i, a);
      out.push([r1(cx + Math.cos(a) * rad), r1(cy + Math.sin(a) * rad)]);
    }
    return out;
  }
  function resamplePoly(pts, targetCount, closeLoop = false) {
    if (pts.length < 2) return pts.map(([x, y]) => [r1(x), r1(y)]);
    const poly = closeLoop ? [...pts, pts[0]] : [...pts];
    const segLens = [];
    let totalLen = 0;
    for (let i = 0; i < poly.length - 1; i++) {
      const len = Math.hypot(poly[i + 1][0] - poly[i][0], poly[i + 1][1] - poly[i][1]);
      segLens.push(len);
      totalLen += len;
    }
    const sampled = [];
    const step = closeLoop ? totalLen / targetCount : totalLen / Math.max(1, targetCount - 1);
    for (let k = 0; k < targetCount; k++) {
      const targetDist = Math.min(totalLen, k * step);
      let acc = 0;
      let found = poly[poly.length - 1];
      for (let i = 0; i < segLens.length; i++) {
        const sl = segLens[i];
        if (acc + sl >= targetDist - 1e-6 || i === segLens.length - 1) {
          const t = sl > 1e-6 ? Math.max(0, Math.min(1, (targetDist - acc) / sl)) : 0;
          const x = poly[i][0] + (poly[i + 1][0] - poly[i][0]) * t;
          const y = poly[i][1] + (poly[i + 1][1] - poly[i][1]) * t;
          found = [r1(x), r1(y)];
          break;
        }
        acc += sl;
      }
      sampled.push(found);
    }
    return sampled;
  }
  function sampleSmoothPts(controlPts, targetCount, closeLoop = false) {
    const n = controlPts.length;
    if (n < 3) return resamplePoly(controlPts, targetCount, closeLoop);
    const dense = [];
    const subSteps = 8;
    const segCount = closeLoop ? n : n - 1;
    for (let i = 0; i < segCount; i++) {
      const p0 = controlPts[closeLoop ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = controlPts[i];
      const p2 = controlPts[(i + 1) % n];
      const p3 = controlPts[closeLoop ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < subSteps; s++) {
        const t = s / subSteps;
        const t2 = t * t;
        const t3 = t2 * t;
        const x = 0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        dense.push([x, y]);
      }
    }
    if (!closeLoop) {
      dense.push(controlPts[n - 1]);
    }
    return resamplePoly(dense, targetCount, closeLoop);
  }
  function polyPath(pts, closeLoop = true) {
    if (pts.length === 0) return "";
    const parts = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    return closeLoop ? `${parts.join(" ")} Z` : parts.join(" ");
  }
  function smoothPath(pts, closeLoop = true) {
    const n = pts.length;
    if (n < 3) return polyPath(pts, closeLoop);
    const parts = [`M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`];
    const segs = closeLoop ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const p0 = pts[closeLoop ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[closeLoop ? (i + 2) % n : Math.min(n - 1, i + 2)];
      const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
      parts.push(
        `C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
      );
    }
    if (closeLoop) parts.push("Z");
    return parts.join(" ");
  }
  function bgCircle(color, opacity = 0.58) {
    return `<circle cx="300" cy="300" r="248" fill="${color}" opacity="${opacity}"/>`;
  }
  function cuteEye(cx, cy, r = 9) {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#261d30"/><circle cx="${(cx - r * 0.3).toFixed(1)}" cy="${(cy - r * 0.32).toFixed(1)}" r="${(r * 0.36).toFixed(1)}" fill="#ffffff"/><circle cx="${(cx + r * 0.28).toFixed(1)}" cy="${(cy + r * 0.28).toFixed(1)}" r="${(r * 0.16).toFixed(1)}" fill="#ffffff" opacity="0.75"/>`;
  }
  function blush(cx, cy, rx = 13, ry = 7.5) {
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#ff96b0" opacity="0.55"/>`;
  }
  function decoStar(cx, cy, r, fill = "#ffd454") {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.44;
      const a = i * Math.PI / 5 - Math.PI / 2;
      pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
    }
    return `<polygon points="${pts.join(" ")}" fill="${fill}"/>`;
  }
  function getStrokes(dots, defaultCloseLoop) {
    if (dots.length === 0) return [];
    const ranges = [];
    let start = 0;
    for (let i = 1; i < dots.length; i++) {
      if (dots[i].newStroke) {
        const end = i - 1;
        const closeLoop = dots[end].closeStroke ?? (start === 0 ? defaultCloseLoop : false);
        ranges.push({ start, end, closeLoop, partName: dots[start].partName });
        start = i;
      }
    }
    const lastEnd = dots.length - 1;
    const lastClose = dots[lastEnd].closeStroke ?? (start === 0 ? defaultCloseLoop : false);
    ranges.push({ start, end: lastEnd, closeLoop: lastClose, partName: dots[start].partName });
    return ranges;
  }
  function computeBaseNormals(pts, closeLoop, dist) {
    const n = pts.length;
    let area2 = 0;
    for (let i = 0; i < n; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % n];
      area2 += x1 * y2 - x2 * y1;
    }
    const cw = area2 >= 0;
    let cx = 0;
    let cy = 0;
    for (const [x, y] of pts) {
      cx += x;
      cy += y;
    }
    cx /= n || 1;
    cy /= n || 1;
    return pts.map(([x, y], i) => {
      const prev = pts[closeLoop ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const next = pts[closeLoop ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const tx = next[0] - prev[0];
      const ty = next[1] - prev[1];
      const tlen = Math.hypot(tx, ty);
      let nx;
      let ny;
      if (tlen > 1e-4 && closeLoop) {
        nx = cw ? ty / tlen : -ty / tlen;
        ny = cw ? -tx / tlen : tx / tlen;
      } else if (tlen > 1e-4) {
        const perp1x = ty / tlen;
        const perp1y = -tx / tlen;
        const dotSign = perp1x * (x - cx) + perp1y * (y - cy);
        nx = dotSign >= 0 ? perp1x : -perp1x;
        ny = dotSign >= 0 ? perp1y : -perp1y;
      } else {
        const dx = x - cx;
        const dy = y - cy;
        const dlen = Math.hypot(dx, dy) || 1;
        nx = dx / dlen;
        ny = dy / dlen;
      }
      return {
        x: r1(x),
        y: r1(y),
        lx: Math.round(nx * dist),
        ly: Math.round(ny * dist)
      };
    });
  }
  function pointToSegmentDist(px, py, ax, ay, bx, by) {
    const vx = bx - ax;
    const vy = by - ay;
    const wx = px - ax;
    const wy = py - ay;
    const c1 = vx * wx + vy * wy;
    if (c1 <= 0) return Math.hypot(px - ax, py - ay);
    const c2 = vx * vx + vy * vy;
    if (c2 <= c1) return Math.hypot(px - bx, py - by);
    const b = c1 / c2;
    return Math.hypot(px - (ax + b * vx), py - (ay + b * vy));
  }
  function combineStrokes(strokes) {
    const all = [];
    for (let sIdx = 0; sIdx < strokes.length; sIdx++) {
      const spec = strokes[sIdx];
      const closeLoop = Boolean(spec.closeLoop);
      const defaultOffset = sIdx === 0 ? 22 : 19;
      const offset = spec.labelOffset ?? defaultOffset;
      let rawPts;
      if (typeof spec.count === "number") {
        rawPts = spec.smooth ? sampleSmoothPts(spec.pts, spec.count, closeLoop) : resamplePoly(spec.pts, spec.count, closeLoop);
      } else {
        rawPts = spec.pts.map(([x, y]) => [r1(x), r1(y)]);
      }
      if (rawPts.length === 0) continue;
      const strokeDots = computeBaseNormals(rawPts, closeLoop, offset);
      if (sIdx > 0) {
        strokeDots[0] = { ...strokeDots[0], newStroke: true };
      }
      if (spec.partName) {
        strokeDots[0] = { ...strokeDots[0], partName: spec.partName };
      }
      const last = strokeDots.length - 1;
      strokeDots[last] = { ...strokeDots[last], closeStroke: closeLoop };
      all.push(...strokeDots);
    }
    return resolveLabelOverlaps(all);
  }
  function resolveLabelOverlaps(dots) {
    const result = dots.map((d) => ({ ...d }));
    const strokeRanges = getStrokes(result, true);
    const segments = [];
    for (const sr of strokeRanges) {
      for (let i = sr.start; i < sr.end; i++) {
        segments.push([result[i].x, result[i].y, result[i + 1].x, result[i + 1].y]);
      }
      if (sr.closeLoop && sr.end - sr.start + 1 >= 3) {
        segments.push([result[sr.end].x, result[sr.end].y, result[sr.start].x, result[sr.start].y]);
      }
    }
    const placed = result.map((d) => ({
      x: d.x + (d.lx ?? 0),
      y: d.y + (d.ly ?? -19)
    }));
    const angleOffsets = [
      0,
      0.35,
      -0.35,
      0.7,
      -0.7,
      1.05,
      -1.05,
      1.4,
      -1.4,
      1.8,
      -1.8,
      2.25,
      -2.25,
      2.7,
      -2.7,
      Math.PI
    ];
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < result.length; i++) {
        const d = result[i];
        const baseLx = d.lx ?? 0;
        const baseLy = d.ly ?? -19;
        const baseDist = Math.max(17, Math.min(25, Math.hypot(baseLx, baseLy) || 20));
        const baseAngle = Math.atan2(baseLy, baseLx);
        let bestLx = baseLx;
        let bestLy = baseLy;
        let bestPenalty = Infinity;
        const distOptions = [baseDist, baseDist + 4, Math.max(15, baseDist - 3)];
        for (const dist of distOptions) {
          const distPen = Math.abs(dist - baseDist) * 0.8;
          for (const delta of angleOffsets) {
            const a = baseAngle + delta;
            let lx = Math.round(Math.cos(a) * dist);
            let ly = Math.round(Math.sin(a) * dist);
            const px = d.x + lx;
            const py = d.y + ly;
            let marginPen = 0;
            if (px < 24) {
              marginPen += (24 - px) * 8;
              lx = Math.round(24 - d.x);
            } else if (px > 576) {
              marginPen += (px - 576) * 8;
              lx = Math.round(576 - d.x);
            }
            if (py < 24) {
              marginPen += (24 - py) * 8;
              ly = Math.round(24 - d.y);
            } else if (py > 576) {
              marginPen += (py - 576) * 8;
              ly = Math.round(576 - d.y);
            }
            const fx = d.x + lx;
            const fy = d.y + ly;
            let penalty = Math.abs(delta) * 2.2 + distPen + marginPen;
            for (let j = 0; j < result.length; j++) {
              const dd = Math.hypot(fx - result[j].x, fy - result[j].y);
              const minDotClear = j === i ? 14 : 23;
              if (dd < minDotClear) {
                penalty += (minDotClear - dd) * 10;
              }
            }
            for (let s = 0; s < segments.length; s++) {
              const [ax, ay, bx, by] = segments[s];
              const sd = pointToSegmentDist(fx, fy, ax, ay, bx, by);
              if (sd < 13) {
                penalty += (13 - sd) * 4.5;
              }
            }
            const checkLimit = pass === 0 ? i : result.length;
            for (let j = 0; j < checkLimit; j++) {
              if (j === i) continue;
              const dl = Math.hypot(fx - placed[j].x, fy - placed[j].y);
              if (dl < 25) {
                penalty += (25 - dl) * 9;
              }
            }
            if (penalty < bestPenalty) {
              bestPenalty = penalty;
              bestLx = lx;
              bestLy = ly;
              if (penalty < 0.6) break;
            }
          }
          if (bestPenalty < 0.6) break;
        }
        d.lx = bestLx;
        d.ly = bestLy;
        placed[i] = { x: d.x + bestLx, y: d.y + bestLy };
      }
    }
    return result;
  }

  // src/canvasRenderer.ts
  var VIEWBOX_SIZE = 600;
  var PuzzleCanvas = class {
    constructor(canvas, puzzle, mode, callbacks) {
      __publicField(this, "canvas");
      __publicField(this, "ctx");
      __publicField(this, "puzzle");
      __publicField(this, "mode");
      __publicField(this, "callbacks");
      __publicField(this, "fxMark", "star");
      __publicField(this, "fxColorTheme", "rainbow");
      __publicField(this, "arcCounter", 0);
      __publicField(this, "strokes", []);
      __publicField(this, "dotStrokeIdx", []);
      __publicField(this, "connectedIndex", 0);
      // Dot 0 starts lit as the origin star
      __publicField(this, "isComplete", false);
      __publicField(this, "completeTime", 0);
      __publicField(this, "time", 0);
      __publicField(this, "segments", []);
      __publicField(this, "blooms", []);
      __publicField(this, "particles", []);
      __publicField(this, "penLiftArcs", []);
      __publicField(this, "ambientStars", []);
      // Wrong-dot wobble feedback
      __publicField(this, "wobbleDotIndex", -1);
      __publicField(this, "wobbleTimer", 0);
      // Kid-friendly hint beacon
      __publicField(this, "hintTimer", 0);
      __publicField(this, "canvasCssSize", 500);
      __publicField(this, "dpr", 1);
      __publicField(this, "parchmentImg", null);
      __publicField(this, "parchmentReady", false);
      // Rasterized SVG illustration image so completion renders crisply on canvas
      __publicField(this, "svgImg", null);
      __publicField(this, "svgImgReady", false);
      __publicField(this, "svgLoadToken", 0);
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context");
      }
      this.ctx = ctx;
      this.puzzle = puzzle;
      this.mode = mode;
      this.callbacks = callbacks;
      const img = new Image();
      img.onload = () => {
        this.parchmentReady = true;
      };
      img.src = "assets/bg_parchment_page.webp";
      this.parchmentImg = img;
      for (let i = 0; i < 20; i++) {
        this.ambientStars.push({
          x: 40 + Math.random() * 520,
          y: 40 + Math.random() * 520,
          r: 1.4 + Math.random() * 2.2,
          phase: Math.random() * Math.PI * 2,
          speed: 0.8 + Math.random() * 1.3
        });
      }
      this.rebuildStrokeIndex();
      this.preloadPuzzleSvgImage();
      this.bindEvents();
      this.resize();
    }
    rebuildStrokeIndex() {
      this.strokes = getStrokes(this.puzzle.dots, this.puzzle.closeLoop);
      this.dotStrokeIdx = new Array(this.puzzle.dots.length).fill(0);
      for (let s = 0; s < this.strokes.length; s++) {
        const range = this.strokes[s];
        for (let i = range.start; i <= range.end; i++) {
          this.dotStrokeIdx[i] = s;
        }
      }
    }
    preloadPuzzleSvgImage() {
      const token = ++this.svgLoadToken;
      this.svgImgReady = false;
      this.svgImg = null;
      const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">${this.puzzle.svgContent}</svg>`;
      const img = new Image();
      img.onload = () => {
        if (token !== this.svgLoadToken) return;
        this.svgImg = img;
        this.svgImgReady = true;
      };
      img.onerror = () => {
        if (token !== this.svgLoadToken) return;
        this.svgImgReady = false;
      };
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
    }
    setPuzzle(puzzle, mode) {
      this.puzzle = puzzle;
      this.mode = mode;
      this.rebuildStrokeIndex();
      this.preloadPuzzleSvgImage();
      this.reset();
    }
    setMode(mode) {
      this.mode = mode;
    }
    setFxStyle(mark, colorTheme) {
      this.fxMark = mark;
      this.fxColorTheme = colorTheme;
    }
    reset() {
      this.connectedIndex = 0;
      this.isComplete = false;
      this.completeTime = 0;
      this.segments = [];
      this.blooms = [];
      this.particles = [];
      this.penLiftArcs = [];
      this.wobbleDotIndex = -1;
      this.wobbleTimer = 0;
      this.hintTimer = 0;
      const startDot = this.puzzle.dots[0];
      if (startDot) {
        this.spawnInkBloom(startDot.x, startDot.y, this.puzzle.inkColor, 28);
      }
    }
    pulseHint() {
      if (this.isComplete) return;
      this.hintTimer = 2.6;
      const nextDot = this.puzzle.dots[this.connectedIndex + 1];
      if (nextDot) {
        this.spawnSparkles(nextDot.x, nextDot.y, 8, 70);
      }
    }
    getConnectedIndex() {
      return this.connectedIndex;
    }
    getIsComplete() {
      return this.isComplete;
    }
    getStrokeCount() {
      return this.strokes.length;
    }
    getCurrentStrokeIndex() {
      return this.dotStrokeIdx[this.connectedIndex] ?? 0;
    }
    isNextDotNewStroke() {
      if (this.isComplete) return false;
      const nextIdx = this.connectedIndex + 1;
      if (nextIdx >= this.puzzle.dots.length) return false;
      return Boolean(this.puzzle.dots[nextIdx]?.newStroke);
    }
    getNextPartName() {
      if (this.isComplete) return void 0;
      const nextIdx = this.connectedIndex + 1;
      return this.puzzle.dots[nextIdx]?.partName;
    }
    getCurrentPartName() {
      const stroke = this.strokes[this.getCurrentStrokeIndex()];
      return stroke?.partName;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const size = Math.max(120, Math.min(rect.width || 500, rect.height || 500));
      this.canvasCssSize = size;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      const px = Math.round(size * this.dpr);
      if (this.canvas.width !== px || this.canvas.height !== px) {
        this.canvas.width = px;
        this.canvas.height = px;
      }
    }
    connectNextProgrammatically() {
      if (this.isComplete) return false;
      const nextIdx = this.connectedIndex + 1;
      if (nextIdx >= this.puzzle.dots.length) return false;
      this.commitConnection(nextIdx);
      return true;
    }
    update(dt) {
      const clampedDt = Math.min(dt, 0.05);
      this.time += clampedDt;
      if (this.isComplete) {
        this.completeTime += clampedDt;
      }
      if (this.wobbleTimer > 0) {
        this.wobbleTimer = Math.max(0, this.wobbleTimer - clampedDt);
        if (this.wobbleTimer === 0) {
          this.wobbleDotIndex = -1;
        }
      }
      if (this.hintTimer > 0) {
        this.hintTimer = Math.max(0, this.hintTimer - clampedDt);
      }
      for (const seg of this.segments) {
        if (seg.progress < 1) {
          seg.progress = Math.min(1, seg.progress + clampedDt * 6.2);
        }
      }
      for (let i = this.penLiftArcs.length - 1; i >= 0; i--) {
        const arc = this.penLiftArcs[i];
        arc.progress += clampedDt * 1.9;
        arc.trailTimer += clampedDt;
        if (arc.progress < 0.92 && arc.trailTimer >= 0.055) {
          arc.trailTimer = 0;
          const t = this.easeOutCubic(Math.min(1, arc.progress));
          const mx = (arc.fromX + arc.toX) * 0.5;
          const my = (arc.fromY + arc.toY) * 0.5 - 32;
          const u = 1 - t;
          const px = u * u * arc.fromX + 2 * u * t * mx + t * t * arc.toX;
          const py = u * u * arc.fromY + 2 * u * t * my + t * t * arc.toY;
          const palette = getFxColorPairs(
            this.fxColorTheme,
            this.puzzle.accentColor,
            this.puzzle.inkColor
          );
          const pair = palette[Math.floor(Math.random() * palette.length)] ?? palette[0];
          this.particles.push({
            x: px + (Math.random() - 0.5) * 6,
            y: py + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 26,
            vy: (Math.random() - 0.5) * 26 - 8,
            size: 3.6 + Math.random() * 2.8,
            alpha: 0.95,
            life: 0,
            maxLife: 0.36 + Math.random() * 0.24,
            color: pair.front,
            strokeColor: pair.back,
            shape: resolveMarkShape(this.fxMark, ++this.arcCounter),
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 5
          });
        }
        if (arc.progress >= 1) {
          this.penLiftArcs.splice(i, 1);
        }
      }
      for (let i = this.blooms.length - 1; i >= 0; i--) {
        const b = this.blooms[i];
        b.radius += (b.maxRadius - b.radius) * Math.min(1, clampedDt * 6.5);
        b.alpha -= clampedDt * 0.68;
        if (b.alpha <= 0.01) {
          this.blooms.splice(i, 1);
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += clampedDt;
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.vy += 16 * clampedDt;
        p.rotation += p.rotSpeed * clampedDt;
        p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const scale = this.canvasCssSize * this.dpr / VIEWBOX_SIZE;
      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, VIEWBOX_SIZE, VIEWBOX_SIZE);
      const parchmentAlpha = this.isComplete && !this.svgImgReady ? Math.max(0, 1 - this.completeTime * 1.6) : 1;
      if (parchmentAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = parchmentAlpha;
        if (this.parchmentReady && this.parchmentImg) {
          ctx.drawImage(this.parchmentImg, 0, 0, VIEWBOX_SIZE, VIEWBOX_SIZE);
        } else {
          ctx.fillStyle = "#fbf4e6";
          ctx.fillRect(0, 0, VIEWBOX_SIZE, VIEWBOX_SIZE);
        }
        ctx.restore();
      }
      this.renderAmbientStars(ctx);
      if (this.isComplete) {
        if (this.completeTime < 1.35) {
          const haloT = this.completeTime / 1.35;
          const haloR = 80 + this.easeOutCubic(haloT) * 260;
          const haloAlpha = (1 - haloT) * 0.42;
          ctx.save();
          ctx.globalAlpha = haloAlpha;
          const grad = ctx.createRadialGradient(
            VIEWBOX_SIZE * 0.5,
            VIEWBOX_SIZE * 0.5,
            haloR * 0.25,
            VIEWBOX_SIZE * 0.5,
            VIEWBOX_SIZE * 0.5,
            haloR
          );
          grad.addColorStop(0, "rgba(255, 240, 170, 0.0)");
          grad.addColorStop(0.62, "rgba(255, 224, 118, 0.52)");
          grad.addColorStop(1, "rgba(255, 210, 90, 0.0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(VIEWBOX_SIZE * 0.5, VIEWBOX_SIZE * 0.5, haloR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (this.svgImgReady && this.svgImg) {
          const revealT = Math.min(1, this.completeTime * 1.45);
          const eased = this.easeOutCubic(revealT);
          const revealScale = 0.94 + 0.06 * eased;
          ctx.save();
          ctx.globalAlpha = eased;
          ctx.translate(VIEWBOX_SIZE * 0.5, VIEWBOX_SIZE * 0.5);
          ctx.scale(revealScale, revealScale);
          ctx.drawImage(
            this.svgImg,
            -VIEWBOX_SIZE * 0.5,
            -VIEWBOX_SIZE * 0.5,
            VIEWBOX_SIZE,
            VIEWBOX_SIZE
          );
          ctx.restore();
        }
      }
      const lineFade = this.isComplete ? Math.max(0.16, 1 - this.completeTime * 0.85) : 1;
      for (const b of this.blooms) {
        ctx.save();
        ctx.globalAlpha = b.alpha * 0.4 * lineFade;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      this.renderPenLiftArcs(ctx);
      ctx.save();
      ctx.globalAlpha = lineFade;
      for (const seg of this.segments) {
        const a = this.puzzle.dots[seg.fromIdx];
        const b = this.puzzle.dots[seg.toIdx];
        if (!a || !b) continue;
        const t = this.easeOutCubic(seg.progress);
        const ex = a.x + (b.x - a.x) * t;
        const ey = a.y + (b.y - a.y) * t;
        this.drawWatercolorStroke(
          ctx,
          a.x,
          a.y,
          ex,
          ey,
          this.puzzle.inkColor,
          seg.fromIdx,
          seg.isInner ? 0.78 : 1
        );
      }
      ctx.restore();
      const nodeFade = this.isComplete ? Math.max(0, 1 - this.completeTime * 1.55) : 1;
      if (nodeFade > 0.01) {
        ctx.save();
        ctx.globalAlpha = nodeFade;
        this.renderDotsAndLabels(ctx);
        ctx.restore();
      }
      this.renderParticles(ctx);
      ctx.restore();
    }
    renderAmbientStars(ctx) {
      for (const s of this.ambientStars) {
        const twinkle = 0.22 + 0.32 * Math.sin(this.time * s.speed + s.phase);
        ctx.save();
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = "#d9a441";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    renderPenLiftArcs(ctx) {
      for (const arc of this.penLiftArcs) {
        const t = this.easeOutCubic(Math.min(1, arc.progress));
        const fade = 1 - arc.progress;
        const mx = (arc.fromX + arc.toX) * 0.5;
        const my = (arc.fromY + arc.toY) * 0.5 - 32;
        const u = 1 - t;
        const px = u * u * arc.fromX + 2 * u * t * mx + t * t * arc.toX;
        const py = u * u * arc.fromY + 2 * u * t * my + t * t * arc.toY;
        ctx.save();
        ctx.strokeStyle = arc.trailColor;
        ctx.globalAlpha = fade * 0.62;
        ctx.lineWidth = 2.6;
        ctx.setLineDash([5, 7]);
        ctx.beginPath();
        ctx.moveTo(arc.fromX, arc.fromY);
        ctx.quadraticCurveTo(mx, my, px, py);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = fade * 0.34;
        ctx.fillStyle = arc.fillColor;
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = fade * 0.98;
        ctx.translate(px, py);
        ctx.rotate(t * Math.PI * 0.85);
        drawMarkShape(ctx, arc.shape, 0, 0, 10, arc.fillColor, arc.strokeColor, 1.3);
        ctx.restore();
      }
    }
    drawWatercolorStroke(ctx, x1, y1, x2, y2, color, seed, widthScale = 1) {
      const wobble = widthScale < 1 ? 1.8 : 3.2;
      const mx = (x1 + x2) * 0.5 + Math.sin(seed * 2.7) * wobble;
      const my = (y1 + y2) * 0.5 + Math.cos(seed * 3.1) * wobble;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha *= 0.16;
      ctx.lineWidth = 14 * widthScale;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx, my, x2, y2);
      ctx.stroke();
      ctx.globalAlpha *= 2.2;
      ctx.lineWidth = 8.4 * widthScale;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx + 1, my - 1, x2, y2);
      ctx.stroke();
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = 4.4 * widthScale;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx, my, x2, y2);
      ctx.stroke();
      ctx.strokeStyle = "#fff5cc";
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = 1.4 * widthScale;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx - 0.8, my - 0.8, x2, y2);
      ctx.stroke();
      ctx.restore();
    }
    renderDotsAndLabels(ctx) {
      const dots = this.puzzle.dots;
      const count = dots.length;
      const densityScale = count >= 48 ? 0.84 : count >= 34 ? 0.92 : 1;
      const fontSize = count >= 48 ? 14 : count >= 34 ? 15 : 16.5;
      const labelStrokeW = 5.4;
      const dotR = 7.2 * densityScale;
      const innerR = 2.8 * densityScale;
      const currentOuter = 11 * densityScale;
      const currentInner = 5.2 * densityScale;
      const doneOuter = 6.8 * densityScale;
      const doneInner = 3.4 * densityScale;
      const nextIdx = this.connectedIndex + 1;
      const drawOrder = [];
      for (let i = 0; i < this.connectedIndex && i < count; i++) {
        drawOrder.push(i);
      }
      const activeWobbleIdx = this.wobbleTimer > 0 && this.wobbleDotIndex > nextIdx && this.wobbleDotIndex < count ? this.wobbleDotIndex : -1;
      for (let i = nextIdx + 1; i < count; i++) {
        if (i !== activeWobbleIdx) {
          drawOrder.push(i);
        }
      }
      if (activeWobbleIdx !== -1) {
        drawOrder.push(activeWobbleIdx);
      }
      if (this.connectedIndex >= 0 && this.connectedIndex < count) {
        drawOrder.push(this.connectedIndex);
      }
      if (nextIdx >= 0 && nextIdx < count) {
        drawOrder.push(nextIdx);
      }
      const currentStrokeIdx = this.dotStrokeIdx[this.connectedIndex] ?? 0;
      const currentStrokeRange = this.strokes[currentStrokeIdx];
      for (const i of drawOrder) {
        const dot = dots[i];
        const isDone = i < this.connectedIndex;
        const isCurrent = i === this.connectedIndex;
        const isNext = i === nextIdx;
        const isWobbling = i === this.wobbleDotIndex && this.wobbleTimer > 0;
        const isDisconnectedEnd = i + 1 < count && Boolean(dots[i + 1]?.newStroke);
        const isActiveStrokeStop = !isDone && !isCurrent && isDisconnectedEnd && Boolean(currentStrokeRange) && i === currentStrokeRange.end;
        const isNextStrokeRestart = isNext && Boolean(dot.newStroke);
        const wobbleOffset = isWobbling ? Math.sin(this.wobbleTimer * 42) * 7 * (this.wobbleTimer / 0.38) : 0;
        const dx = dot.x + wobbleOffset;
        const dy = dot.y;
        if (isNext && this.hintTimer > 0) {
          const wave = this.time * 2.2 % 1;
          const ringR = 12 + wave * 28;
          const ringAlpha = (1 - wave) * 0.82 * Math.min(1, this.hintTimer);
          ctx.save();
          ctx.strokeStyle = "#f2a81d";
          ctx.globalAlpha = ringAlpha;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.arc(dx, dy, ringR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "#ffd966";
          ctx.globalAlpha = 0.24 * Math.min(1, this.hintTimer);
          ctx.beginPath();
          ctx.arc(dx, dy, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (isCurrent) {
          const pulse = 0.5 + 0.5 * Math.sin(this.time * 3);
          ctx.save();
          ctx.fillStyle = this.puzzle.inkColor;
          ctx.globalAlpha = 0.16 + pulse * 0.12;
          ctx.beginPath();
          ctx.arc(dx, dy, (15 + pulse * 3.5) * densityScale, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (isNextStrokeRestart) {
          const pulse = 0.5 + 0.5 * Math.sin(this.time * 3.6);
          ctx.save();
          ctx.fillStyle = "#ffcf4d";
          ctx.globalAlpha = 0.22 + pulse * 0.16;
          ctx.beginPath();
          ctx.arc(dx, dy, (dotR + 7.5 + pulse * 4.5) * densityScale, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = this.puzzle.inkColor;
          ctx.globalAlpha = 0.78;
          ctx.lineWidth = 2 * densityScale;
          ctx.setLineDash([4.2 * densityScale, 3 * densityScale]);
          ctx.beginPath();
          ctx.arc(dx, dy, (dotR + 5.6 + pulse * 2) * densityScale, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (isCurrent) {
          this.drawStarShape(ctx, dx, dy, currentOuter, currentInner, this.puzzle.inkColor, "#fff9eb", 2.2);
        } else if (isDone) {
          this.drawStarShape(ctx, dx, dy, doneOuter, doneInner, "#ffcf4d", this.puzzle.inkColor, 1.3);
        } else if (isNextStrokeRestart) {
          const fill = isWobbling ? "#ff7d7d" : "#fff4c2";
          const stroke = isWobbling ? "#c43b3b" : this.puzzle.inkColor;
          ctx.save();
          ctx.fillStyle = fill;
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 2.6 * densityScale;
          ctx.beginPath();
          ctx.arc(dx, dy, dotR + 1.1 * densityScale, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = isWobbling ? "#c43b3b" : this.puzzle.inkColor;
          ctx.beginPath();
          ctx.arc(dx, dy, innerR + 0.8 * densityScale, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (isActiveStrokeStop) {
          const stroke = isWobbling ? "#c43b3b" : "#c95645";
          const fill = isWobbling ? "#ff7d7d" : "#fff6f3";
          ctx.save();
          ctx.strokeStyle = stroke;
          ctx.globalAlpha = 0.48;
          ctx.lineWidth = 1.6 * densityScale;
          ctx.beginPath();
          ctx.arc(dx, dy, dotR + 3.6 * densityScale, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.fillStyle = fill;
          ctx.lineWidth = 2.4 * densityScale;
          ctx.beginPath();
          ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = stroke;
          ctx.beginPath();
          ctx.arc(dx, dy, innerR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          const fill = isWobbling ? "#ff7d7d" : "#fffdf7";
          const stroke = isWobbling ? "#c43b3b" : "#4a3d5c";
          ctx.save();
          ctx.fillStyle = fill;
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 2.4 * densityScale;
          ctx.beginPath();
          ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = isWobbling ? "#c43b3b" : "#6c5a85";
          ctx.beginPath();
          ctx.arc(dx, dy, innerR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      for (const i of drawOrder) {
        const dot = dots[i];
        const isDone = i < this.connectedIndex;
        const isCurrent = i === this.connectedIndex;
        const isNext = i === nextIdx;
        const isWobbling = i === this.wobbleDotIndex && this.wobbleTimer > 0;
        const isDisconnectedEnd = i + 1 < count && Boolean(dots[i + 1]?.newStroke);
        const isActiveStrokeStop = !isDone && !isCurrent && isDisconnectedEnd && Boolean(currentStrokeRange) && i === currentStrokeRange.end;
        const isNextStrokeRestart = isNext && Boolean(dot.newStroke);
        const wobbleOffset = isWobbling ? Math.sin(this.wobbleTimer * 42) * 7 * (this.wobbleTimer / 0.38) : 0;
        const labelPos = this.getLabelPos(dot, 22 * densityScale);
        const label = getDotLabel(i, this.mode);
        ctx.save();
        ctx.globalAlpha *= isDone ? 0.3 : 1;
        ctx.font = `700 ${fontSize}px 'Varela Round', 'Hiragino Maru Gothic ProN', 'Yu Gothic', sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = labelStrokeW;
        ctx.strokeStyle = "rgba(255, 251, 242, 0.96)";
        ctx.lineJoin = "round";
        ctx.strokeText(label, labelPos.x + wobbleOffset, labelPos.y);
        ctx.fillStyle = isWobbling ? "#c93b3b" : isCurrent || isNextStrokeRestart ? this.puzzle.inkColor : isActiveStrokeStop ? "#b84a39" : "#382e47";
        ctx.fillText(label, labelPos.x + wobbleOffset, labelPos.y);
        ctx.restore();
      }
    }
    renderParticles(ctx) {
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        if (p.shape === "dot") {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          drawMarkShape(ctx, p.shape, 0, 0, p.size, p.color, p.strokeColor, 0.7);
        }
        ctx.restore();
      }
    }
    drawStarShape(ctx, cx, cy, outerR, innerR, fill, stroke, lineWidth) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const angle = i * Math.PI / 5 - Math.PI / 2;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (lineWidth > 0 && stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.lineJoin = "round";
        ctx.stroke();
      }
      ctx.restore();
    }
    getLabelPos(dot, fallbackRadius) {
      if (typeof dot.lx === "number" && typeof dot.ly === "number") {
        return { x: dot.x + dot.lx, y: dot.y + dot.ly };
      }
      const dx = dot.x - 300;
      const dy = dot.y - 300;
      const len = Math.hypot(dx, dy) || 1;
      return {
        x: dot.x + dx / len * fallbackRadius,
        y: dot.y + dy / len * fallbackRadius
      };
    }
    spawnInkBloom(x, y, color, maxRadius) {
      this.blooms.push({
        x,
        y,
        radius: 4,
        maxRadius,
        alpha: 0.95,
        color
      });
    }
    spawnSparkles(x, y, count, spreadSpeed = 120) {
      const palette = getFxColorPairs(
        this.fxColorTheme,
        this.puzzle.accentColor,
        this.puzzle.inkColor
      );
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 28 + Math.random() * spreadSpeed;
        const pair = palette[i % palette.length];
        const isMark = i % 4 !== 3;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 20,
          size: isMark ? 4.4 + Math.random() * 4.8 : 2.6 + Math.random() * 2.4,
          alpha: 1,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.5,
          color: pair.front,
          strokeColor: pair.back,
          shape: isMark ? resolveMarkShape(this.fxMark, i) : "dot",
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 4.5
        });
      }
    }
    spawnCompletionPageSparkles() {
      const palette = getFxColorPairs(
        this.fxColorTheme,
        this.puzzle.accentColor,
        this.puzzle.inkColor
      );
      const ringCount = 32;
      for (let i = 0; i < ringCount; i++) {
        const angle = i / ringCount * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
        const radius = 175 + Math.random() * 90;
        const px = VIEWBOX_SIZE * 0.5 + Math.cos(angle) * radius;
        const py = VIEWBOX_SIZE * 0.5 + Math.sin(angle) * radius;
        const speed = 28 + Math.random() * 72;
        const pair = palette[i % palette.length];
        this.particles.push({
          x: px,
          y: py,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          size: 6 + Math.random() * 6.5,
          alpha: 1,
          life: 0,
          maxLife: 1.05 + Math.random() * 0.85,
          color: pair.front,
          strokeColor: pair.back,
          shape: resolveMarkShape(this.fxMark, i),
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 3.6
        });
      }
    }
    commitConnection(targetIndex) {
      const prevIdx = this.connectedIndex;
      const prevDot = this.puzzle.dots[prevIdx];
      const targetDot = this.puzzle.dots[targetIndex];
      const strokeIdx = this.dotStrokeIdx[targetIndex] ?? 0;
      const strokeRange = this.strokes[strokeIdx];
      const isInner = strokeIdx > 0;
      const isPenLift = Boolean(targetDot?.newStroke);
      this.hintTimer = 0;
      if (!isPenLift) {
        this.segments.push({ fromIdx: prevIdx, toIdx: targetIndex, progress: 0, isInner });
      } else if (prevDot && targetDot) {
        const trailColors = getFxTrailColors(
          this.fxColorTheme,
          this.puzzle.accentColor,
          this.puzzle.inkColor
        );
        this.penLiftArcs.push({
          fromX: prevDot.x,
          fromY: prevDot.y,
          toX: targetDot.x,
          toY: targetDot.y,
          progress: 0,
          shape: resolveMarkShape(this.fxMark, ++this.arcCounter),
          trailColor: trailColors.trail,
          fillColor: trailColors.fill,
          strokeColor: trailColors.stroke,
          trailTimer: 0
        });
      }
      this.connectedIndex = targetIndex;
      if (targetDot) {
        this.spawnInkBloom(
          targetDot.x,
          targetDot.y,
          isPenLift ? this.puzzle.accentColor : this.puzzle.inkColor,
          isPenLift ? 30 : 34
        );
        this.spawnSparkles(targetDot.x, targetDot.y, isPenLift ? 16 : 12, 115);
      }
      if (strokeRange && targetIndex === strokeRange.end && strokeRange.closeLoop && strokeRange.end - strokeRange.start + 1 >= 3) {
        this.segments.push({
          fromIdx: strokeRange.end,
          toIdx: strokeRange.start,
          progress: 0,
          isInner
        });
      }
      if (navigator.vibrate) {
        navigator.vibrate(12);
      }
      this.callbacks.onConnect(this.connectedIndex, this.puzzle.dots.length, isPenLift);
      if (this.connectedIndex >= this.puzzle.dots.length - 1) {
        this.isComplete = true;
        this.completeTime = 0;
        this.spawnCompletionPageSparkles();
        this.callbacks.onComplete();
      }
    }
    toViewBoxCoords(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = (clientX - rect.left) / (rect.width || 1) * VIEWBOX_SIZE;
      const y = (clientY - rect.top) / (rect.height || 1) * VIEWBOX_SIZE;
      return { x, y };
    }
    findNearestUnconnectedDot(x, y, maxDist) {
      let bestIdx = -1;
      let bestDist = Infinity;
      for (let i = this.connectedIndex + 1; i < this.puzzle.dots.length; i++) {
        const d = Math.hypot(this.puzzle.dots[i].x - x, this.puzzle.dots[i].y - y);
        if (d <= maxDist && d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      return bestIdx;
    }
    bindEvents() {
      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.isComplete) return;
        if (e.pointerType === "mouse" && e.button !== 0) return;
        this.callbacks.onFirstInteraction();
        const pt = this.toViewBoxCoords(e.clientX, e.clientY);
        const nextIdx = this.connectedIndex + 1;
        const count = this.puzzle.dots.length;
        const densityScale = count >= 48 ? 0.84 : count >= 34 ? 0.92 : 1;
        const hitRadius = Math.round(36 * (0.76 + 0.24 * densityScale));
        const nextDot = this.puzzle.dots[nextIdx];
        if (nextDot && Math.hypot(nextDot.x - pt.x, nextDot.y - pt.y) <= hitRadius) {
          this.commitConnection(nextIdx);
          return;
        }
        const tappedIdx = this.findNearestUnconnectedDot(pt.x, pt.y, hitRadius);
        if (tappedIdx > nextIdx) {
          this.wobbleDotIndex = tappedIdx;
          this.wobbleTimer = 0.38;
          this.callbacks.onWrongTap(tappedIdx);
        }
      });
    }
    easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }
  };

  // src/celebrationFx.ts
  var CelebrationOverlay = class {
    constructor(canvas) {
      __publicField(this, "canvas");
      __publicField(this, "ctx");
      __publicField(this, "particles", []);
      __publicField(this, "width", 0);
      __publicField(this, "height", 0);
      __publicField(this, "dpr", 1);
      __publicField(this, "hasDrawn", false);
      __publicField(this, "fxMark", "star");
      __publicField(this, "fxColorTheme", "rainbow");
      this.canvas = canvas;
      const ctx = canvas.getContext("2d", { alpha: true });
      if (!ctx) {
        throw new Error("Could not initialize celebration 2D context");
      }
      this.ctx = ctx;
      this.resize();
    }
    setFxStyle(mark, colorTheme) {
      this.fxMark = mark;
      this.fxColorTheme = colorTheme;
    }
    resize() {
      const w = Math.max(1, window.innerWidth || 800);
      const h = Math.max(1, window.innerHeight || 600);
      this.width = w;
      this.height = h;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pxW = Math.round(w * this.dpr);
      const pxH = Math.round(h * this.dpr);
      if (this.canvas.width !== pxW || this.canvas.height !== pxH) {
        this.canvas.width = pxW;
        this.canvas.height = pxH;
      }
    }
    /**
     * Triggers a multi-wave celebratory burst of confetti and
     * twinkling marks around the given page bounding rect.
     */
    trigger(pageRect, accentColor, inkColor) {
      this.resize();
      this.particles = [];
      const w = this.width;
      const h = this.height;
      const isCompact = w < 640 || h < 480;
      const rect = pageRect && pageRect.width > 40 && pageRect.height > 40 ? pageRect : {
        left: w * 0.25,
        right: w * 0.75,
        top: h * 0.16,
        bottom: h * 0.84,
        width: w * 0.5,
        height: h * 0.68
      };
      const leftX = Math.max(24, rect.left + 8);
      const rightX = Math.min(w - 24, rect.right - 8);
      const midY = rect.top + rect.height * 0.56;
      const topY = Math.max(28, rect.top + 12);
      const palette = getFxColorPairs(this.fxColorTheme, accentColor, inkColor);
      const sideCount = isCompact ? 20 : 30;
      const topShowerCount = isCompact ? 14 : 22;
      const sparkleCount = isCompact ? 22 : 34;
      for (let side = 0; side < 2; side++) {
        const isLeft = side === 0;
        const originX = isLeft ? leftX : rightX;
        for (let i = 0; i < sideCount; i++) {
          const pair = palette[Math.floor(Math.random() * palette.length)];
          const baseAngle = isLeft ? -Math.PI * 0.58 : -Math.PI * 0.42;
          const spread = (Math.random() - 0.5) * 1.05;
          const angle = baseAngle + spread;
          const speed = (isCompact ? 270 : 360) + Math.random() * (isCompact ? 240 : 330);
          const shapeRoll = Math.random();
          const isMark = shapeRoll < 0.56;
          const shape = isMark ? resolveMarkShape(this.fxMark, i + side * 7) : shapeRoll < 0.78 ? "ribbon" : shapeRoll < 0.92 ? "rect" : "circle";
          this.particles.push({
            x: originX + (Math.random() - 0.5) * 18,
            y: midY + (Math.random() - 0.5) * rect.height * 0.32,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 60,
            gravity: 240 + Math.random() * 140,
            drag: 0.982,
            size: isMark ? 7.5 + Math.random() * 5 : shape === "ribbon" ? 6.5 + Math.random() * 4 : 5.5 + Math.random() * 4.5,
            aspect: shape === "ribbon" ? 2.4 + Math.random() * 0.9 : 1.45 + Math.random() * 0.6,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * (isMark ? 5.2 : 8.5),
            flipPhase: Math.random() * Math.PI * 2,
            flipSpeed: 4.5 + Math.random() * 6.5,
            swayPhase: Math.random() * Math.PI * 2,
            swaySpeed: 2.2 + Math.random() * 2.4,
            swayAmp: 26 + Math.random() * 34,
            life: 0,
            maxLife: 2.2 + Math.random() * 1.4,
            delay: Math.random() * 0.14,
            color: pair.front,
            backColor: pair.back,
            shape,
            twinkleSpeed: isMark ? 5 + Math.random() * 4 : 0,
            twinklePhase: Math.random() * Math.PI * 2,
            hasGlow: isMark && shape === "sparkle"
          });
        }
      }
      for (let i = 0; i < topShowerCount; i++) {
        const pair = palette[Math.floor(Math.random() * palette.length)];
        const edgeBias = i % 3 === 0 ? 0.5 + (Math.random() - 0.5) * 0.85 : i % 2 === 0 ? Math.random() * 0.35 : 0.65 + Math.random() * 0.35;
        const startX = Math.max(18, Math.min(w - 18, rect.left - 30 + edgeBias * (rect.width + 60)));
        const shapeRoll = Math.random();
        const isMark = shapeRoll < 0.48;
        const shape = isMark ? resolveMarkShape(this.fxMark, i + 3) : shapeRoll < 0.76 ? "rect" : "ribbon";
        this.particles.push({
          x: startX,
          y: Math.max(8, topY - 18 - Math.random() * 28),
          vx: (Math.random() - 0.5) * 85,
          vy: 30 + Math.random() * 75,
          gravity: 115 + Math.random() * 75,
          drag: 0.988,
          size: isMark ? 6.5 + Math.random() * 4.5 : 5 + Math.random() * 4,
          aspect: 1.6 + Math.random() * 0.8,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * (isMark ? 4.2 : 6),
          flipPhase: Math.random() * Math.PI * 2,
          flipSpeed: 3.5 + Math.random() * 5,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 2 + Math.random() * 2,
          swayAmp: 32 + Math.random() * 38,
          life: 0,
          maxLife: 2.6 + Math.random() * 1.4,
          delay: 0.18 + Math.random() * 0.45,
          color: pair.front,
          backColor: pair.back,
          shape,
          twinkleSpeed: isMark ? 4.5 + Math.random() * 4 : 0,
          twinklePhase: Math.random() * Math.PI * 2,
          hasGlow: false
        });
      }
      for (let i = 0; i < sparkleCount; i++) {
        const perimeterAngle = i / sparkleCount * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
        const rx = rect.width * 0.52 + (Math.random() - 0.25) * 44;
        const ry = rect.height * 0.52 + (Math.random() - 0.25) * 44;
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const sx = Math.max(14, Math.min(w - 14, cx + Math.cos(perimeterAngle) * rx));
        const sy = Math.max(14, Math.min(h - 14, cy + Math.sin(perimeterAngle) * ry));
        const outSpeed = 18 + Math.random() * 46;
        const pair = palette[i % palette.length];
        const markShape = resolveMarkShape(this.fxMark, i);
        this.particles.push({
          x: sx,
          y: sy,
          vx: Math.cos(perimeterAngle) * outSpeed,
          vy: Math.sin(perimeterAngle) * outSpeed - 18,
          gravity: -8,
          // Gentle dreamy upward float
          drag: 0.975,
          size: 6.2 + Math.random() * 6.5,
          aspect: 1,
          rotation: Math.random() * Math.PI,
          rotSpeed: (Math.random() - 0.5) * 2.2,
          flipPhase: 0,
          flipSpeed: 0,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 1.8 + Math.random() * 1.6,
          swayAmp: 8 + Math.random() * 10,
          life: 0,
          maxLife: 1.5 + Math.random() * 1.3,
          delay: Math.random() * 0.55,
          color: pair.front,
          backColor: pair.back,
          shape: markShape,
          twinkleSpeed: 7 + Math.random() * 6,
          twinklePhase: Math.random() * Math.PI * 2,
          hasGlow: true
        });
      }
    }
    /**
     * Triggers a compact preview burst around the selector so players immediately
     * see their newly chosen mark and color theme fly across the screen.
     */
    triggerPreview(anchorRect, accentColor, inkColor) {
      this.resize();
      const w = this.width;
      const h = this.height;
      const cx = anchorRect ? anchorRect.left + anchorRect.width * 0.5 : w * 0.5;
      const cy = anchorRect ? Math.max(48, anchorRect.top + anchorRect.height * 0.28) : h * 0.42;
      const palette = getFxColorPairs(this.fxColorTheme, accentColor, inkColor);
      const count = 26;
      for (let i = 0; i < count; i++) {
        const pair = palette[i % palette.length];
        const angle = i / count * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const speed = 150 + Math.random() * 210;
        const isMark = i % 5 !== 0;
        const shape = isMark ? resolveMarkShape(this.fxMark, i) : "ribbon";
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 32,
          y: cy + (Math.random() - 0.5) * 24,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 90,
          gravity: 210 + Math.random() * 90,
          drag: 0.972,
          size: isMark ? 8.5 + Math.random() * 4.5 : 6 + Math.random() * 3,
          aspect: 2.1,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 5.2,
          flipPhase: Math.random() * Math.PI * 2,
          flipSpeed: 5,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 2.4,
          swayAmp: 18,
          life: 0,
          maxLife: 1.2 + Math.random() * 0.7,
          delay: Math.random() * 0.08,
          color: pair.front,
          backColor: pair.back,
          shape,
          twinkleSpeed: isMark ? 6.5 : 0,
          twinklePhase: Math.random() * Math.PI * 2,
          hasGlow: isMark
        });
      }
      if (this.particles.length > 140) {
        this.particles.splice(0, this.particles.length - 140);
      }
    }
    /** Immediately clears all particles and resets the overlay canvas. */
    clear() {
      this.particles.length = 0;
      if (this.hasDrawn) {
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.hasDrawn = false;
      }
    }
    getActiveCount() {
      return this.particles.length;
    }
    update(dt) {
      if (this.particles.length === 0) return;
      const clampedDt = Math.min(dt, 0.05);
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        if (p.delay > 0) {
          p.delay -= clampedDt;
          continue;
        }
        p.life += clampedDt;
        if (p.life >= p.maxLife || p.y > this.height + 40) {
          this.particles.splice(i, 1);
          continue;
        }
        const dragFactor = Math.pow(p.drag, clampedDt * 60);
        p.vx *= dragFactor;
        p.vy *= dragFactor;
        p.vy += p.gravity * clampedDt;
        p.swayPhase += p.swaySpeed * clampedDt;
        const swayVx = Math.cos(p.swayPhase) * p.swayAmp;
        p.x += (p.vx + swayVx) * clampedDt;
        p.y += p.vy * clampedDt;
        p.rotation += p.rotSpeed * clampedDt;
        p.flipPhase += p.flipSpeed * clampedDt;
      }
    }
    render() {
      if (this.particles.length === 0) {
        if (this.hasDrawn) {
          this.ctx.setTransform(1, 0, 0, 1, 0, 0);
          this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
          this.hasDrawn = false;
        }
        return;
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.width, this.height);
      for (const p of this.particles) {
        if (p.delay > 0) continue;
        const t = p.life / p.maxLife;
        const fadeIn = Math.min(1, p.life / 0.12);
        const fadeOut = t > 0.7 ? Math.max(0, 1 - (t - 0.7) / 0.3) : 1;
        let alpha = fadeIn * fadeOut;
        if (p.twinkleSpeed > 0) {
          const twinkle = 0.65 + 0.35 * Math.sin(p.life * p.twinkleSpeed + p.twinklePhase);
          alpha *= twinkle;
        }
        if (alpha <= 0.01) continue;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        if (p.shape === "rect" || p.shape === "ribbon") {
          const cosFlip = Math.cos(p.flipPhase);
          const scaleY = Math.max(0.18, Math.abs(cosFlip));
          ctx.scale(1, scaleY);
          ctx.fillStyle = cosFlip >= 0 ? p.color : p.backColor;
          const w = p.size * p.aspect;
          const h = p.size;
          ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
        } else if (p.shape === "circle") {
          const cosFlip = Math.cos(p.flipPhase);
          ctx.scale(1, Math.max(0.25, Math.abs(cosFlip)));
          ctx.fillStyle = cosFlip >= 0 ? p.color : p.backColor;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const pulse = p.twinkleSpeed > 0 ? 0.86 + 0.22 * Math.sin(p.life * p.twinkleSpeed + p.twinklePhase) : 1;
          const r = p.size * pulse;
          if (p.hasGlow) {
            ctx.save();
            ctx.fillStyle = p.color;
            ctx.globalAlpha = alpha * 0.26;
            ctx.beginPath();
            ctx.arc(0, 0, r * 1.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          drawMarkShape(ctx, p.shape, 0, 0, r, p.color, p.backColor, 0.7);
        }
        ctx.restore();
      }
      ctx.restore();
      this.hasDrawn = true;
    }
  };

  // src/coloringMode.ts
  var STORYBOOK_PALETTE = [
    { id: "red", color: "#f25c6b", label: "いちごあか" },
    { id: "orange", color: "#ff9642", label: "みかんオレンジ" },
    { id: "yellow", color: "#ffd84d", label: "ひまわりきいろ" },
    { id: "lime", color: "#9ed95b", label: "ライムグリーン" },
    { id: "green", color: "#4cb87a", label: "もりみどり" },
    { id: "mint", color: "#58ccb8", label: "ミントいろ" },
    { id: "sky", color: "#5ec2f7", label: "そらいろ" },
    { id: "blue", color: "#5878e0", label: "ほしぞらあお" },
    { id: "purple", color: "#ad7ae8", label: "すみれむらさき" },
    { id: "pink", color: "#ff94be", label: "さくらピンク" },
    { id: "peach", color: "#ffc9a6", label: "ももクリーム" },
    { id: "brown", color: "#b57242", label: "どんぐりちゃいろ" },
    { id: "charcoal", color: "#453e59", label: "よるいろグレー" },
    { id: "white", color: "#ffffff", label: "しろ（けしごむ）", isEraser: true }
  ];
  var SVG_NS = "http://www.w3.org/2000/svg";
  var SHAPE_SELECTOR = "path, circle, ellipse, rect, polygon";
  var ColoringController = class {
    constructor(svgLayer, callbacks) {
      __publicField(this, "svgLayer");
      __publicField(this, "callbacks");
      __publicField(this, "active", false);
      __publicField(this, "selectedSwatchIndex", 0);
      __publicField(this, "regions", /* @__PURE__ */ new Map());
      __publicField(this, "history", []);
      __publicField(this, "fxLayer", null);
      __publicField(this, "boundPointerDown");
      this.svgLayer = svgLayer;
      this.callbacks = callbacks;
      this.boundPointerDown = (e) => this.handlePointerDown(e);
      this.svgLayer.addEventListener("pointerdown", this.boundPointerDown);
    }
    isActive() {
      return this.active;
    }
    getSelectedColor() {
      return STORYBOOK_PALETTE[this.selectedSwatchIndex]?.color ?? STORYBOOK_PALETTE[0].color;
    }
    getSelectedIndex() {
      return this.selectedSwatchIndex;
    }
    setSelectedIndex(index) {
      if (index < 0 || index >= STORYBOOK_PALETTE.length) return;
      this.selectedSwatchIndex = index;
    }
    canUndo() {
      return this.history.length > 0;
    }
    hasCustomColors() {
      for (const rec of this.regions.values()) {
        const current = rec.el.getAttribute(rec.attr);
        if (current !== rec.originalValue) {
          return true;
        }
      }
      return false;
    }
    getColoredRegionCount() {
      let count = 0;
      for (const rec of this.regions.values()) {
        if (rec.el.getAttribute(rec.attr) !== rec.originalValue) {
          count++;
        }
      }
      return count;
    }
    /**
     * Call whenever a new puzzle's SVG markup is injected into `#puzzle-svg-layer`.
     * Clears previous state and prepares regions lazily when entering coloring mode.
     */
    resetForNewPuzzle() {
      this.active = false;
      this.regions.clear();
      this.history = [];
      this.fxLayer = null;
      this.svgLayer.classList.remove("coloring-active", "has-custom-coloring");
      this.notifyHistory();
    }
    enter() {
      if (this.active) return;
      if (this.regions.size === 0) {
        this.prepareSvgRegions();
      }
      this.active = true;
      this.svgLayer.classList.add("coloring-active");
      this.notifyHistory();
    }
    exit() {
      if (!this.active) return;
      this.active = false;
      this.svgLayer.classList.remove("coloring-active");
      this.svgLayer.classList.toggle("has-custom-coloring", this.hasCustomColors());
      this.notifyHistory();
    }
    undo() {
      const last = this.history.pop();
      if (!last) return false;
      if (last.prevValue === null) {
        last.el.removeAttribute(last.attr);
      } else {
        last.el.setAttribute(last.attr, last.prevValue);
      }
      this.pulseRegion(last.el);
      this.svgLayer.classList.toggle("has-custom-coloring", this.hasCustomColors());
      this.notifyHistory();
      return true;
    }
    resetColors() {
      if (!this.hasCustomColors() && this.history.length === 0) return false;
      for (const rec of this.regions.values()) {
        if (rec.originalValue === null) {
          rec.el.removeAttribute(rec.attr);
        } else {
          rec.el.setAttribute(rec.attr, rec.originalValue);
        }
      }
      this.history = [];
      this.svgLayer.classList.remove("has-custom-coloring");
      this.notifyHistory();
      return true;
    }
    /**
     * Programmatically paint the nth fillable region (for automated verification).
     */
    paintRegionByIndex(regionIndex, color) {
      if (this.regions.size === 0) {
        this.prepareSvgRegions();
      }
      const list = Array.from(this.regions.values());
      const rec = list[regionIndex];
      if (!rec) return false;
      const targetColor = color ?? this.getSelectedColor();
      this.applyColorToRegion(rec, targetColor, 300, 300);
      return true;
    }
    getFillableRegionCount() {
      if (this.regions.size === 0) {
        this.prepareSvgRegions();
      }
      return this.regions.size;
    }
    prepareSvgRegions() {
      this.regions.clear();
      this.history = [];
      this.svgLayer.querySelectorAll(".coloring-fx-layer").forEach((n) => n.remove());
      const elements = Array.from(this.svgLayer.querySelectorAll(SHAPE_SELECTOR));
      for (const el of elements) {
        if (el.closest("defs, clipPath, mask")) continue;
        const classification = this.classifyShape(el);
        if (classification === null) {
          el.classList.add("coloring-non-interactive");
          continue;
        }
        const originalValue = el.getAttribute(classification);
        this.regions.set(el, {
          el,
          attr: classification,
          originalValue
        });
        el.classList.add("colorable-region");
        el.dataset.colorableAttr = classification;
      }
      const fx = document.createElementNS(SVG_NS, "g");
      fx.setAttribute("class", "coloring-fx-layer");
      fx.setAttribute("pointer-events", "none");
      this.svgLayer.appendChild(fx);
      this.fxLayer = fx;
    }
    classifyShape(el) {
      const tag = el.tagName.toLowerCase();
      const fillAttr = (el.getAttribute("fill") ?? "").trim().toLowerCase();
      const strokeAttr = (el.getAttribute("stroke") ?? "").trim().toLowerCase();
      const strokeWidth = parseFloat(el.getAttribute("stroke-width") ?? "0") || 0;
      if (tag === "circle") {
        const r = parseFloat(el.getAttribute("r") ?? "0") || 0;
        if (r > 0 && r <= 4.8) {
          return null;
        }
      }
      if (fillAttr === "none") {
        if (strokeAttr && strokeAttr !== "none" && strokeWidth >= 8) {
          return "stroke";
        }
        return null;
      }
      if (tag === "path" && !fillAttr) {
        const d = el.getAttribute("d") ?? "";
        const isClosed = /[zZ]\s*$/.test(d.trim());
        if (!isClosed && strokeAttr && strokeAttr !== "none") {
          return strokeWidth >= 8 ? "stroke" : null;
        }
      }
      return "fill";
    }
    handlePointerDown(e) {
      if (!this.active) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const target = e.target;
      if (!target) return;
      const geom = target.closest(".colorable-region");
      if (!geom) return;
      const rec = this.regions.get(geom);
      if (!rec) return;
      e.preventDefault();
      e.stopPropagation();
      const pt = this.clientToSvgPoint(e.clientX, e.clientY);
      const chosen = this.getSelectedColor();
      this.applyColorToRegion(rec, chosen, pt.x, pt.y);
    }
    applyColorToRegion(rec, color, svgX, svgY) {
      const prevValue = rec.el.getAttribute(rec.attr);
      if (prevValue === color) {
        this.spawnWatercolorRipple(svgX, svgY, color);
        this.pulseRegion(rec.el);
        this.callbacks.onPaint(this.selectedSwatchIndex, this.getColoredRegionCount());
        return;
      }
      this.history.push({
        el: rec.el,
        attr: rec.attr,
        prevValue,
        nextValue: color
      });
      if (this.history.length > 80) {
        this.history.shift();
      }
      rec.el.setAttribute(rec.attr, color);
      this.pulseRegion(rec.el);
      this.spawnWatercolorRipple(svgX, svgY, color);
      const hasEdits = this.hasCustomColors();
      this.svgLayer.classList.toggle("has-custom-coloring", hasEdits);
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        try {
          navigator.vibrate(10);
        } catch {
        }
      }
      this.callbacks.onPaint(this.selectedSwatchIndex, this.getColoredRegionCount());
      this.notifyHistory();
    }
    pulseRegion(el) {
      el.classList.remove("color-pop");
      void el.getBoundingClientRect();
      el.classList.add("color-pop");
      window.setTimeout(() => {
        el.classList.remove("color-pop");
      }, 340);
    }
    spawnWatercolorRipple(x, y, color) {
      if (!this.fxLayer) return;
      const strokeColor = color.toLowerCase() === "#ffffff" ? "#d4b88c" : color;
      const ring = document.createElementNS(SVG_NS, "circle");
      ring.setAttribute("cx", x.toFixed(1));
      ring.setAttribute("cy", y.toFixed(1));
      ring.setAttribute("r", "10");
      ring.setAttribute("fill", color);
      ring.setAttribute("fill-opacity", "0.32");
      ring.setAttribute("stroke", strokeColor);
      ring.setAttribute("stroke-width", "3.5");
      ring.setAttribute("class", "coloring-ripple");
      this.fxLayer.appendChild(ring);
      const droplets = [];
      for (let i = 0; i < 4; i++) {
        const angle = Math.PI * 2 * i / 4 + Math.random() * 0.6;
        const dist = 18 + Math.random() * 14;
        const drop = document.createElementNS(SVG_NS, "circle");
        drop.setAttribute("cx", (x + Math.cos(angle) * dist).toFixed(1));
        drop.setAttribute("cy", (y + Math.sin(angle) * dist).toFixed(1));
        drop.setAttribute("r", (3 + Math.random() * 2.2).toFixed(1));
        drop.setAttribute("fill", strokeColor);
        drop.setAttribute("class", "coloring-droplet");
        this.fxLayer.appendChild(drop);
        droplets.push(drop);
      }
      window.setTimeout(() => {
        ring.remove();
        for (const d of droplets) d.remove();
      }, 460);
    }
    clientToSvgPoint(clientX, clientY) {
      const rect = this.svgLayer.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return { x: 300, y: 300 };
      }
      const x = (clientX - rect.left) / rect.width * 600;
      const y = (clientY - rect.top) / rect.height * 600;
      return {
        x: Math.max(0, Math.min(600, x)),
        y: Math.max(0, Math.min(600, y))
      };
    }
    notifyHistory() {
      this.callbacks.onHistoryChange(
        this.canUndo(),
        this.hasCustomColors(),
        this.getColoredRegionCount()
      );
    }
  };

  // src/customPuzzles.ts
  var CUSTOM_PUZZLES_STORAGE_KEY = "tentsunagi_custom_puzzles_v1";
  var MAX_CUSTOM_PUZZLES = 24;
  var CUSTOM_BOOK_THEMES = [
    {
      id: "starry",
      label: "ほしぞら",
      inkColor: "#3558a8",
      accentColor: "#f5b841",
      spineColor: "#3658a6",
      fillColors: ["#b7dcff", "#ffe799", "#d2c6ff", "#a8ebd2"],
      backdropColor: "#e4f0ff"
    },
    {
      id: "berry",
      label: "いちご",
      inkColor: "#c23f6a",
      accentColor: "#ff8fb1",
      spineColor: "#c94872",
      fillColors: ["#ffc4d6", "#ffe3a8", "#ffd1e8", "#c6f0d8"],
      backdropColor: "#ffeaf1"
    },
    {
      id: "forest",
      label: "もり",
      inkColor: "#2d7a52",
      accentColor: "#7ad48b",
      spineColor: "#2f8257",
      fillColors: ["#b8ecc8", "#ffea9f", "#c7e9f5", "#ffd4b2"],
      backdropColor: "#e6f7ea"
    },
    {
      id: "sunny",
      label: "ひまわり",
      inkColor: "#c46b1a",
      accentColor: "#ffc84d",
      spineColor: "#d1771f",
      fillColors: ["#ffe299", "#ffc7a6", "#d8f0b0", "#c7e6ff"],
      backdropColor: "#fff3d6"
    },
    {
      id: "violet",
      label: "すみれ",
      inkColor: "#6f48a8",
      accentColor: "#c794ff",
      spineColor: "#744bb0",
      fillColors: ["#dfccff", "#ffcce3", "#c4e6ff", "#ffe8a8"],
      backdropColor: "#f1e8ff"
    },
    {
      id: "cocoa",
      label: "どんぐり",
      inkColor: "#7a4b2a",
      accentColor: "#e09a5b",
      spineColor: "#82502c",
      fillColors: ["#f2d2b1", "#ffe8a6", "#c8e8c8", "#f7c8c8"],
      backdropColor: "#f7ece0"
    }
  ];
  function getCustomBookTheme(themeId) {
    return CUSTOM_BOOK_THEMES.find((t) => t.id === themeId) ?? CUSTOM_BOOK_THEMES[0];
  }
  function escapeHtml(raw) {
    return raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function round1(v) {
    return Math.round(v * 10) / 10;
  }
  function clampCoord(v) {
    if (!Number.isFinite(v)) return 300;
    return round1(Math.max(36, Math.min(564, v)));
  }
  function buildCustomSvgContent(strokes, theme) {
    const parts = [
      bgCircle(theme.backdropColor, 0.62),
      decoStar(96, 102, 13, theme.accentColor),
      decoStar(506, 114, 11, "#ffd454"),
      decoStar(492, 492, 12, theme.accentColor),
      decoStar(108, 486, 9, "#ffd454")
    ];
    strokes.forEach((stroke, sIdx) => {
      if (stroke.pts.length < 2) return;
      const isClosed = stroke.closeLoop && stroke.pts.length >= 3;
      const d = stroke.pts.length >= 4 ? smoothPath(stroke.pts, isClosed) : polyPath(stroke.pts, isClosed);
      if (!d) return;
      if (isClosed) {
        const fillColor = theme.fillColors[sIdx % theme.fillColors.length];
        parts.push(
          `<path d="${d}" fill="${fillColor}" stroke="${theme.inkColor}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`
        );
      } else {
        parts.push(
          `<path d="${d}" fill="none" stroke="${theme.inkColor}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`
        );
      }
    });
    return parts.join("");
  }
  function buildPuzzleFromCustomRecord(record) {
    const theme = getCustomBookTheme(record.themeId);
    const validStrokes = record.strokes.filter((s) => s.pts.length >= 2);
    const specs = validStrokes.map((s, idx) => ({
      pts: s.pts,
      closeLoop: s.closeLoop && s.pts.length >= 3,
      partName: validStrokes.length > 1 ? `せん ${idx + 1}` : void 0
    }));
    const dots = combineStrokes(specs);
    const firstClose = validStrokes[0]?.closeLoop && (validStrokes[0]?.pts.length ?? 0) >= 3;
    return {
      id: record.id,
      title: record.title.trim() || "わたしの点つなぎ",
      subtitle: "じぶんでつくった オリジナルえほん",
      category: "custom",
      difficulty: difficultyFromCount(dots.length),
      inkColor: theme.inkColor,
      accentColor: theme.accentColor,
      spineColor: theme.spineColor,
      closeLoop: Boolean(firstClose),
      dots,
      svgContent: buildCustomSvgContent(validStrokes, theme),
      isCustom: true,
      createdAt: record.createdAt
    };
  }
  function sanitizeRecord(raw) {
    if (!raw || typeof raw !== "object") return null;
    const obj = raw;
    const id = typeof obj.id === "string" && obj.id.startsWith("custom_") ? obj.id : "";
    if (!id) return null;
    const title = typeof obj.title === "string" && obj.title.trim().length > 0 ? obj.title.trim().slice(0, 24) : "わたしの点つなぎ";
    const themeId = typeof obj.themeId === "string" ? obj.themeId : CUSTOM_BOOK_THEMES[0].id;
    const createdAt = Number.isFinite(obj.createdAt) ? Number(obj.createdAt) : Date.now();
    if (!Array.isArray(obj.strokes)) return null;
    const strokes = [];
    let totalDots = 0;
    for (const s of obj.strokes) {
      if (!s || typeof s !== "object") continue;
      const sObj = s;
      if (!Array.isArray(sObj.pts)) continue;
      const pts = [];
      for (const pt of sObj.pts) {
        if (Array.isArray(pt) && pt.length >= 2 && Number.isFinite(pt[0]) && Number.isFinite(pt[1])) {
          if (totalDots >= 80) break;
          pts.push([clampCoord(Number(pt[0])), clampCoord(Number(pt[1]))]);
          totalDots++;
        }
      }
      if (pts.length >= 2) {
        strokes.push({
          pts,
          closeLoop: Boolean(sObj.closeLoop) && pts.length >= 3
        });
      }
    }
    if (totalDots < 3 || strokes.length === 0) return null;
    return { id, title, themeId, strokes, createdAt };
  }
  function sanitizeList(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    for (const item of raw) {
      const clean = sanitizeRecord(item);
      if (clean && !seen.has(clean.id)) {
        seen.add(clean.id);
        out.push(clean);
      }
      if (out.length >= MAX_CUSTOM_PUZZLES) break;
    }
    return out;
  }
  function loadCustomRecordsSync() {
    try {
      const raw = window.localStorage?.getItem(CUSTOM_PUZZLES_STORAGE_KEY);
      if (!raw) return [];
      return sanitizeList(JSON.parse(raw));
    } catch {
      return [];
    }
  }
  async function loadCustomRecordsAsync() {
    const local = loadCustomRecordsSync();
    try {
      const remote = sanitizeList(
        await loadState(CUSTOM_PUZZLES_STORAGE_KEY, [])
      );
      if (remote.length === 0) return local;
      if (local.length === 0) return remote;
      const map = /* @__PURE__ */ new Map();
      for (const r of [...local, ...remote]) {
        if (!map.has(r.id)) map.set(r.id, r);
      }
      return Array.from(map.values()).sort((a, b) => b.createdAt - a.createdAt).slice(0, MAX_CUSTOM_PUZZLES);
    } catch {
      return local;
    }
  }
  function saveCustomRecords(records) {
    const trimmed = records.slice(0, MAX_CUSTOM_PUZZLES);
    try {
      window.localStorage?.setItem(CUSTOM_PUZZLES_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
    }
    void saveState(CUSTOM_PUZZLES_STORAGE_KEY, trimmed).catch(() => void 0);
  }
  function createCustomPuzzleId() {
    const rand = Math.random().toString(36).slice(2, 7);
    return `custom_${Date.now().toString(36)}_${rand}`;
  }

  // src/createMode.ts
  var MAX_CREATE_DOTS = 60;
  var MIN_CREATE_DOTS = 3;
  function round12(v) {
    return Math.round(v * 10) / 10;
  }
  function clampBoard(v) {
    return round12(Math.max(44, Math.min(556, v)));
  }
  function cloneStrokes(strokes) {
    return strokes.map((s) => ({
      pts: s.pts.map(([x, y]) => [x, y]),
      closeLoop: s.closeLoop
    }));
  }
  function pointToSegDist(px, py, ax, ay, bx, by) {
    const vx = bx - ax;
    const vy = by - ay;
    const wx = px - ax;
    const wy = py - ay;
    const c1 = vx * wx + vy * wy;
    if (c1 <= 0) return Math.hypot(px - ax, py - ay);
    const c2 = vx * vx + vy * vy;
    if (c2 <= c1) return Math.hypot(px - bx, py - by);
    const t = c1 / c2;
    return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
  }
  function rdpSimplify(pts, epsilon) {
    if (pts.length <= 2) return pts;
    let maxDist = 0;
    let maxIdx = 0;
    const first = pts[0];
    const last = pts[pts.length - 1];
    for (let i = 1; i < pts.length - 1; i++) {
      const d = pointToSegDist(pts[i][0], pts[i][1], first[0], first[1], last[0], last[1]);
      if (d > maxDist) {
        maxDist = d;
        maxIdx = i;
      }
    }
    if (maxDist > epsilon) {
      const left = rdpSimplify(pts.slice(0, maxIdx + 1), epsilon);
      const right = rdpSimplify(pts.slice(maxIdx), epsilon);
      return [...left.slice(0, -1), ...right];
    }
    return [first, last];
  }
  function convertFreehandToDots(rawPts, remainingBudget) {
    if (rawPts.length < 2 || remainingBudget < 2) return null;
    let totalLen = 0;
    for (let i = 1; i < rawPts.length; i++) {
      totalLen += Math.hypot(
        rawPts[i][0] - rawPts[i - 1][0],
        rawPts[i][1] - rawPts[i - 1][1]
      );
    }
    if (totalLen < 28) return null;
    const start = rawPts[0];
    const end = rawPts[rawPts.length - 1];
    const endDist = Math.hypot(end[0] - start[0], end[1] - start[1]);
    const closeLoop = totalLen >= 115 && endDist <= 46;
    const working = closeLoop ? rawPts.slice(0, Math.max(3, rawPts.length - 2)) : rawPts;
    const simplified = rdpSimplify(working, 7.5);
    const maxSegLen = Math.max(44, Math.min(72, totalLen / Math.max(4, Math.min(18, remainingBudget))));
    const spaced = [simplified[0]];
    for (let i = 1; i < simplified.length; i++) {
      const prev = spaced[spaced.length - 1];
      const curr = simplified[i];
      const dist = Math.hypot(curr[0] - prev[0], curr[1] - prev[1]);
      if (dist < 22 && i < simplified.length - 1) {
        continue;
      }
      if (dist > maxSegLen) {
        const steps = Math.ceil(dist / maxSegLen);
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          spaced.push([
            clampBoard(prev[0] + (curr[0] - prev[0]) * t),
            clampBoard(prev[1] + (curr[1] - prev[1]) * t)
          ]);
        }
      } else {
        spaced.push([clampBoard(curr[0]), clampBoard(curr[1])]);
      }
    }
    if (closeLoop && spaced.length > 3) {
      const last = spaced[spaced.length - 1];
      if (Math.hypot(last[0] - spaced[0][0], last[1] - spaced[0][1]) < 26) {
        spaced.pop();
      }
    }
    let finalPts = spaced;
    if (finalPts.length > remainingBudget) {
      const thinned = [];
      for (let i = 0; i < remainingBudget; i++) {
        const idx = Math.min(
          finalPts.length - 1,
          Math.round(i * (finalPts.length - 1) / Math.max(1, remainingBudget - 1))
        );
        thinned.push(finalPts[idx]);
      }
      finalPts = thinned;
    }
    if (finalPts.length < 2) return null;
    return {
      pts: finalPts,
      closeLoop: closeLoop && finalPts.length >= 3
    };
  }
  var CreateEditorController = class {
    constructor(canvas, callbacks) {
      __publicField(this, "canvas");
      __publicField(this, "ctx");
      __publicField(this, "callbacks");
      __publicField(this, "tool", "tap");
      __publicField(this, "theme", CUSTOM_BOOK_THEMES[0]);
      __publicField(this, "mode", "numbers");
      // Completed strokes + current active stroke being built
      __publicField(this, "strokes", [{ pts: [], closeLoop: false }]);
      __publicField(this, "undoStack", []);
      // Freehand drawing state
      __publicField(this, "isDrawingFreehand", false);
      __publicField(this, "activePointerId", null);
      __publicField(this, "freehandTrail", []);
      // Hover preview state (desktop mouse)
      __publicField(this, "hoverPos", null);
      // Animation state
      __publicField(this, "time", 0);
      __publicField(this, "sparkles", []);
      __publicField(this, "cssSize", 560);
      __publicField(this, "scale", 1);
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context for create editor canvas");
      }
      this.ctx = ctx;
      this.callbacks = callbacks;
      this.bindEvents();
      this.resize();
    }
    bindEvents() {
      this.canvas.addEventListener("pointerdown", (e) => this.handlePointerDown(e));
      this.canvas.addEventListener("pointermove", (e) => this.handlePointerMove(e));
      this.canvas.addEventListener("pointerup", (e) => this.handlePointerUp(e));
      this.canvas.addEventListener("pointercancel", (e) => this.handlePointerUp(e));
      this.canvas.addEventListener("pointerleave", () => {
        this.hoverPos = null;
      });
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const size = Math.max(240, Math.min(rect.width || 560, rect.height || 560));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.cssSize = size;
      this.scale = size / 600;
      const targetW = Math.round(size * dpr);
      const targetH = Math.round(size * dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    setTool(tool) {
      this.tool = tool;
      this.isDrawingFreehand = false;
      this.freehandTrail = [];
      this.callbacks.onStateChange();
    }
    getTool() {
      return this.tool;
    }
    setTheme(themeId) {
      this.theme = getCustomBookTheme(themeId);
      this.callbacks.onStateChange();
    }
    getThemeId() {
      return this.theme.id;
    }
    setNumberingMode(mode) {
      this.mode = mode;
    }
    getTotalDotCount() {
      let total = 0;
      for (const s of this.strokes) {
        total += s.pts.length;
      }
      return total;
    }
    /** Number of strokes that have at least 1 dot */
    getActiveStrokeCount() {
      return this.strokes.filter((s) => s.pts.length > 0).length;
    }
    /** Number of valid playable strokes (>= 2 dots) */
    getValidStrokes() {
      return this.strokes.filter((s) => s.pts.length >= 2).map((s) => ({
        pts: s.pts.map(([x, y]) => [x, y]),
        closeLoop: s.closeLoop && s.pts.length >= 3
      }));
    }
    getPlayableDotCount() {
      return this.getValidStrokes().reduce((sum, s) => sum + s.pts.length, 0);
    }
    canSave() {
      const valid = this.getValidStrokes();
      const playableDots = valid.reduce((sum, s) => sum + s.pts.length, 0);
      return valid.length > 0 && playableDots >= MIN_CREATE_DOTS;
    }
    canUndo() {
      return this.undoStack.length > 0;
    }
    canStartNextStroke() {
      const current = this.getCurrentStroke();
      return current.pts.length >= 2 && this.getTotalDotCount() < MAX_CREATE_DOTS;
    }
    canToggleCloseLoop() {
      const target = this.getTargetStrokeForCloseToggle();
      return Boolean(target && target.pts.length >= 3);
    }
    isTargetStrokeClosed() {
      const target = this.getTargetStrokeForCloseToggle();
      return Boolean(target && target.closeLoop);
    }
    getCurrentStroke() {
      if (this.strokes.length === 0) {
        this.strokes.push({ pts: [], closeLoop: false });
      }
      return this.strokes[this.strokes.length - 1];
    }
    getTargetStrokeForCloseToggle() {
      const current = this.getCurrentStroke();
      if (current.pts.length >= 3) return current;
      if (current.pts.length === 0 && this.strokes.length >= 2) {
        const prev = this.strokes[this.strokes.length - 2];
        if (prev.pts.length >= 3) return prev;
      }
      return null;
    }
    pushUndo() {
      this.undoStack.push(cloneStrokes(this.strokes));
      if (this.undoStack.length > 80) {
        this.undoStack.shift();
      }
    }
    undo() {
      if (this.undoStack.length === 0) return false;
      this.strokes = this.undoStack.pop();
      if (this.strokes.length === 0) {
        this.strokes = [{ pts: [], closeLoop: false }];
      }
      this.isDrawingFreehand = false;
      this.freehandTrail = [];
      this.callbacks.onStateChange();
      return true;
    }
    clear() {
      if (this.getTotalDotCount() === 0) return;
      this.pushUndo();
      this.strokes = [{ pts: [], closeLoop: false }];
      this.isDrawingFreehand = false;
      this.freehandTrail = [];
      this.sparkles = [];
      this.callbacks.onStateChange();
    }
    resetFresh() {
      this.strokes = [{ pts: [], closeLoop: false }];
      this.undoStack = [];
      this.isDrawingFreehand = false;
      this.freehandTrail = [];
      this.sparkles = [];
      this.hoverPos = null;
      this.callbacks.onStateChange();
    }
    nextStroke() {
      const current = this.getCurrentStroke();
      if (current.pts.length < 2) {
        this.callbacks.onFeedback("いまの線に 2てん いじょう打ってから「つぎの線へ」をおしてね");
        return false;
      }
      this.pushUndo();
      this.strokes.push({ pts: [], closeLoop: false });
      this.callbacks.onStrokeComplete(this.getActiveStrokeCount());
      this.callbacks.onStateChange();
      this.callbacks.onFeedback(`✨ あたらしい線（せん ${this.strokes.length}）を はじめるよ！`);
      return true;
    }
    toggleCloseLoop() {
      const target = this.getTargetStrokeForCloseToggle();
      if (!target || target.pts.length < 3) {
        this.callbacks.onFeedback("3てん いじょうある線なら わっかに とじられるよ");
        return false;
      }
      this.pushUndo();
      target.closeLoop = !target.closeLoop;
      if (target === this.getCurrentStroke() && target.closeLoop) {
        this.strokes.push({ pts: [], closeLoop: false });
      }
      this.callbacks.onStateChange();
      this.callbacks.onFeedback(
        target.closeLoop ? "⭕ せんを ぐるっと とじたよ！" : "➰ せんの とじを ひらいたよ"
      );
      return true;
    }
    clientToBoard(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = (clientX - rect.left) / (rect.width || 1) * 600;
      const y = (clientY - rect.top) / (rect.height || 1) * 600;
      return [clampBoard(x), clampBoard(y)];
    }
    spawnSparkles(x, y, count = 7) {
      for (let i = 0; i < count; i++) {
        const a = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 28 + Math.random() * 64;
        this.sparkles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.25,
          size: 3.5 + Math.random() * 3.5,
          color: i % 2 === 0 ? "#ffd859" : this.theme.accentColor
        });
      }
    }
    handlePointerDown(e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      e.preventDefault();
      this.callbacks.onFirstInteraction();
      const pos = this.clientToBoard(e.clientX, e.clientY);
      if (this.tool === "draw") {
        if (this.getTotalDotCount() >= MAX_CREATE_DOTS) {
          this.callbacks.onFeedback(`てんは ぜんぶで ${MAX_CREATE_DOTS}てん までだよ！`);
          return;
        }
        this.isDrawingFreehand = true;
        this.activePointerId = e.pointerId;
        this.freehandTrail = [pos];
        try {
          this.canvas.setPointerCapture(e.pointerId);
        } catch {
        }
        return;
      }
      this.placeDotAt(pos[0], pos[1]);
    }
    handlePointerMove(e) {
      const pos = this.clientToBoard(e.clientX, e.clientY);
      if (e.pointerType === "mouse") {
        this.hoverPos = pos;
      }
      if (!this.isDrawingFreehand || e.pointerId !== this.activePointerId) return;
      e.preventDefault();
      const last = this.freehandTrail[this.freehandTrail.length - 1];
      if (!last || Math.hypot(pos[0] - last[0], pos[1] - last[1]) >= 6) {
        this.freehandTrail.push(pos);
      }
    }
    handlePointerUp(e) {
      if (!this.isDrawingFreehand || e.pointerId !== this.activePointerId) return;
      e.preventDefault();
      this.isDrawingFreehand = false;
      this.activePointerId = null;
      const trail = this.freehandTrail;
      this.freehandTrail = [];
      const remaining = MAX_CREATE_DOTS - this.getTotalDotCount();
      const converted = convertFreehandToDots(trail, remaining);
      if (!converted) {
        this.callbacks.onFeedback("もう少し ながく なぞって線をかいてみてね");
        return;
      }
      this.pushUndo();
      const current = this.getCurrentStroke();
      if (current.pts.length === 0) {
        current.pts = converted.pts;
        current.closeLoop = converted.closeLoop;
      } else if (current.pts.length === 1) {
        current.pts = converted.pts;
        current.closeLoop = converted.closeLoop;
      } else {
        this.strokes.push({
          pts: converted.pts,
          closeLoop: converted.closeLoop
        });
      }
      this.strokes.push({ pts: [], closeLoop: false });
      const lastPt = converted.pts[converted.pts.length - 1];
      this.spawnSparkles(lastPt[0], lastPt[1], 10);
      this.callbacks.onStrokeComplete(this.getActiveStrokeCount());
      this.callbacks.onStateChange();
      this.callbacks.onFeedback(
        converted.closeLoop ? `✨ ${converted.pts.length}てんの わっかの線が できたよ！` : `✨ ${converted.pts.length}てんの 線が できたよ！ つぎの線もかいてみよう`
      );
    }
    /** Programmatic or pointer tap dot placement */
    placeDotAt(x, y) {
      const cx = clampBoard(x);
      const cy = clampBoard(y);
      const current = this.getCurrentStroke();
      if (current.pts.length >= 3) {
        const first = current.pts[0];
        if (Math.hypot(cx - first[0], cy - first[1]) <= 26) {
          this.pushUndo();
          current.closeLoop = true;
          this.strokes.push({ pts: [], closeLoop: false });
          this.spawnSparkles(first[0], first[1], 12);
          this.callbacks.onStrokeComplete(this.getActiveStrokeCount());
          this.callbacks.onStateChange();
          this.callbacks.onFeedback("⭕ スタートの点につながって わっかができたよ！ つぎの線をかいてね");
          return true;
        }
      }
      if (this.getTotalDotCount() >= MAX_CREATE_DOTS) {
        this.callbacks.onFeedback(`てんは ぜんぶで ${MAX_CREATE_DOTS}てん までだよ！`);
        return false;
      }
      if (current.pts.length > 0) {
        const prev = current.pts[current.pts.length - 1];
        if (Math.hypot(cx - prev[0], cy - prev[1]) < 15) {
          return false;
        }
      }
      this.pushUndo();
      current.pts.push([cx, cy]);
      this.spawnSparkles(cx, cy, 7);
      this.callbacks.onDotAdded(this.getTotalDotCount());
      this.callbacks.onStateChange();
      return true;
    }
    update(dt) {
      this.time += dt;
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const sp = this.sparkles[i];
        sp.life += dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.94;
        sp.vy *= 0.94;
        if (sp.life >= sp.maxLife) {
          this.sparkles.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.cssSize, this.cssSize);
      ctx.save();
      ctx.scale(this.scale, this.scale);
      ctx.fillStyle = "rgba(156, 122, 78, 0.22)";
      for (let gx = 60; gx <= 540; gx += 60) {
        for (let gy = 60; gy <= 540; gy += 60) {
          ctx.beginPath();
          ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (this.getTotalDotCount() === 0 && !this.isDrawingFreehand) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "rgba(114, 88, 60, 0.56)";
        ctx.font = "700 22px 'Varela Round', 'Hiragino Maru Gothic ProN', sans-serif";
        ctx.fillText(
          this.tool === "tap" ? "✨ キャンバスをタップして 点をうとう" : "✏️ ゆびやマウスで なぞって描こう",
          300,
          282
        );
        ctx.fillStyle = "rgba(130, 102, 72, 0.48)";
        ctx.font = "600 15px 'Varela Round', 'Hiragino Maru Gothic ProN', sans-serif";
        ctx.fillText(
          this.tool === "tap" ? "3てん いじょう打つと 点つなぎパズルができるよ！" : "描きおわると じどうで 点つなぎになるよ！",
          300,
          318
        );
        ctx.restore();
      }
      let globalDotIdx = 0;
      const activeStrokeIdx = this.strokes.length - 1;
      this.strokes.forEach((stroke, sIdx) => {
        const pts = stroke.pts;
        if (pts.length === 0) return;
        const isActive = sIdx === activeStrokeIdx;
        if (stroke.closeLoop && pts.length >= 3) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) {
            ctx.lineTo(pts[i][0], pts[i][1]);
          }
          ctx.closePath();
          ctx.fillStyle = this.theme.fillColors[sIdx % this.theme.fillColors.length];
          ctx.globalAlpha = 0.28;
          ctx.fill();
          ctx.restore();
        }
        if (pts.length >= 2) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) {
            ctx.lineTo(pts[i][0], pts[i][1]);
          }
          if (stroke.closeLoop && pts.length >= 3) {
            ctx.closePath();
          }
          ctx.strokeStyle = this.theme.inkColor;
          ctx.lineWidth = isActive ? 5.2 : 4.4;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.globalAlpha = isActive ? 0.88 : 0.62;
          ctx.stroke();
          ctx.restore();
        }
        if (isActive && this.tool === "tap" && this.hoverPos && pts.length > 0) {
          const last = pts[pts.length - 1];
          const nearFirst = pts.length >= 3 && Math.hypot(this.hoverPos[0] - pts[0][0], this.hoverPos[1] - pts[0][1]) <= 26;
          const targetX = nearFirst ? pts[0][0] : this.hoverPos[0];
          const targetY = nearFirst ? pts[0][1] : this.hoverPos[1];
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(last[0], last[1]);
          ctx.lineTo(targetX, targetY);
          ctx.setLineDash([7, 7]);
          ctx.strokeStyle = nearFirst ? "#e89b1c" : this.theme.inkColor;
          ctx.lineWidth = 3;
          ctx.globalAlpha = 0.55;
          ctx.stroke();
          if (nearFirst) {
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.arc(pts[0][0], pts[0][1], 21 + Math.sin(this.time * 6) * 2.5, 0, Math.PI * 2);
            ctx.strokeStyle = "#f5b841";
            ctx.lineWidth = 3.2;
            ctx.globalAlpha = 0.85;
            ctx.stroke();
          }
          ctx.restore();
        }
        for (let i = 0; i < pts.length; i++) {
          const [x, y] = pts[i];
          const isStrokeStart = i === 0;
          const isLastPlaced = isActive && i === pts.length - 1;
          const label = getDotLabel(globalDotIdx, this.mode);
          if (isLastPlaced) {
            const pulse = 13 + Math.sin(this.time * 5.2) * 2.4;
            ctx.save();
            ctx.beginPath();
            ctx.arc(x, y, pulse, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(245, 184, 65, 0.28)";
            ctx.fill();
            ctx.restore();
          }
          ctx.save();
          ctx.beginPath();
          ctx.arc(x, y, isStrokeStart ? 9.5 : 7.2, 0, Math.PI * 2);
          ctx.fillStyle = isStrokeStart ? "#f5b841" : "#ffffff";
          ctx.fill();
          ctx.lineWidth = 2.8;
          ctx.strokeStyle = isStrokeStart ? "#9c5b0b" : this.theme.inkColor;
          ctx.stroke();
          if (!isStrokeStart) {
            ctx.beginPath();
            ctx.arc(x, y, 2.8, 0, Math.PI * 2);
            ctx.fillStyle = this.theme.inkColor;
            ctx.fill();
          }
          const lx = x + (x > 520 ? -16 : 14);
          const ly = y + (y < 76 ? 18 : -14);
          ctx.font = "700 14px 'Varela Round', 'Hiragino Maru Gothic ProN', sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.lineWidth = 4;
          ctx.strokeStyle = "rgba(255, 251, 240, 0.94)";
          ctx.strokeText(label, lx, ly);
          ctx.fillStyle = isStrokeStart ? "#8f4d00" : "#2d243b";
          ctx.fillText(label, lx, ly);
          ctx.restore();
          globalDotIdx++;
        }
      });
      if (this.isDrawingFreehand && this.freehandTrail.length >= 2) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(this.freehandTrail[0][0], this.freehandTrail[0][1]);
        for (let i = 1; i < this.freehandTrail.length; i++) {
          ctx.lineTo(this.freehandTrail[i][0], this.freehandTrail[i][1]);
        }
        ctx.strokeStyle = this.theme.accentColor;
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.globalAlpha = 0.32;
        ctx.stroke();
        ctx.strokeStyle = this.theme.inkColor;
        ctx.lineWidth = 4.5;
        ctx.globalAlpha = 0.92;
        ctx.stroke();
        const st = this.freehandTrail[0];
        ctx.beginPath();
        ctx.arc(st[0], st[1], 8, 0, Math.PI * 2);
        ctx.fillStyle = "#f5b841";
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = "#9c5b0b";
        ctx.stroke();
        ctx.restore();
      }
      for (const sp of this.sparkles) {
        const alpha = Math.max(0, 1 - sp.life / sp.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  };

  // src/puzzles/animals.ts
  var catHead = [
    [212, 186],
    [184, 112],
    [254, 154],
    [300, 148],
    [346, 154],
    [416, 112],
    [388, 186],
    [412, 248],
    [372, 298],
    [300, 310],
    [228, 298],
    [188, 248]
  ];
  var catBody = [
    [236, 304],
    [196, 378],
    [208, 458],
    [268, 466],
    [332, 466],
    [392, 458],
    [404, 378],
    [364, 304]
  ];
  var catTail = [
    [398, 434],
    [468, 424],
    [496, 366],
    [464, 320]
  ];
  var catCollar = quadPts([242, 312], [300, 336], [358, 312], 3);
  var catWhiskerL = [
    [208, 250],
    [146, 244]
  ];
  var catWhiskerR = [
    [392, 250],
    [454, 244]
  ];
  var catDots = combineStrokes([
    { pts: catHead, closeLoop: true, labelOffset: 22, partName: "かおとみみ" },
    { pts: catBody, closeLoop: false, labelOffset: 21, partName: "からだとあんよ" },
    { pts: catTail, closeLoop: false, labelOffset: 20, partName: "くるんとしっぽ" },
    { pts: catCollar, closeLoop: false, labelOffset: 18, partName: "くびわ" },
    { pts: catWhiskerL, closeLoop: false, labelOffset: 18, partName: "ひだりのおひげ" },
    { pts: catWhiskerR, closeLoop: false, labelOffset: 18, partName: "みぎのおひげ" }
  ]);
  var owlBody = [
    [218, 134],
    [262, 168],
    [338, 168],
    [382, 134],
    [404, 206],
    [426, 294],
    [406, 396],
    [346, 444],
    [254, 444],
    [194, 396],
    [174, 294],
    [196, 206]
  ];
  var owlBelly = [
    [234, 326],
    [252, 410],
    [300, 428],
    [348, 410],
    [366, 326]
  ];
  var owlWingL = [
    [184, 266],
    [136, 326],
    [162, 392],
    [198, 366]
  ];
  var owlWingR = [
    [416, 266],
    [464, 326],
    [438, 392],
    [402, 366]
  ];
  var owlEyeL = circlePts(254, 244, 34, 34, 4, -45);
  var owlEyeR = circlePts(346, 244, 34, 34, 4, -45);
  var owlBranch = [
    [112, 466],
    [300, 456],
    [488, 466]
  ];
  var owlDots = combineStrokes([
    { pts: owlBody, closeLoop: true, labelOffset: 22, partName: "からだ" },
    { pts: owlWingL, closeLoop: false, labelOffset: 20, partName: "ひだりのつばさ" },
    { pts: owlWingR, closeLoop: false, labelOffset: 20, partName: "みぎのつばさ" },
    { pts: owlEyeL, closeLoop: true, labelOffset: 17, partName: "ひだりのおめめ" },
    { pts: owlEyeR, closeLoop: true, labelOffset: 17, partName: "みぎのおめめ" },
    { pts: owlBelly, closeLoop: false, labelOffset: 17, partName: "おなかのもよう" },
    { pts: owlBranch, closeLoop: false, labelOffset: 19, partName: "とまりぎ" }
  ]);
  var eleBody = [
    [208, 178],
    [292, 166],
    [386, 198],
    [448, 264],
    [462, 356],
    [444, 454],
    [384, 454],
    [372, 384],
    [292, 386],
    [280, 454],
    [220, 454],
    [204, 366],
    [158, 376],
    [112, 358],
    [104, 314],
    [136, 304],
    [154, 330],
    [172, 286],
    [172, 224]
  ];
  var eleEar = [
    [272, 214],
    [344, 214],
    [364, 284],
    [334, 344],
    [268, 326]
  ];
  var eleTusk = [
    [174, 326],
    [146, 354],
    [192, 354]
  ];
  var eleTail = [
    [460, 340],
    [504, 364],
    [514, 408]
  ];
  var eleWaterL = quadPts([108, 280], [92, 218], [134, 186], 3);
  var eleWaterR = quadPts([124, 282], [142, 214], [182, 176], 3);
  var elephantDots = combineStrokes([
    { pts: eleBody, closeLoop: true, labelOffset: 22, partName: "からだとお鼻" },
    { pts: eleEar, closeLoop: true, labelOffset: 18, partName: "おおきなおみみ" },
    { pts: eleTusk, closeLoop: false, labelOffset: 17, partName: "きば" },
    { pts: eleTail, closeLoop: false, labelOffset: 18, partName: "しっぽ" },
    { pts: eleWaterL, closeLoop: false, labelOffset: 18, partName: "みずしぶき" },
    { pts: eleWaterR, closeLoop: false, labelOffset: 18, partName: "キラキラしぶき" }
  ]);
  var lionMane = radialPts(300, 246, 20, (i) => i % 2 === 0 ? 156 : 126);
  var lionFace = circlePts(300, 248, 86, 82, 8, -90);
  var lionBody = [
    [234, 386],
    [212, 468],
    [264, 488],
    [336, 488],
    [388, 468],
    [366, 386]
  ];
  var lionTail = [
    [384, 444],
    [456, 434],
    [496, 376],
    [514, 336]
  ];
  var lionSnout = [
    [272, 266],
    [300, 254],
    [328, 266],
    [300, 294]
  ];
  var lionWhiskersL = [
    [248, 268],
    [216, 274]
  ];
  var lionWhiskersR = [
    [352, 268],
    [384, 274]
  ];
  var lionDots = combineStrokes([
    { pts: lionMane, closeLoop: true, labelOffset: 22, partName: "ふさふさたてがみ" },
    { pts: lionFace, closeLoop: true, labelOffset: 18, partName: "かお" },
    { pts: lionBody, closeLoop: false, labelOffset: 20, partName: "からだとあんよ" },
    { pts: lionTail, closeLoop: false, labelOffset: 19, partName: "しっぽ" },
    { pts: lionSnout, closeLoop: true, labelOffset: 16, partName: "おはなとくち" },
    { pts: lionWhiskersL, closeLoop: false, labelOffset: 16, partName: "ひだりのおひげ" },
    { pts: lionWhiskersR, closeLoop: false, labelOffset: 16, partName: "みぎのおひげ" }
  ]);
  var rabbitOutline = [
    [248, 224],
    [216, 126],
    [244, 86],
    [280, 124],
    [292, 206],
    [316, 206],
    [336, 124],
    [372, 88],
    [396, 130],
    [356, 226],
    [394, 274],
    [386, 336],
    [416, 392],
    [456, 404],
    [448, 444],
    [398, 464],
    [234, 464],
    [184, 424],
    [192, 356],
    [222, 304],
    [208, 256]
  ];
  var rabbitDots = combineStrokes([
    { pts: rabbitOutline, closeLoop: true, labelOffset: 22, partName: "ウサギのシルエット" }
  ]);
  var chickOutline = [
    [286, 146],
    [308, 108],
    [334, 144],
    [388, 174],
    [416, 232],
    [456, 254],
    [416, 282],
    [408, 344],
    [382, 408],
    [332, 448],
    [254, 448],
    [196, 412],
    [148, 366],
    [178, 326],
    [188, 256],
    [224, 182]
  ];
  var chickDots = combineStrokes([
    { pts: chickOutline, closeLoop: true, labelOffset: 22, partName: "ヒヨコのからだ" }
  ]);
  var pandaHead = circlePts(300, 214, 96, 84, 8, -90);
  var pandaEarL = [
    [224, 152],
    [184, 118],
    [174, 166],
    [204, 198]
  ];
  var pandaEarR = [
    [376, 152],
    [416, 118],
    [426, 166],
    [396, 198]
  ];
  var pandaBody = [
    [226, 298],
    [182, 376],
    [204, 464],
    [272, 476],
    [328, 476],
    [396, 464],
    [418, 376],
    [374, 298]
  ];
  var pandaBelly = circlePts(300, 396, 52, 48, 6, -90);
  var pandaEyePatchL = circlePts(256, 214, 26, 22, 4, -45);
  var pandaEyePatchR = circlePts(344, 214, 26, 22, 4, -45);
  var pandaBamboo = [
    [468, 472],
    [468, 342],
    [468, 212],
    [468, 126]
  ];
  var pandaDots = combineStrokes([
    { pts: pandaHead, closeLoop: true, labelOffset: 21, partName: "まるいかお" },
    { pts: pandaEarL, closeLoop: false, labelOffset: 19, partName: "ひだりのおみみ" },
    { pts: pandaEarR, closeLoop: false, labelOffset: 19, partName: "みぎのおみみ" },
    { pts: pandaBody, closeLoop: false, labelOffset: 21, partName: "からだ" },
    { pts: pandaBelly, closeLoop: true, labelOffset: 16, partName: "しろいおなか" },
    { pts: pandaEyePatchL, closeLoop: true, labelOffset: 16, partName: "ひだりのもよう" },
    { pts: pandaEyePatchR, closeLoop: true, labelOffset: 16, partName: "みぎのもよう" },
    { pts: pandaBamboo, closeLoop: false, labelOffset: 19, partName: "だいすきなササ" }
  ]);
  var giraffeBody = [
    [192, 134],
    [244, 134],
    [262, 174],
    [284, 316],
    [392, 316],
    [436, 356],
    [426, 484],
    [386, 484],
    [378, 396],
    [284, 396],
    [276, 484],
    [236, 484],
    [234, 344],
    [208, 198],
    [146, 194],
    [144, 156]
  ];
  var giraffeHorns = [
    [204, 132],
    [198, 92],
    [236, 92],
    [230, 132]
  ];
  var giraffeTail = [
    [434, 346],
    [482, 372],
    [496, 424]
  ];
  var giraffeSpot1 = circlePts(256, 264, 18, 18, 4, -45);
  var giraffeSpot2 = circlePts(326, 354, 22, 20, 4, -45);
  var giraffeSpot3 = circlePts(386, 354, 18, 18, 4, -45);
  var giraffeLeaf = [
    [112, 162],
    [84, 138],
    [112, 114],
    [144, 138]
  ];
  var giraffeDots = combineStrokes([
    { pts: giraffeBody, closeLoop: true, labelOffset: 22, partName: "ながいくびとからだ" },
    { pts: giraffeHorns, closeLoop: false, labelOffset: 18, partName: "かわいいツノ" },
    { pts: giraffeTail, closeLoop: false, labelOffset: 18, partName: "しっぽ" },
    { pts: giraffeSpot1, closeLoop: true, labelOffset: 16, partName: "くびのもよう" },
    { pts: giraffeSpot2, closeLoop: true, labelOffset: 16, partName: "せなかのもよう" },
    { pts: giraffeSpot3, closeLoop: true, labelOffset: 16, partName: "おしりのもよう" },
    { pts: giraffeLeaf, closeLoop: true, labelOffset: 18, partName: "おいしいはっぱ" }
  ]);
  var pengBody = [
    [300, 112],
    [372, 134],
    [396, 212],
    [416, 316],
    [402, 412],
    [346, 456],
    [254, 456],
    [198, 412],
    [184, 316],
    [204, 212],
    [228, 134]
  ];
  var pengBelly = [
    [300, 168],
    [352, 212],
    [364, 316],
    [344, 412],
    [300, 434],
    [256, 412],
    [236, 316],
    [248, 212]
  ];
  var pengWingL = [
    [194, 256],
    [124, 294],
    [118, 354],
    [184, 344]
  ];
  var pengWingR = [
    [406, 256],
    [476, 294],
    [482, 354],
    [416, 344]
  ];
  var pengScarf = [
    [218, 242],
    [300, 258],
    [382, 242],
    [374, 276],
    [300, 290],
    [226, 276]
  ];
  var pengBeak = [
    [280, 206],
    [320, 206],
    [300, 234]
  ];
  var pengFootL = [
    [226, 456],
    [194, 488],
    [264, 488]
  ];
  var pengFootR = [
    [336, 488],
    [406, 488],
    [374, 456]
  ];
  var pengIce = [
    [104, 508],
    [212, 496],
    [300, 504],
    [388, 496],
    [496, 508]
  ];
  var penguinDots = combineStrokes([
    { pts: pengBody, closeLoop: true, labelOffset: 22, partName: "ペンギンのからだ" },
    { pts: pengBelly, closeLoop: true, labelOffset: 17, partName: "しろいおなか" },
    { pts: pengWingL, closeLoop: false, labelOffset: 20, partName: "ひだりのパタパタ" },
    { pts: pengWingR, closeLoop: false, labelOffset: 20, partName: "みぎのパタパタ" },
    { pts: pengScarf, closeLoop: true, labelOffset: 16, partName: "あかいマフラー" },
    { pts: pengBeak, closeLoop: true, labelOffset: 16, partName: "くちばし" },
    { pts: pengFootL, closeLoop: true, labelOffset: 17, partName: "ひだりのあんよ" },
    { pts: pengFootR, closeLoop: true, labelOffset: 17, partName: "みぎのあんよ" },
    { pts: pengIce, closeLoop: false, labelOffset: 19, partName: "こおりのうえ" }
  ]);
  var dinoBody = [
    [124, 198],
    [164, 152],
    [224, 168],
    [242, 232],
    [268, 286],
    [364, 276],
    [434, 316],
    [514, 366],
    [468, 404],
    [412, 396],
    [404, 476],
    [352, 476],
    [344, 412],
    [272, 412],
    [264, 476],
    [212, 476],
    [208, 366],
    [184, 248],
    [124, 236]
  ];
  var dinoPlate1 = [
    [214, 162],
    [238, 126],
    [248, 174]
  ];
  var dinoPlate2 = [
    [254, 244],
    [288, 212],
    [308, 266]
  ];
  var dinoPlate3 = [
    [324, 266],
    [362, 224],
    [386, 276]
  ];
  var dinoPlate4 = [
    [404, 286],
    [444, 262],
    [454, 316]
  ];
  var dinoBelly = quadPts([212, 366], [308, 386], [404, 376], 4);
  var dinoSpot1 = circlePts(304, 336, 22, 18, 4, -45);
  var dinoSpot2 = circlePts(376, 336, 18, 16, 4, -45);
  var dinoPlant = [
    [98, 476],
    [98, 396],
    [136, 366],
    [98, 336],
    [68, 366]
  ];
  var dinoDots = combineStrokes([
    { pts: dinoBody, closeLoop: true, labelOffset: 22, partName: "キョウリュウのからだ" },
    { pts: dinoPlate1, closeLoop: false, labelOffset: 17, partName: "あたまのトゲ" },
    { pts: dinoPlate2, closeLoop: false, labelOffset: 17, partName: "くびのトゲ" },
    { pts: dinoPlate3, closeLoop: false, labelOffset: 17, partName: "せなかのトゲ" },
    { pts: dinoPlate4, closeLoop: false, labelOffset: 17, partName: "しっぽのトゲ" },
    { pts: dinoBelly, closeLoop: false, labelOffset: 17, partName: "おなかのライン" },
    { pts: dinoSpot1, closeLoop: true, labelOffset: 16, partName: "おおきなもよう" },
    { pts: dinoSpot2, closeLoop: true, labelOffset: 16, partName: "ちいさなもよう" },
    { pts: dinoPlant, closeLoop: false, labelOffset: 18, partName: "シダのはっぱ" }
  ]);
  var ANIMAL_PUZZLES = [
    {
      id: "cat",
      title: "おすわりネコ",
      subtitle: "すずの くびわを つけた なかよしネコ",
      category: "animals",
      difficulty: difficultyFromCount(catDots.length),
      inkColor: "#c46c2b",
      accentColor: "#f5a952",
      spineColor: "#c46c2b",
      closeLoop: true,
      dots: catDots,
      svgContent: `
      <defs>
        <linearGradient id="catFur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffd494"/>
          <stop offset="100%" stop-color="#f2a24c"/>
        </linearGradient>
      </defs>
      ${bgCircle("#fff0da", 0.72)}
      <path d="${smoothPath(catTail, false)}" fill="none" stroke="#e8943c" stroke-width="24" stroke-linecap="round"/>
      <path d="${smoothPath(catTail, false)}" fill="none" stroke="#7d4016" stroke-width="5.5" stroke-linecap="round"/>
      <path d="${smoothPath(catBody, true)}" fill="url(#catFur)" stroke="#7d4016" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="300" cy="404" rx="54" ry="54" fill="#fff5e0"/>
      <path d="${smoothPath(catHead, true)}" fill="url(#catFur)" stroke="#7d4016" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="204,174 196,132 238,158" fill="#ffb0be"/>
      <polygon points="396,174 404,132 362,158" fill="#ffb0be"/>
      <path d="M 288 152 L 288 178 M 300 148 L 300 182 M 312 152 L 312 178" stroke="#c46c2b" stroke-width="5" stroke-linecap="round"/>
      ${cuteEye(258, 224, 10)}
      ${cuteEye(342, 224, 10)}
      ${blush(236, 250, 12, 7)}
      ${blush(364, 250, 12, 7)}
      <polygon points="292,248 308,248 300,258" fill="#eb6c83"/>
      <path d="M 284 266 Q 292 276 300 264 Q 308 276 316 266" fill="none" stroke="#7d4016" stroke-width="4" stroke-linecap="round"/>
      <path d="${polyPath(catWhiskerL, false)}" stroke="#7d4016" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M 208 264 L 152 274" stroke="#7d4016" stroke-width="3.5" stroke-linecap="round"/>
      <path d="${polyPath(catWhiskerR, false)}" stroke="#7d4016" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M 392 264 L 448 274" stroke="#7d4016" stroke-width="3.5" stroke-linecap="round"/>
      <path d="${smoothPath(catCollar, false)}" fill="none" stroke="#e0485a" stroke-width="11" stroke-linecap="round"/>
      <circle cx="300" cy="336" r="12" fill="#ffd44d" stroke="#99640b" stroke-width="3.5"/>
      <circle cx="300" cy="339" r="3.5" fill="#99640b"/>
      <ellipse cx="252" cy="462" rx="22" ry="13" fill="#fff5e0" stroke="#7d4016" stroke-width="4"/>
      <ellipse cx="348" cy="462" rx="22" ry="13" fill="#fff5e0" stroke="#7d4016" stroke-width="4"/>
    `
    },
    {
      id: "owl",
      title: "もりのフクロウ",
      subtitle: "つきあかりの もりで ほーほー",
      category: "animals",
      difficulty: difficultyFromCount(owlDots.length),
      inkColor: "#7a4f2b",
      accentColor: "#589c62",
      spineColor: "#597a49",
      closeLoop: true,
      dots: owlDots,
      svgContent: `
      <defs>
        <linearGradient id="owlGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c48a54"/>
          <stop offset="100%" stop-color="#8c582e"/>
        </linearGradient>
      </defs>
      ${bgCircle("#e6f2df", 0.7)}
      ${decoStar(132, 148, 12, "#ffd454")}
      ${decoStar(468, 152, 10, "#ffd454")}
      <path d="${polyPath(owlBranch, false)}" fill="none" stroke="#6e482b" stroke-width="16" stroke-linecap="round"/>
      <ellipse cx="446" cy="446" rx="18" ry="9" transform="rotate(-24 446 446)" fill="#6cb86c"/>
      <path d="${smoothPath(owlWingL, true)}" fill="#7d4b24" stroke="#4f2d14" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(owlWingR, true)}" fill="#7d4b24" stroke="#4f2d14" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(owlBody, true)}" fill="url(#owlGrad)" stroke="#4f2d14" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(owlBelly, true)}" fill="#f7e8cc" stroke="#996c43" stroke-width="3.5"/>
      <path d="M 262 356 Q 274 368 286 356 M 314 356 Q 326 368 338 356 M 288 386 Q 300 398 312 386" fill="none" stroke="#a87648" stroke-width="4" stroke-linecap="round"/>
      <path d="${smoothPath(owlEyeL, true)}" fill="#fffaf0" stroke="#4f2d14" stroke-width="4.5"/>
      <path d="${smoothPath(owlEyeR, true)}" fill="#fffaf0" stroke="#4f2d14" stroke-width="4.5"/>
      ${cuteEye(254, 244, 14)}
      ${cuteEye(346, 244, 14)}
      <polygon points="286,268 314,268 300,296" fill="#f5a623" stroke="#8a5205" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M 264 446 L 254 466 M 274 446 L 274 468 M 326 446 L 326 468 M 336 446 L 346 466" stroke="#e69b24" stroke-width="6" stroke-linecap="round"/>
    `
    },
    {
      id: "elephant",
      title: "みずあびゾウさん",
      subtitle: "ながいおはなで ぷしゅーっと みずあそび",
      category: "animals",
      difficulty: difficultyFromCount(elephantDots.length),
      inkColor: "#4876a8",
      accentColor: "#75c4f0",
      spineColor: "#4c79a6",
      closeLoop: true,
      dots: elephantDots,
      svgContent: `
      <defs>
        <linearGradient id="eleGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#a8d1f0"/>
          <stop offset="100%" stop-color="#76a9d6"/>
        </linearGradient>
      </defs>
      ${bgCircle("#e3f4ff", 0.72)}
      <path d="${smoothPath(eleWaterL, false)}" fill="none" stroke="#5ec4f2" stroke-width="7" stroke-linecap="round"/>
      <path d="${smoothPath(eleWaterR, false)}" fill="none" stroke="#5ec4f2" stroke-width="7" stroke-linecap="round"/>
      <circle cx="138" cy="176" r="6" fill="#7cd8ff"/>
      <circle cx="192" cy="170" r="6" fill="#7cd8ff"/>
      <path d="${smoothPath(eleTail, false)}" fill="none" stroke="#365c85" stroke-width="6" stroke-linecap="round"/>
      <circle cx="514" cy="410" r="9" fill="#5e90bd"/>
      <path d="${smoothPath(eleBody, true)}" fill="url(#eleGrad)" stroke="#32557d" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(eleTusk, true)}" fill="#fffaf0" stroke="#7d6f5a" stroke-width="4" stroke-linejoin="round"/>
      <path d="${smoothPath(eleEar, true)}" fill="#8dbde3" stroke="#32557d" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="316" cy="276" rx="28" ry="38" fill="#f7c8d4" opacity="0.72"/>
      ${cuteEye(220, 260, 9.5)}
      ${blush(236, 282, 12, 7)}
      <path d="M 226 448 Q 238 438 250 448 M 252 448 Q 264 438 274 448" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/>
      <path d="M 390 448 Q 402 438 414 448 M 416 448 Q 428 438 438 448" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/>
    `
    },
    {
      id: "lion",
      title: "たいようライオン",
      subtitle: "ふさふさ たてがみの やさしいおうさま",
      category: "animals",
      difficulty: difficultyFromCount(lionDots.length),
      inkColor: "#b85b18",
      accentColor: "#f5b83d",
      spineColor: "#b85b18",
      closeLoop: true,
      dots: lionDots,
      svgContent: `
      <defs>
        <radialGradient id="maneGrad" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stop-color="#f28c2e"/>
          <stop offset="100%" stop-color="#c45814"/>
        </radialGradient>
      </defs>
      ${bgCircle("#fff3d6", 0.72)}
      ${decoStar(112, 152, 12, "#ffd454")}
      ${decoStar(488, 152, 12, "#ffd454")}
      <path d="${smoothPath(lionTail, false)}" fill="none" stroke="#7d3b0e" stroke-width="8" stroke-linecap="round"/>
      <ellipse cx="516" cy="328" rx="16" ry="22" transform="rotate(24 516 328)" fill="#c45814" stroke="#7d3b0e" stroke-width="4"/>
      <path d="${smoothPath(lionBody, true)}" fill="#f7c454" stroke="#7d3b0e" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="300" cy="434" rx="46" ry="42" fill="#fff0c4"/>
      <path d="${smoothPath(lionMane, true)}" fill="url(#maneGrad)" stroke="#7d3b0e" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="232" cy="176" r="24" fill="#f7c454" stroke="#7d3b0e" stroke-width="4.5"/>
      <circle cx="368" cy="176" r="24" fill="#f7c454" stroke="#7d3b0e" stroke-width="4.5"/>
      <circle cx="232" cy="176" r="12" fill="#f29b7e"/>
      <circle cx="368" cy="176" r="12" fill="#f29b7e"/>
      <path d="${smoothPath(lionFace, true)}" fill="#fcd168" stroke="#7d3b0e" stroke-width="5"/>
      ${cuteEye(264, 232, 10)}
      ${cuteEye(336, 232, 10)}
      ${blush(244, 258, 13, 7)}
      ${blush(356, 258, 13, 7)}
      <path d="${smoothPath(lionSnout, true)}" fill="#fff2cc" stroke="#7d3b0e" stroke-width="3.5"/>
      <polygon points="288,256 312,256 300,270" fill="#7d3b0e"/>
      <path d="M 284 282 Q 292 292 300 280 Q 308 292 316 282" fill="none" stroke="#7d3b0e" stroke-width="4" stroke-linecap="round"/>
      <path d="${polyPath(lionWhiskersL, false)}" stroke="#7d3b0e" stroke-width="3.5" stroke-linecap="round"/>
      <path d="${polyPath(lionWhiskersR, false)}" stroke="#7d3b0e" stroke-width="3.5" stroke-linecap="round"/>
    `
    },
    {
      id: "rabbit",
      title: "ぴょんぴょんウサギ",
      subtitle: "ながい おみみの ふわふわ ウサギさん",
      category: "animals",
      difficulty: difficultyFromCount(rabbitDots.length),
      inkColor: "#c75b7a",
      accentColor: "#ff9eb8",
      spineColor: "#c75b7a",
      closeLoop: true,
      dots: rabbitDots,
      svgContent: `
      ${bgCircle("#ffeef4", 0.76)}
      ${decoStar(132, 158, 11, "#ffd454")}
      ${decoStar(468, 168, 10, "#ffd454")}
      <ellipse cx="300" cy="472" rx="180" ry="24" fill="#b4e396" opacity="0.58"/>
      <path d="${smoothPath(rabbitOutline, true)}" fill="#fffaf5" stroke="#8a4b60" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="252" cy="148" rx="14" ry="44" transform="rotate(-12 252 148)" fill="#ffb8cc"/>
      <ellipse cx="358" cy="148" rx="14" ry="44" transform="rotate(14 358 148)" fill="#ffb8cc"/>
      <circle cx="436" cy="424" r="24" fill="#ffffff" stroke="#8a4b60" stroke-width="4.5"/>
      <ellipse cx="294" cy="396" rx="52" ry="46" fill="#fff0f4"/>
      ${cuteEye(264, 268, 9.5)}
      ${cuteEye(336, 268, 9.5)}
      ${blush(242, 294, 13, 7)}
      ${blush(358, 294, 13, 7)}
      <polygon points="292,292 308,292 300,302" fill="#f07596"/>
      <path d="M 288 308 Q 294 318 300 306 Q 306 318 312 308" fill="none" stroke="#8a4b60" stroke-width="3.8" stroke-linecap="round"/>
      <ellipse cx="256" cy="458" rx="26" ry="14" fill="#ffe0ea" stroke="#8a4b60" stroke-width="4"/>
      <ellipse cx="348" cy="458" rx="26" ry="14" fill="#ffe0ea" stroke="#8a4b60" stroke-width="4"/>
    `
    },
    {
      id: "chick",
      title: "ぴよぴよヒヨコ",
      subtitle: "きいろい ふわふわ げんきな ヒヨコ",
      category: "animals",
      difficulty: difficultyFromCount(chickDots.length),
      inkColor: "#c98412",
      accentColor: "#ffe052",
      spineColor: "#c98412",
      closeLoop: true,
      dots: chickDots,
      svgContent: `
      <defs>
        <radialGradient id="chickGrad" cx="42%" cy="38%" r="62%">
          <stop offset="0%" stop-color="#fff48f"/>
          <stop offset="100%" stop-color="#f7c831"/>
        </radialGradient>
      </defs>
      ${bgCircle("#e8f7ff", 0.76)}
      ${decoStar(132, 168, 11, "#ffd454")}
      ${decoStar(468, 152, 10, "#ff9ec2")}
      <path d="M 264 448 L 254 492 M 254 492 L 234 498 M 254 492 L 274 498" stroke="#e37f24" stroke-width="7" stroke-linecap="round"/>
      <path d="M 332 448 L 342 492 M 342 492 L 322 498 M 342 492 L 362 498" stroke="#e37f24" stroke-width="7" stroke-linecap="round"/>
      <path d="${smoothPath(chickOutline, true)}" fill="url(#chickGrad)" stroke="#9e620b" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="412,240 456,254 412,276" fill="#ff8f2e" stroke="#9e4d0b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M 234 316 Q 278 286 318 326 Q 282 378 224 356 Z" fill="#ffe866" stroke="#c98412" stroke-width="4"/>
      ${cuteEye(354, 224, 10.5)}
      ${blush(336, 256, 13, 7.5)}
    `
    },
    {
      id: "panda",
      title: "もぐもぐパンダ",
      subtitle: "ささのは だいすき パンダさん",
      category: "animals",
      difficulty: difficultyFromCount(pandaDots.length),
      inkColor: "#3a3a4a",
      accentColor: "#5ea856",
      spineColor: "#3a4a42",
      closeLoop: true,
      dots: pandaDots,
      svgContent: `
      ${bgCircle("#e6f7df", 0.74)}
      <path d="${polyPath(pandaBamboo, false)}" stroke="#5aa84c" stroke-width="16" stroke-linecap="round"/>
      <line x1="458" y1="224" x2="478" y2="224" stroke="#366e2c" stroke-width="4"/>
      <line x1="458" y1="342" x2="478" y2="342" stroke="#366e2c" stroke-width="4"/>
      <ellipse cx="496" cy="186" rx="22" ry="10" transform="rotate(-28 496 186)" fill="#6ec25e"/>
      <ellipse cx="442" cy="166" rx="20" ry="9" transform="rotate(24 442 166)" fill="#6ec25e"/>
      <path d="${smoothPath(pandaEarL, true)}" fill="#2e2d3b" stroke="#1b1a24" stroke-width="5"/>
      <path d="${smoothPath(pandaEarR, true)}" fill="#2e2d3b" stroke="#1b1a24" stroke-width="5"/>
      <path d="${smoothPath(pandaBody, true)}" fill="#2e2d3b" stroke="#1b1a24" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(pandaBelly, true)}" fill="#ffffff" stroke="#2e2d3b" stroke-width="4"/>
      <ellipse cx="236" cy="466" rx="30" ry="18" fill="#2e2d3b" stroke="#1b1a24" stroke-width="4"/>
      <ellipse cx="364" cy="466" rx="30" ry="18" fill="#2e2d3b" stroke="#1b1a24" stroke-width="4"/>
      <circle cx="236" cy="466" r="9" fill="#ffb8c8"/>
      <circle cx="364" cy="466" r="9" fill="#ffb8c8"/>
      <path d="${smoothPath(pandaHead, true)}" fill="#ffffff" stroke="#2e2d3b" stroke-width="5.5"/>
      <path d="${smoothPath(pandaEyePatchL, true)}" fill="#2e2d3b"/>
      <path d="${smoothPath(pandaEyePatchR, true)}" fill="#2e2d3b"/>
      <circle cx="258" cy="212" r="7" fill="#ffffff"/>
      <circle cx="342" cy="212" r="7" fill="#ffffff"/>
      <circle cx="259" cy="212" r="3.5" fill="#1b1a24"/>
      <circle cx="341" cy="212" r="3.5" fill="#1b1a24"/>
      ${blush(236, 246, 12, 7)}
      ${blush(364, 246, 12, 7)}
      <ellipse cx="300" cy="242" rx="11" ry="7.5" fill="#2e2d3b"/>
      <path d="M 286 258 Q 293 268 300 256 Q 307 268 314 258" fill="none" stroke="#2e2d3b" stroke-width="4" stroke-linecap="round"/>
    `
    },
    {
      id: "giraffe",
      title: "のっぽのキリン",
      subtitle: "くびが ながーい やさしい キリン",
      category: "animals",
      difficulty: difficultyFromCount(giraffeDots.length),
      inkColor: "#b56c18",
      accentColor: "#ffd452",
      spineColor: "#b56c18",
      closeLoop: true,
      dots: giraffeDots,
      svgContent: `
      ${bgCircle("#fff5dc", 0.74)}
      <path d="${smoothPath(giraffeLeaf, true)}" fill="#6ec25e" stroke="#2e6b29" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(giraffeTail, false)}" fill="none" stroke="#8c5012" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="496" cy="430" rx="10" ry="14" fill="#9c5616"/>
      <path d="M 204 132 L 198 92 M 230 132 L 236 92" stroke="#8c5012" stroke-width="7" stroke-linecap="round"/>
      <circle cx="198" cy="92" r="9" fill="#9c5616"/>
      <circle cx="236" cy="92" r="9" fill="#9c5616"/>
      <path d="${smoothPath(giraffeBody, true)}" fill="#ffd45c" stroke="#8c5012" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(giraffeSpot1, true)}" fill="#c46e24"/>
      <path d="${smoothPath(giraffeSpot2, true)}" fill="#c46e24"/>
      <path d="${smoothPath(giraffeSpot3, true)}" fill="#c46e24"/>
      <circle cx="254" cy="348" r="14" fill="#c46e24"/>
      <circle cx="242" cy="216" r="12" fill="#c46e24"/>
      ${cuteEye(196, 162, 8.5)}
      ${blush(182, 182, 10, 5.5)}
      <rect x="236" y="472" width="40" height="14" rx="4" fill="#7d4410"/>
      <rect x="386" y="472" width="40" height="14" rx="4" fill="#7d4410"/>
    `
    },
    {
      id: "penguin",
      title: "よちよちペンギン",
      subtitle: "マフラー まいちゃった げんきな ペンギン",
      category: "animals",
      difficulty: difficultyFromCount(penguinDots.length),
      inkColor: "#2c4a75",
      accentColor: "#e85252",
      spineColor: "#2c4a75",
      closeLoop: true,
      dots: penguinDots,
      svgContent: `
      ${bgCircle("#e0f4ff", 0.78)}
      ${decoStar(132, 152, 11, "#8fd8ff")}
      ${decoStar(468, 166, 11, "#8fd8ff")}
      <path d="${smoothPath(pengIce, false)} L 496 530 L 104 530 Z" fill="#ffffff" stroke="#7ab8de" stroke-width="4"/>
      <path d="${smoothPath(pengFootL, true)}" fill="#ff9d2e" stroke="#9e520b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(pengFootR, true)}" fill="#ff9d2e" stroke="#9e520b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(pengWingL, true)}" fill="#354e75" stroke="#1d2d47" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(pengWingR, true)}" fill="#354e75" stroke="#1d2d47" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(pengBody, true)}" fill="#354e75" stroke="#1d2d47" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(pengBelly, true)}" fill="#ffffff" stroke="#1d2d47" stroke-width="4"/>
      <path d="${smoothPath(pengScarf, true)}" fill="#eb4d5c" stroke="#851c27" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M 336 276 L 364 338 L 332 344 L 314 282 Z" fill="#eb4d5c" stroke="#851c27" stroke-width="4" stroke-linejoin="round"/>
      <path d="${polyPath(pengBeak, true)}" fill="#ff9d2e" stroke="#9e520b" stroke-width="4" stroke-linejoin="round"/>
      ${cuteEye(264, 188, 9.5)}
      ${cuteEye(336, 188, 9.5)}
      ${blush(244, 212, 11, 6)}
      ${blush(356, 212, 11, 6)}
    `
    },
    {
      id: "dinosaur",
      title: "やさしいキョウリュウ",
      subtitle: "せなかの トゲがかっこいい おともだち",
      category: "animals",
      difficulty: difficultyFromCount(dinoDots.length),
      inkColor: "#2e7d52",
      accentColor: "#f5b841",
      spineColor: "#2e7d52",
      closeLoop: true,
      dots: dinoDots,
      svgContent: `
      <defs>
        <linearGradient id="dinoGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#8be09e"/>
          <stop offset="100%" stop-color="#48a86b"/>
        </linearGradient>
      </defs>
      ${bgCircle("#eafae6", 0.74)}
      <path d="${smoothPath(dinoPlant, false)}" fill="none" stroke="#48994c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(dinoPlate1, true)}" fill="#ffb84d" stroke="#9c5a12" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(dinoPlate2, true)}" fill="#ffb84d" stroke="#9c5a12" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(dinoPlate3, true)}" fill="#ffb84d" stroke="#9c5a12" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(dinoPlate4, true)}" fill="#ffb84d" stroke="#9c5a12" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(dinoBody, true)}" fill="url(#dinoGrad)" stroke="#1e5c39" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(dinoBelly, false)} L 404 406 Q 308 424 212 396 Z" fill="#dcf7c8"/>
      <path d="${smoothPath(dinoSpot1, true)}" fill="#2e8554" opacity="0.55"/>
      <path d="${smoothPath(dinoSpot2, true)}" fill="#2e8554" opacity="0.55"/>
      ${cuteEye(172, 192, 9)}
      ${blush(186, 214, 11, 6)}
      <path d="M 132 222 Q 152 234 172 224" fill="none" stroke="#1e5c39" stroke-width="4" stroke-linecap="round"/>
    `
    }
  ];

  // src/puzzles/animalsExtra.ts
  var dogOutline = [
    [248, 152],
    [300, 140],
    [352, 152],
    [404, 174],
    [432, 232],
    [410, 294],
    [374, 292],
    [382, 366],
    [414, 434],
    [362, 468],
    [238, 468],
    [186, 434],
    [218, 366],
    [226, 292],
    [190, 294],
    [168, 232],
    [196, 174]
  ];
  var dogTail = [
    [404, 412],
    [462, 384],
    [486, 336]
  ];
  var dogDots = combineStrokes([
    { pts: dogOutline, closeLoop: true, labelOffset: 22, partName: "コイヌのかおとからだ" },
    { pts: dogTail, closeLoop: false, labelOffset: 19, partName: "ふりふりしっぽ" }
  ]);
  var frogOutline = [
    [218, 184],
    [244, 148],
    [276, 178],
    [324, 178],
    [356, 148],
    [382, 184],
    [426, 246],
    [430, 322],
    [456, 384],
    [406, 422],
    [342, 408],
    [258, 408],
    [194, 422],
    [144, 384],
    [170, 322],
    [174, 246]
  ];
  var frogPad = [
    [104, 426],
    [208, 466],
    [340, 474],
    [458, 452],
    [498, 418]
  ];
  var frogDots = combineStrokes([
    { pts: frogOutline, closeLoop: true, labelOffset: 22, partName: "カエルのからだ" },
    { pts: frogPad, closeLoop: false, labelOffset: 20, partName: "はすのはっぱ" }
  ]);
  var foxHead = [
    [222, 184],
    [196, 110],
    [266, 152],
    [334, 152],
    [404, 110],
    [378, 184],
    [408, 244],
    [344, 294],
    [300, 312],
    [256, 294],
    [192, 244]
  ];
  var foxBody = [
    [248, 304],
    [216, 386],
    [226, 464],
    [374, 464],
    [384, 386],
    [352, 304]
  ];
  var foxTail = [
    [382, 434],
    [456, 432],
    [508, 368],
    [496, 296],
    [436, 316],
    [404, 376]
  ];
  var foxChest = [
    [268, 316],
    [256, 382],
    [300, 416],
    [344, 382],
    [332, 316]
  ];
  var foxEarL = [
    [218, 174],
    [210, 134],
    [248, 160]
  ];
  var foxEarR = [
    [382, 174],
    [390, 134],
    [352, 160]
  ];
  var foxLeaf = [
    [126, 424],
    [158, 396],
    [188, 424],
    [158, 452]
  ];
  var foxDots = combineStrokes([
    { pts: foxHead, closeLoop: true, labelOffset: 22, partName: "かおとおみみ" },
    { pts: foxBody, closeLoop: false, labelOffset: 20, partName: "からだとあんよ" },
    { pts: foxTail, closeLoop: true, labelOffset: 20, partName: "ふわふわしっぽ" },
    { pts: foxChest, closeLoop: false, labelOffset: 17, partName: "むねのけ" },
    { pts: foxEarL, closeLoop: false, labelOffset: 16, partName: "ひだりみみのうちがわ" },
    { pts: foxEarR, closeLoop: false, labelOffset: 16, partName: "みぎみみのうちがわ" },
    { pts: foxLeaf, closeLoop: true, labelOffset: 18, partName: "あきのはっぱ" }
  ]);
  var koalaHead = circlePts(300, 224, 92, 84, 10, -90);
  var koalaEarL = arcPts(196, 202, 54, 54, 72, 312, 6);
  var koalaEarR = arcPts(404, 202, 54, 54, -132, 108, 6);
  var koalaBody = [
    [234, 300],
    [208, 378],
    [226, 444],
    [300, 456],
    [374, 444],
    [392, 378],
    [366, 300]
  ];
  var koalaNose = circlePts(300, 238, 22, 30, 6, -90);
  var koalaArmL = [
    [216, 336],
    [164, 358],
    [180, 396],
    [238, 384]
  ];
  var koalaArmR = [
    [384, 336],
    [436, 358],
    [420, 396],
    [362, 384]
  ];
  var koalaBranch = [
    [84, 466],
    [220, 456],
    [380, 456],
    [516, 440]
  ];
  var koalaLeaf = [
    [468, 412],
    [504, 368],
    [526, 404],
    [496, 434]
  ];
  var koalaDots = combineStrokes([
    { pts: koalaHead, closeLoop: true, labelOffset: 22, partName: "まるいかお" },
    { pts: koalaEarL, closeLoop: false, labelOffset: 20, partName: "ひだりのふわふわみみ" },
    { pts: koalaEarR, closeLoop: false, labelOffset: 20, partName: "みぎのふわふわみみ" },
    { pts: koalaBody, closeLoop: false, labelOffset: 20, partName: "からだ" },
    { pts: koalaNose, closeLoop: true, labelOffset: 16, partName: "おおきなおはな" },
    { pts: koalaArmL, closeLoop: false, labelOffset: 17, partName: "ひだりのおてて" },
    { pts: koalaArmR, closeLoop: false, labelOffset: 17, partName: "みぎのおてて" },
    { pts: koalaBranch, closeLoop: false, labelOffset: 19, partName: "ユーカリのえだ" },
    { pts: koalaLeaf, closeLoop: true, labelOffset: 17, partName: "ユーカリのはっぱ" }
  ]);
  var sqHead = [
    [212, 166],
    [258, 156],
    [300, 192],
    [304, 248],
    [266, 286],
    [202, 286],
    [164, 244],
    [174, 190]
  ];
  var sqEarL = [
    [192, 174],
    [184, 118],
    [226, 152]
  ];
  var sqEarR = [
    [246, 156],
    [266, 112],
    [288, 164]
  ];
  var sqBody = [
    [204, 288],
    [182, 368],
    [206, 456],
    [318, 456],
    [340, 384],
    [312, 304],
    [272, 286]
  ];
  var sqTail = [
    [334, 412],
    [416, 424],
    [492, 366],
    [512, 268],
    [474, 176],
    [394, 166],
    [346, 224],
    [364, 294],
    [424, 294],
    [414, 356],
    [348, 364]
  ];
  var sqBelly = quadPts([214, 314], [192, 384], [244, 444], 4);
  var sqAcornBody = [
    [124, 336],
    [164, 336],
    [166, 378],
    [144, 404],
    [122, 378]
  ];
  var sqAcornCap = [
    [114, 332],
    [144, 306],
    [174, 332]
  ];
  var sqStripe = [
    [288, 326],
    [314, 372],
    [304, 420]
  ];
  var squirrelDots = combineStrokes([
    { pts: sqHead, closeLoop: true, labelOffset: 22, partName: "かお" },
    { pts: sqEarL, closeLoop: false, labelOffset: 18, partName: "ひだりのおみみ" },
    { pts: sqEarR, closeLoop: false, labelOffset: 18, partName: "みぎのおみみ" },
    { pts: sqBody, closeLoop: false, labelOffset: 20, partName: "からだとあんよ" },
    { pts: sqTail, closeLoop: false, labelOffset: 20, partName: "くるんと大きなしっぽ" },
    { pts: sqBelly, closeLoop: false, labelOffset: 17, partName: "おなか" },
    { pts: sqAcornBody, closeLoop: true, labelOffset: 17, partName: "どんぐりのみ" },
    { pts: sqAcornCap, closeLoop: true, labelOffset: 16, partName: "どんぐりのぼうし" },
    { pts: sqStripe, closeLoop: false, labelOffset: 16, partName: "せなかのしましま" }
  ]);
  var ANIMAL_PUZZLES_EXTRA = [
    {
      id: "dog",
      title: "げんきなコイヌ",
      subtitle: "しっぽを ふりふり あそぼうよ",
      category: "animals",
      difficulty: difficultyFromCount(dogDots.length),
      inkColor: "#b56e2c",
      accentColor: "#f5a94c",
      spineColor: "#b56e2c",
      closeLoop: true,
      dots: dogDots,
      svgContent: `
      <defs>
        <linearGradient id="dogGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f7d098"/>
          <stop offset="100%" stop-color="#e3a862"/>
        </linearGradient>
      </defs>
      ${bgCircle("#fff4df", 0.76)}
      ${decoStar(124, 152, 11, "#ffd454")}
      ${decoStar(476, 156, 10, "#ff9ec2")}
      <path d="${smoothPath(dogTail, false)}" fill="none" stroke="#a66328" stroke-width="18" stroke-linecap="round"/>
      <path d="${smoothPath(dogOutline, true)}" fill="url(#dogGrad)" stroke="#6e3e14" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="192" cy="236" rx="28" ry="54" transform="rotate(14 192 236)" fill="#b87135" stroke="#6e3e14" stroke-width="4.5"/>
      <ellipse cx="408" cy="236" rx="28" ry="54" transform="rotate(-14 408 236)" fill="#b87135" stroke="#6e3e14" stroke-width="4.5"/>
      <ellipse cx="300" cy="396" rx="54" ry="56" fill="#fff5e0"/>
      <ellipse cx="300" cy="264" rx="44" ry="30" fill="#fff5e0"/>
      ${cuteEye(262, 218, 10)}
      ${cuteEye(338, 218, 10)}
      ${blush(238, 246, 12, 7)}
      ${blush(362, 246, 12, 7)}
      <ellipse cx="300" cy="248" rx="14" ry="10" fill="#472914"/>
      <path d="M 282 266 Q 291 278 300 264 Q 309 278 318 266" fill="none" stroke="#6e3e14" stroke-width="4" stroke-linecap="round"/>
      <path d="M 232 308 Q 300 332 368 308" fill="none" stroke="#e84a5f" stroke-width="14" stroke-linecap="round"/>
      <circle cx="300" cy="326" r="12" fill="#ffd44d" stroke="#8a560b" stroke-width="3.5"/>
      <ellipse cx="252" cy="462" rx="26" ry="15" fill="#fff5e0" stroke="#6e3e14" stroke-width="4"/>
      <ellipse cx="348" cy="462" rx="26" ry="15" fill="#fff5e0" stroke="#6e3e14" stroke-width="4"/>
    `
    },
    {
      id: "frog",
      title: "けろけろカエル",
      subtitle: "はすの はっぱで けろけろ うたうよ",
      category: "animals",
      difficulty: difficultyFromCount(frogDots.length),
      inkColor: "#2d8a4e",
      accentColor: "#8ce06c",
      spineColor: "#2d8a4e",
      closeLoop: true,
      dots: frogDots,
      svgContent: `
      <defs>
        <radialGradient id="frogGrad" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#9be876"/>
          <stop offset="100%" stop-color="#4cb85c"/>
        </radialGradient>
      </defs>
      ${bgCircle("#dff7ff", 0.78)}
      <path d="M 104 426 Q 300 492 498 418 Q 396 382 316 408 L 300 434 L 284 408 Q 204 382 104 426 Z" fill="#4ca85a" stroke="#246334" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(frogOutline, true)}" fill="url(#frogGrad)" stroke="#1f5c2e" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="300" cy="342" rx="84" ry="52" fill="#e8fad2"/>
      <circle cx="244" cy="186" r="30" fill="#ffffff" stroke="#1f5c2e" stroke-width="4.5"/>
      <circle cx="356" cy="186" r="30" fill="#ffffff" stroke="#1f5c2e" stroke-width="4.5"/>
      ${cuteEye(244, 186, 12)}
      ${cuteEye(356, 186, 12)}
      ${blush(216, 256, 16, 9)}
      ${blush(384, 256, 16, 9)}
      <path d="M 244 260 Q 300 296 356 260" fill="none" stroke="#1f5c2e" stroke-width="5" stroke-linecap="round"/>
      <circle cx="136" cy="196" r="9" fill="#75d4ff"/>
      <circle cx="464" cy="178" r="11" fill="#75d4ff"/>
    `
    },
    {
      id: "fox",
      title: "しっぽのキツネ",
      subtitle: "ふわふわ しっぽの もりの キツネさん",
      category: "animals",
      difficulty: difficultyFromCount(foxDots.length),
      inkColor: "#c95620",
      accentColor: "#ff9642",
      spineColor: "#c95620",
      closeLoop: true,
      dots: foxDots,
      svgContent: `
      <defs>
        <linearGradient id="foxGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ff9947"/>
          <stop offset="100%" stop-color="#d95820"/>
        </linearGradient>
      </defs>
      ${bgCircle("#fff0db", 0.74)}
      <path d="${smoothPath(foxLeaf, true)}" fill="#e86f38" stroke="#853314" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(foxTail, true)}" fill="url(#foxGrad)" stroke="#7a2f10" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 454 308 Q 498 294 508 342 Q 484 358 456 340 Z" fill="#fffaf0"/>
      <path d="${smoothPath(foxBody, true)}" fill="url(#foxGrad)" stroke="#7a2f10" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(foxChest, true)}" fill="#fffaf0" stroke="#c9956b" stroke-width="3.5"/>
      <path d="${smoothPath(foxHead, true)}" fill="url(#foxGrad)" stroke="#7a2f10" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(foxEarL, true)}" fill="#fff0d6" stroke="#7a2f10" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="${polyPath(foxEarR, true)}" fill="#fff0d6" stroke="#7a2f10" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M 198 248 Q 252 246 300 308 Q 248 300 198 248 Z" fill="#fffaf0"/>
      <path d="M 402 248 Q 348 246 300 308 Q 352 300 402 248 Z" fill="#fffaf0"/>
      ${cuteEye(258, 224, 9.5)}
      ${cuteEye(342, 224, 9.5)}
      ${blush(236, 254, 12, 6.5)}
      ${blush(364, 254, 12, 6.5)}
      <circle cx="300" cy="296" r="10" fill="#2e2124"/>
      <ellipse cx="256" cy="462" rx="24" ry="14" fill="#47302a" stroke="#261815" stroke-width="4"/>
      <ellipse cx="344" cy="462" rx="24" ry="14" fill="#47302a" stroke="#261815" stroke-width="4"/>
    `
    },
    {
      id: "koala",
      title: "ねむたげコアラ",
      subtitle: "ユーカリの きに ぎゅっと しがみつくよ",
      category: "animals",
      difficulty: difficultyFromCount(koalaDots.length),
      inkColor: "#5c6a7d",
      accentColor: "#6cb86c",
      spineColor: "#5c6a7d",
      closeLoop: true,
      dots: koalaDots,
      svgContent: `
      <defs>
        <radialGradient id="koalaGrad" cx="45%" cy="38%" r="65%">
          <stop offset="0%" stop-color="#c2ccd9"/>
          <stop offset="100%" stop-color="#8b99ab"/>
        </radialGradient>
      </defs>
      ${bgCircle("#e6f7e6", 0.76)}
      <path d="${smoothPath(koalaBranch, false)}" fill="none" stroke="#855834" stroke-width="22" stroke-linecap="round"/>
      <path d="${smoothPath(koalaLeaf, true)}" fill="#64ba64" stroke="#2d6e34" stroke-width="4.5" stroke-linejoin="round"/>
      <ellipse cx="122" cy="436" rx="22" ry="12" transform="rotate(-24 122 436)" fill="#64ba64" stroke="#2d6e34" stroke-width="4"/>
      <circle cx="196" cy="202" r="54" fill="#9aa8ba" stroke="#455061" stroke-width="5"/>
      <circle cx="404" cy="202" r="54" fill="#9aa8ba" stroke="#455061" stroke-width="5"/>
      <circle cx="196" cy="202" r="32" fill="#f7e6ea"/>
      <circle cx="404" cy="202" r="32" fill="#f7e6ea"/>
      <path d="${smoothPath(koalaBody, true)}" fill="url(#koalaGrad)" stroke="#455061" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="300" cy="384" rx="50" ry="52" fill="#f5f7fa"/>
      <path d="${smoothPath(koalaArmL, true)}" fill="#9aa8ba" stroke="#455061" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(koalaArmR, true)}" fill="#9aa8ba" stroke="#455061" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(koalaHead, true)}" fill="url(#koalaGrad)" stroke="#455061" stroke-width="5.5"/>
      <path d="${smoothPath(koalaNose, true)}" fill="#3d434f" stroke="#22262e" stroke-width="4"/>
      ${cuteEye(252, 224, 9.5)}
      ${cuteEye(348, 224, 9.5)}
      ${blush(236, 254, 12, 7)}
      ${blush(364, 254, 12, 7)}
      <path d="M 288 278 Q 300 288 312 278" fill="none" stroke="#3d434f" stroke-width="4" stroke-linecap="round"/>
    `
    },
    {
      id: "squirrel",
      title: "どんぐりリスさん",
      subtitle: "ほっぺ いっぱい どんぐり もってるよ",
      category: "animals",
      difficulty: difficultyFromCount(squirrelDots.length),
      inkColor: "#a6541e",
      accentColor: "#f5b041",
      spineColor: "#a6541e",
      closeLoop: true,
      dots: squirrelDots,
      svgContent: `
      <defs>
        <linearGradient id="sqGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e3924b"/>
          <stop offset="100%" stop-color="#b55f24"/>
        </linearGradient>
      </defs>
      ${bgCircle("#fff3db", 0.76)}
      ${decoStar(118, 152, 11, "#ffd454")}
      <path d="${smoothPath(sqTail, true)}" fill="#d47835" stroke="#6e3610" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sqEarL, true)}" fill="#c96e2c" stroke="#6e3610" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sqEarR, true)}" fill="#c96e2c" stroke="#6e3610" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sqBody, true)}" fill="url(#sqGrad)" stroke="#6e3610" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sqBelly, false)} L 260 444 L 244 316 Z" fill="#fff2d6"/>
      <path d="${smoothPath(sqStripe, false)}" fill="none" stroke="#6e3610" stroke-width="10" stroke-linecap="round"/>
      <path d="${smoothPath(sqHead, true)}" fill="url(#sqGrad)" stroke="#6e3610" stroke-width="5.5" stroke-linejoin="round"/>
      ${cuteEye(212, 220, 9.5)}
      ${blush(232, 246, 13, 8)}
      <circle cx="170" cy="236" r="8" fill="#4a240c"/>
      <path d="${smoothPath(sqAcornBody, true)}" fill="#c97d38" stroke="#6e3e14" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sqAcornCap, true)}" fill="#7d481e" stroke="#47260d" stroke-width="4.5" stroke-linejoin="round"/>
      <ellipse cx="182" cy="356" rx="18" ry="12" fill="#e3924b" stroke="#6e3610" stroke-width="4"/>
    `
    }
  ];

  // src/puzzles/everyday.ts
  var houseRoof = [
    [112, 278],
    [300, 128],
    [488, 278]
  ];
  var houseWalls = [
    [156, 278],
    [156, 466],
    [444, 466],
    [444, 278]
  ];
  var houseChimney = [
    [376, 188],
    [376, 134],
    [424, 134],
    [424, 224]
  ];
  var houseDoor = [
    [264, 466],
    [264, 362],
    [336, 362],
    [336, 466]
  ];
  var houseWinL = [
    [188, 316],
    [244, 316],
    [244, 372],
    [188, 372]
  ];
  var houseWinR = [
    [356, 316],
    [412, 316],
    [412, 372],
    [356, 372]
  ];
  var houseSmoke = quadPts([404, 114], [434, 82], [472, 92], 3);
  var houseDots = combineStrokes([
    { pts: houseRoof, closeLoop: true, labelOffset: 22, partName: "あかいやね" },
    { pts: houseWalls, closeLoop: false, labelOffset: 21, partName: "おうちのかべ" },
    { pts: houseChimney, closeLoop: false, labelOffset: 18, partName: "えんとつ" },
    { pts: houseDoor, closeLoop: false, labelOffset: 17, partName: "げんかんドア" },
    { pts: houseWinL, closeLoop: true, labelOffset: 16, partName: "ひだりのまど" },
    { pts: houseWinR, closeLoop: true, labelOffset: 16, partName: "みぎのまど" },
    { pts: houseSmoke, closeLoop: false, labelOffset: 17, partName: "ふわふわけむり" }
  ]);
  var umbCanopy = [
    [104, 286],
    [136, 188],
    [212, 136],
    [300, 118],
    [388, 136],
    [464, 188],
    [496, 286],
    [432, 266],
    [366, 286],
    [300, 266],
    [234, 286],
    [168, 266]
  ];
  var umbRibL = quadPts([300, 122], [234, 186], [234, 282], 3);
  var umbRibR = quadPts([300, 122], [366, 186], [366, 282], 3);
  var umbHandle = [
    [300, 270],
    [300, 444],
    [272, 488],
    [228, 474]
  ];
  var umbDropsL = [
    [132, 344],
    [118, 396]
  ];
  var umbDropsR = [
    [468, 344],
    [482, 396]
  ];
  var umbPuddle = [
    [344, 482],
    [412, 466],
    [478, 482],
    [412, 498]
  ];
  var umbrellaDots = combineStrokes([
    { pts: umbCanopy, closeLoop: true, labelOffset: 22, partName: "かさのやね" },
    { pts: umbRibL, closeLoop: false, labelOffset: 17, partName: "ひだりのもよう" },
    { pts: umbRibR, closeLoop: false, labelOffset: 17, partName: "みぎのもよう" },
    { pts: umbHandle, closeLoop: false, labelOffset: 20, partName: "もちて" },
    { pts: umbDropsL, closeLoop: false, labelOffset: 18, partName: "ひだりのあめつぶ" },
    { pts: umbDropsR, closeLoop: false, labelOffset: 18, partName: "みぎのあめつぶ" },
    { pts: umbPuddle, closeLoop: true, labelOffset: 18, partName: "みずたまり" }
  ]);
  var teddyHead = circlePts(300, 206, 84, 76, 8, -90);
  var teddyEarL = [
    [234, 152],
    [196, 118],
    [174, 158],
    [208, 192]
  ];
  var teddyEarR = [
    [366, 152],
    [404, 118],
    [426, 158],
    [392, 192]
  ];
  var teddyBody = [
    [234, 286],
    [196, 366],
    [222, 456],
    [300, 474],
    [378, 456],
    [404, 366],
    [366, 286]
  ];
  var teddyArmL = [
    [224, 312],
    [144, 294],
    [136, 354],
    [204, 368]
  ];
  var teddyArmR = [
    [376, 312],
    [456, 294],
    [464, 354],
    [396, 368]
  ];
  var teddyBelly = circlePts(300, 386, 48, 52, 6, -90);
  var teddyRibbon = [
    [264, 284],
    [300, 296],
    [336, 284],
    [336, 314],
    [300, 302],
    [264, 314]
  ];
  var teddyDots = combineStrokes([
    { pts: teddyHead, closeLoop: true, labelOffset: 20, partName: "まるいかお" },
    { pts: teddyEarL, closeLoop: false, labelOffset: 19, partName: "ひだりのおみみ" },
    { pts: teddyEarR, closeLoop: false, labelOffset: 19, partName: "みぎのおみみ" },
    { pts: teddyBody, closeLoop: false, labelOffset: 21, partName: "からだ" },
    { pts: teddyArmL, closeLoop: false, labelOffset: 19, partName: "ひだりのて" },
    { pts: teddyArmR, closeLoop: false, labelOffset: 19, partName: "みぎのて" },
    { pts: teddyBelly, closeLoop: true, labelOffset: 16, partName: "おなか" },
    { pts: teddyRibbon, closeLoop: true, labelOffset: 16, partName: "かわいいリボン" }
  ]);
  var caroCanopy = [
    [124, 152],
    [300, 88],
    [476, 152],
    [432, 178],
    [366, 156],
    [300, 178],
    [234, 156],
    [168, 178]
  ];
  var caroPoleTop = [
    [300, 178],
    [300, 274]
  ];
  var caroPoleBot = [
    [300, 396],
    [300, 478]
  ];
  var caroHorseBody = [
    [194, 286],
    [156, 224],
    [112, 248],
    [136, 294],
    [188, 326],
    [164, 418],
    [212, 424],
    [236, 368],
    [356, 368],
    [396, 434],
    [444, 418],
    [412, 316],
    [356, 278],
    [254, 282]
  ];
  var caroSaddle = [
    [258, 284],
    [342, 284],
    [342, 344],
    [258, 344]
  ];
  var caroTail = [
    [416, 312],
    [478, 326],
    [496, 386],
    [456, 392]
  ];
  var caroBase = [
    [132, 478],
    [468, 478],
    [486, 514],
    [114, 514]
  ];
  var caroMane = [
    [168, 212],
    [212, 232],
    [232, 272]
  ];
  var carouselDots = combineStrokes([
    { pts: caroCanopy, closeLoop: true, labelOffset: 21, partName: "テントのやね" },
    { pts: caroPoleTop, closeLoop: false, labelOffset: 17, partName: "うえのポール" },
    { pts: caroHorseBody, closeLoop: true, labelOffset: 20, partName: "もくばのからだ" },
    { pts: caroMane, closeLoop: false, labelOffset: 17, partName: "たてがみ" },
    { pts: caroSaddle, closeLoop: true, labelOffset: 16, partName: "おしゃれなくら" },
    { pts: caroTail, closeLoop: false, labelOffset: 18, partName: "ふさふさしっぽ" },
    { pts: caroPoleBot, closeLoop: false, labelOffset: 17, partName: "したのポール" },
    { pts: caroBase, closeLoop: true, labelOffset: 19, partName: "ステージ" }
  ]);
  var fBalloonBody = [
    [300, 96],
    [376, 122],
    [416, 198],
    [398, 286],
    [336, 356],
    [300, 384],
    [264, 356],
    [202, 286],
    [184, 198],
    [224, 122]
  ];
  var fBalloonString = [
    [300, 386],
    [324, 424],
    [282, 464],
    [316, 504]
  ];
  var balloonToyDots = combineStrokes([
    { pts: fBalloonBody, closeLoop: true, labelOffset: 22, partName: "まるいふうせん" },
    { pts: fBalloonString, closeLoop: false, labelOffset: 19, partName: "くるくるひも" }
  ]);
  var crownOutline = [
    [118, 412],
    [98, 212],
    [196, 286],
    [300, 148],
    [404, 286],
    [502, 212],
    [482, 412],
    [392, 424],
    [300, 428],
    [208, 424]
  ];
  var crownDots = combineStrokes([
    { pts: crownOutline, closeLoop: true, labelOffset: 22, partName: "おうかんのシルエット" }
  ]);
  var giftBox = [
    [148, 266],
    [452, 266],
    [452, 476],
    [148, 476]
  ];
  var giftLid = [
    [124, 206],
    [476, 206],
    [476, 264],
    [124, 264]
  ];
  var giftRibbonV = [
    [272, 206],
    [328, 206],
    [328, 476],
    [272, 476]
  ];
  var giftRibbonH = [
    [148, 344],
    [452, 344],
    [452, 396],
    [148, 396]
  ];
  var giftBowL = [
    [292, 202],
    [216, 126],
    [164, 152],
    [208, 202]
  ];
  var giftBowR = [
    [308, 202],
    [384, 126],
    [436, 152],
    [392, 202]
  ];
  var giftStarL = [
    [112, 134],
    [136, 156],
    [112, 178]
  ];
  var giftStarR = [
    [488, 134],
    [464, 156],
    [488, 178]
  ];
  var giftDots = combineStrokes([
    { pts: giftBox, closeLoop: true, labelOffset: 22, partName: "プレゼントのはこ" },
    { pts: giftLid, closeLoop: true, labelOffset: 20, partName: "おおきなフタ" },
    { pts: giftRibbonV, closeLoop: true, labelOffset: 16, partName: "たてのリボン" },
    { pts: giftRibbonH, closeLoop: true, labelOffset: 16, partName: "よこのリボン" },
    { pts: giftBowL, closeLoop: true, labelOffset: 19, partName: "ひだりのちょうちょ" },
    { pts: giftBowR, closeLoop: true, labelOffset: 19, partName: "みぎのちょうちょ" },
    { pts: giftStarL, closeLoop: false, labelOffset: 17, partName: "キラキラひだり" },
    { pts: giftStarR, closeLoop: false, labelOffset: 17, partName: "キラキラみぎ" }
  ]);
  var clockBody = circlePts(300, 326, 136, 136, 12, -90);
  var clockInner = circlePts(300, 326, 98, 98, 8, -90);
  var clockBellL = [
    [156, 224],
    [124, 168],
    [184, 124],
    [234, 168]
  ];
  var clockBellR = [
    [366, 168],
    [416, 124],
    [476, 168],
    [444, 224]
  ];
  var clockTop = [
    [272, 184],
    [272, 146],
    [328, 146],
    [328, 184]
  ];
  var clockHands = [
    [300, 256],
    [300, 326],
    [356, 326]
  ];
  var clockLegL = [
    [212, 444],
    [176, 492]
  ];
  var clockLegR = [
    [388, 444],
    [424, 492]
  ];
  var clockDots = combineStrokes([
    { pts: clockBody, closeLoop: true, labelOffset: 22, partName: "まるいとけい" },
    { pts: clockInner, closeLoop: true, labelOffset: 16, partName: "もじばん" },
    { pts: clockBellL, closeLoop: true, labelOffset: 19, partName: "ひだりのベル" },
    { pts: clockBellR, closeLoop: true, labelOffset: 19, partName: "みぎのベル" },
    { pts: clockTop, closeLoop: false, labelOffset: 18, partName: "とめるボタン" },
    { pts: clockHands, closeLoop: false, labelOffset: 16, partName: "とけいのはり" },
    { pts: clockLegL, closeLoop: false, labelOffset: 18, partName: "ひだりのあし" },
    { pts: clockLegR, closeLoop: false, labelOffset: 18, partName: "みぎのあし" }
  ]);
  var pianoTop = [
    [104, 304],
    [104, 178],
    [204, 134],
    [344, 148],
    [444, 212],
    [496, 266],
    [496, 304]
  ];
  var pianoKeys = [
    [104, 304],
    [496, 304],
    [496, 376],
    [104, 376]
  ];
  var pianoLegL = [
    [136, 376],
    [136, 488],
    [176, 488],
    [176, 376]
  ];
  var pianoLegR = [
    [424, 376],
    [424, 488],
    [464, 488],
    [464, 376]
  ];
  var pianoPedal = [
    [256, 376],
    [256, 466],
    [344, 466],
    [344, 376]
  ];
  var pianoBlack1 = [
    [156, 304],
    [156, 348],
    [212, 348],
    [212, 304]
  ];
  var pianoBlack2 = [
    [272, 304],
    [272, 348],
    [328, 348],
    [328, 304]
  ];
  var pianoBlack3 = [
    [388, 304],
    [388, 348],
    [444, 348],
    [444, 304]
  ];
  var pianoNote1 = [
    [224, 114],
    [224, 72],
    [272, 66],
    [272, 108]
  ];
  var pianoNote2 = [
    [384, 148],
    [384, 104],
    [424, 112]
  ];
  var pianoDots = combineStrokes([
    { pts: pianoTop, count: 13, smooth: true, closeLoop: true, labelOffset: 22, partName: "ピアノのボディ" },
    { pts: pianoKeys, closeLoop: true, labelOffset: 20, partName: "しろいけんばん" },
    { pts: pianoBlack1, closeLoop: false, labelOffset: 16, partName: "ひだりのくろけん" },
    { pts: pianoBlack2, closeLoop: false, labelOffset: 16, partName: "まんなかのくろけん" },
    { pts: pianoBlack3, closeLoop: false, labelOffset: 16, partName: "みぎのくろけん" },
    { pts: pianoLegL, closeLoop: false, labelOffset: 18, partName: "ひだりのあし" },
    { pts: pianoLegR, closeLoop: false, labelOffset: 18, partName: "みぎのあし" },
    { pts: pianoPedal, closeLoop: false, labelOffset: 17, partName: "ペダル" },
    { pts: pianoNote1, closeLoop: false, labelOffset: 17, partName: "たのしいおんぷ" },
    { pts: pianoNote2, closeLoop: false, labelOffset: 17, partName: "もうひとつおんぷ" }
  ]);
  var tentRoof = [
    [92, 286],
    [184, 212],
    [300, 126],
    [416, 212],
    [508, 286],
    [444, 304],
    [372, 286],
    [300, 304],
    [228, 286],
    [156, 304]
  ];
  var tentWalls = [
    [124, 296],
    [124, 476],
    [476, 476],
    [476, 296]
  ];
  var tentDoor = [
    [234, 476],
    [254, 386],
    [300, 336],
    [346, 386],
    [366, 476]
  ];
  var tentStripeL = [
    [300, 132],
    [228, 286],
    [228, 476]
  ];
  var tentStripeR = [
    [300, 132],
    [372, 286],
    [372, 476]
  ];
  var tentFlag = [
    [300, 126],
    [300, 74],
    [364, 92],
    [300, 112]
  ];
  var tentPennantL = [
    [92, 168],
    [164, 152],
    [234, 134]
  ];
  var tentPennantR = [
    [366, 134],
    [436, 152],
    [508, 168]
  ];
  var tentCurtainL = [
    [164, 344],
    [196, 344],
    [196, 396],
    [164, 396]
  ];
  var tentCurtainR = [
    [404, 344],
    [436, 344],
    [436, 396],
    [404, 396]
  ];
  var circusTentDots = combineStrokes([
    { pts: tentRoof, count: 14, closeLoop: true, labelOffset: 22, partName: "しましまのやね" },
    { pts: tentWalls, count: 6, closeLoop: false, labelOffset: 21, partName: "テントのかべ" },
    { pts: tentDoor, closeLoop: false, labelOffset: 17, partName: "いりぐちカーテン" },
    { pts: tentStripeL, closeLoop: false, labelOffset: 16, partName: "ひだりのライン" },
    { pts: tentStripeR, closeLoop: false, labelOffset: 16, partName: "みぎのライン" },
    { pts: tentFlag, closeLoop: false, labelOffset: 18, partName: "てっぺんのはた" },
    { pts: tentPennantL, closeLoop: false, labelOffset: 18, partName: "ひだりのフラッグ" },
    { pts: tentPennantR, closeLoop: false, labelOffset: 18, partName: "みぎのフラッグ" },
    { pts: tentCurtainL, closeLoop: true, labelOffset: 16, partName: "ひだりのかざり" },
    { pts: tentCurtainR, closeLoop: true, labelOffset: 16, partName: "みぎのかざり" }
  ]);
  var EVERYDAY_PUZZLES = [
    {
      id: "house",
      title: "あかいやねのおうち",
      subtitle: "あたたかい あかりの ともる おうち",
      category: "everyday",
      difficulty: difficultyFromCount(houseDots.length),
      inkColor: "#b83c3c",
      accentColor: "#f5c242",
      spineColor: "#b84242",
      closeLoop: true,
      dots: houseDots,
      svgContent: `
      ${bgCircle("#e6f4ff", 0.72)}
      <ellipse cx="300" cy="472" rx="220" ry="26" fill="#9cd47d" opacity="0.58"/>
      <path d="${smoothPath(houseSmoke, false)}" fill="none" stroke="#ffffff" stroke-width="18" stroke-linecap="round"/>
      <path d="${smoothPath(houseSmoke, false)}" fill="none" stroke="#b0c2d6" stroke-width="4" stroke-linecap="round" stroke-dasharray="8 8"/>
      <path d="${polyPath(houseChimney, true)}" fill="#c97254" stroke="#6e3222" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(houseWalls, true)}" fill="#fff5e0" stroke="#7d5836" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(houseRoof, true)}" fill="#e34d4d" stroke="#7d1f26" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(houseDoor, true)}" fill="#a86d3e" stroke="#5c361a" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="322" cy="418" r="5.5" fill="#ffd44d"/>
      <path d="${polyPath(houseWinL, true)}" fill="#ffe894" stroke="#7d5836" stroke-width="4.5" stroke-linejoin="round"/>
      <line x1="216" y1="316" x2="216" y2="372" stroke="#7d5836" stroke-width="3.5"/>
      <line x1="188" y1="344" x2="244" y2="344" stroke="#7d5836" stroke-width="3.5"/>
      <path d="${polyPath(houseWinR, true)}" fill="#ffe894" stroke="#7d5836" stroke-width="4.5" stroke-linejoin="round"/>
      <line x1="384" y1="316" x2="384" y2="372" stroke="#7d5836" stroke-width="3.5"/>
      <line x1="356" y1="344" x2="412" y2="344" stroke="#7d5836" stroke-width="3.5"/>
    `
    },
    {
      id: "umbrella",
      title: "あめあがりのかさ",
      subtitle: "しずくが キラキラ おどる カラフルかさ",
      category: "everyday",
      difficulty: difficultyFromCount(umbrellaDots.length),
      inkColor: "#3a6eb8",
      accentColor: "#ff8fb1",
      spineColor: "#3a6eb8",
      closeLoop: true,
      dots: umbrellaDots,
      svgContent: `
      ${bgCircle("#e6f5ff", 0.74)}
      <path d="${smoothPath(umbPuddle, true)}" fill="#8ad8ff" stroke="#3a86b8" stroke-width="4.5" opacity="0.78"/>
      <path d="${smoothPath(umbHandle, false)}" fill="none" stroke="#8c542b" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(umbCanopy, true)}" fill="#ff8fb1" stroke="#852b4f" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 300 122 Q 234 186 234 282 Q 300 264 366 282 Q 366 186 300 122 Z" fill="#ffe078"/>
      <path d="${smoothPath(umbRibL, false)}" fill="none" stroke="#852b4f" stroke-width="4.5" stroke-linecap="round"/>
      <path d="${smoothPath(umbRibR, false)}" fill="none" stroke="#852b4f" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="300" cy="112" r="8" fill="#8c542b"/>
      <path d="M 132 344 Q 124 368 132 376 Q 140 368 132 344 Z" fill="#62c4f5"/>
      <path d="M 118 396 Q 110 420 118 428 Q 126 420 118 396 Z" fill="#62c4f5"/>
      <path d="M 468 344 Q 460 368 468 376 Q 476 368 468 344 Z" fill="#62c4f5"/>
      <path d="M 482 396 Q 474 420 482 428 Q 490 420 482 396 Z" fill="#62c4f5"/>
    `
    },
    {
      id: "teddy",
      title: "お気に入りのくまちゃん",
      subtitle: "あかいリボンが にあう ぬいぐるみ",
      category: "everyday",
      difficulty: difficultyFromCount(teddyDots.length),
      inkColor: "#8c542b",
      accentColor: "#e3566f",
      spineColor: "#8c542b",
      closeLoop: true,
      dots: teddyDots,
      svgContent: `
      ${bgCircle("#fff0e0", 0.74)}
      ${decoStar(132, 168, 11, "#ffd454")}
      ${decoStar(468, 168, 11, "#ffd454")}
      <path d="${smoothPath(teddyEarL, true)}" fill="#c48652" stroke="#663c1b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(teddyEarR, true)}" fill="#c48652" stroke="#663c1b" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="206" cy="154" r="14" fill="#f2c49b"/>
      <circle cx="394" cy="154" r="14" fill="#f2c49b"/>
      <path d="${smoothPath(teddyArmL, true)}" fill="#c48652" stroke="#663c1b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(teddyArmR, true)}" fill="#c48652" stroke="#663c1b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(teddyBody, true)}" fill="#c48652" stroke="#663c1b" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(teddyBelly, true)}" fill="#f7dec2" stroke="#9e6d42" stroke-width="4"/>
      <path d="${smoothPath(teddyHead, true)}" fill="#cf925d" stroke="#663c1b" stroke-width="5.5"/>
      <ellipse cx="300" cy="232" rx="32" ry="24" fill="#f7dec2"/>
      ${cuteEye(266, 198, 9)}
      ${cuteEye(334, 198, 9)}
      ${blush(244, 220, 12, 6.5)}
      ${blush(356, 220, 12, 6.5)}
      <ellipse cx="300" cy="222" rx="10" ry="7" fill="#522c14"/>
      <path d="M 288 238 Q 300 248 312 238" fill="none" stroke="#522c14" stroke-width="4" stroke-linecap="round"/>
      <path d="${polyPath(teddyRibbon, true)}" fill="#eb4d68" stroke="#851c31" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="300" cy="298" r="9" fill="#ff7890" stroke="#851c31" stroke-width="3.5"/>
    `
    },
    {
      id: "carousel",
      title: "メリーゴーランドの木馬",
      subtitle: "おんがくに あわせて くるくる まわるよ",
      category: "everyday",
      difficulty: difficultyFromCount(carouselDots.length),
      inkColor: "#8c449e",
      accentColor: "#f5c242",
      spineColor: "#8c449e",
      closeLoop: true,
      dots: carouselDots,
      svgContent: `
      ${bgCircle("#f6eaff", 0.74)}
      ${decoStar(116, 184, 10, "#ffd454")}
      ${decoStar(484, 184, 10, "#ffd454")}
      <path d="${polyPath(caroPoleTop, false)}" stroke="#f2b838" stroke-width="14" stroke-linecap="round"/>
      <path d="${polyPath(caroPoleBot, false)}" stroke="#f2b838" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(caroTail, true)}" fill="#ffd466" stroke="#9e6d14" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(caroMane, false)}" fill="none" stroke="#ffd466" stroke-width="16" stroke-linecap="round"/>
      <path d="${smoothPath(caroHorseBody, true)}" fill="#fffaf2" stroke="#66447a" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(caroSaddle, true)}" fill="#f06e9c" stroke="#8a284e" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="300" cy="314" r="10" fill="#ffd44d"/>
      ${cuteEye(154, 256, 7)}
      ${blush(168, 272, 9, 5)}
      <path d="${polyPath(caroCanopy, true)}" fill="#ff8fb1" stroke="#8a284e" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="300,88 234,156 300,178 366,156" fill="#ffe078" stroke="#8a284e" stroke-width="4" stroke-linejoin="round"/>
      <path d="${polyPath(caroBase, true)}" fill="#8c66c4" stroke="#472c70" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="196" cy="496" r="7" fill="#ffd44d"/>
      <circle cx="300" cy="496" r="7" fill="#ffd44d"/>
      <circle cx="404" cy="496" r="7" fill="#ffd44d"/>
    `
    },
    {
      id: "balloon_toy",
      title: "ぷかぷかふうせん",
      subtitle: "そらへ とんでいきそうな ふうせん",
      category: "everyday",
      difficulty: difficultyFromCount(balloonToyDots.length),
      inkColor: "#d4426b",
      accentColor: "#ff94b2",
      spineColor: "#d4426b",
      closeLoop: true,
      dots: balloonToyDots,
      svgContent: `
      <defs>
        <radialGradient id="fBalloonGrad" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#ffb0c8"/>
          <stop offset="65%" stop-color="#ff6690"/>
          <stop offset="100%" stop-color="#d43562"/>
        </radialGradient>
      </defs>
      ${bgCircle("#e6f5ff", 0.78)}
      ${decoStar(132, 152, 11, "#ffd454")}
      ${decoStar(468, 174, 10, "#ffd454")}
      <path d="${smoothPath(fBalloonString, false)}" fill="none" stroke="#8c6b54" stroke-width="5" stroke-linecap="round"/>
      <polygon points="286,386 314,386 300,372" fill="#d43562"/>
      <path d="${smoothPath(fBalloonBody, true)}" fill="url(#fBalloonGrad)" stroke="#851c3b" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="250" cy="176" rx="22" ry="38" transform="rotate(-24 250 176)" fill="#ffffff" opacity="0.45"/>
      ${cuteEye(268, 242, 9)}
      ${cuteEye(332, 242, 9)}
      ${blush(248, 268, 11, 6)}
      ${blush(352, 268, 11, 6)}
      <path d="M 286 270 Q 300 284 314 270" fill="none" stroke="#6e1430" stroke-width="4" stroke-linecap="round"/>
    `
    },
    {
      id: "crown",
      title: "きらきらおうかん",
      subtitle: "おうさま・おひめさまの たからもの",
      category: "everyday",
      difficulty: difficultyFromCount(crownDots.length),
      inkColor: "#c48612",
      accentColor: "#ffe052",
      spineColor: "#c48612",
      closeLoop: true,
      dots: crownDots,
      svgContent: `
      <defs>
        <linearGradient id="crownGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff078"/>
          <stop offset="100%" stop-color="#f2a824"/>
        </linearGradient>
      </defs>
      ${bgCircle("#f6eaff", 0.76)}
      ${decoStar(132, 146, 13, "#ffd454")}
      ${decoStar(468, 146, 13, "#ffd454")}
      <path d="${polyPath(crownOutline, true)}" fill="url(#crownGrad)" stroke="#8a540b" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="98" cy="212" r="14" fill="#ffe866" stroke="#8a540b" stroke-width="4"/>
      <circle cx="300" cy="148" r="16" fill="#ffe866" stroke="#8a540b" stroke-width="4"/>
      <circle cx="502" cy="212" r="14" fill="#ffe866" stroke="#8a540b" stroke-width="4"/>
      <circle cx="300" cy="346" r="22" fill="#ff5478" stroke="#851c36" stroke-width="4"/>
      <circle cx="204" cy="356" r="15" fill="#5cb8ff" stroke="#1e5485" stroke-width="3.5"/>
      <circle cx="396" cy="356" r="15" fill="#5cb8ff" stroke="#1e5485" stroke-width="3.5"/>
    `
    },
    {
      id: "gift",
      title: "おたんじょうびプレゼント",
      subtitle: "なにが はいってるかな ワクワク",
      category: "everyday",
      difficulty: difficultyFromCount(giftDots.length),
      inkColor: "#c93862",
      accentColor: "#ffd452",
      spineColor: "#c93862",
      closeLoop: true,
      dots: giftDots,
      svgContent: `
      ${bgCircle("#fff2e6", 0.76)}
      ${decoStar(112, 156, 14, "#ffd454")}
      ${decoStar(488, 156, 14, "#ffd454")}
      <path d="${smoothPath(giftBowL, true)}" fill="#ff5c7a" stroke="#8a1c36" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(giftBowR, true)}" fill="#ff5c7a" stroke="#8a1c36" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(giftBox, true)}" fill="#ffe894" stroke="#9e6416" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(giftRibbonH, true)}" fill="#ff5c7a" stroke="#8a1c36" stroke-width="4"/>
      <path d="${polyPath(giftLid, true)}" fill="#fff2b8" stroke="#9e6416" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(giftRibbonV, true)}" fill="#ff5c7a" stroke="#8a1c36" stroke-width="4.5"/>
      <circle cx="300" cy="204" r="16" fill="#ff859d" stroke="#8a1c36" stroke-width="4"/>
    `
    },
    {
      id: "clock",
      title: "めざましどけい",
      subtitle: "チクタク あさだよ おきてー",
      category: "everyday",
      difficulty: difficultyFromCount(clockDots.length),
      inkColor: "#2c789e",
      accentColor: "#ff7a66",
      spineColor: "#2c789e",
      closeLoop: true,
      dots: clockDots,
      svgContent: `
      ${bgCircle("#e6f7ff", 0.76)}
      <path d="${polyPath(clockLegL, false)}" stroke="#5c6678" stroke-width="14" stroke-linecap="round"/>
      <path d="${polyPath(clockLegR, false)}" stroke="#5c6678" stroke-width="14" stroke-linecap="round"/>
      <path d="${polyPath(clockTop, false)}" fill="#ffd452" stroke="#8a540b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(clockBellL, true)}" fill="#ffd452" stroke="#8a540b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(clockBellR, true)}" fill="#ffd452" stroke="#8a540b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(clockBody, true)}" fill="#ff7066" stroke="#852222" stroke-width="5.5"/>
      <path d="${smoothPath(clockInner, true)}" fill="#fffdf8" stroke="#852222" stroke-width="4.5"/>
      <circle cx="300" cy="242" r="5" fill="#475569"/>
      <circle cx="384" cy="326" r="5" fill="#475569"/>
      <circle cx="300" cy="410" r="5" fill="#475569"/>
      <circle cx="216" cy="326" r="5" fill="#475569"/>
      <path d="${polyPath(clockHands, false)}" fill="none" stroke="#262c3b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="300" cy="326" r="9" fill="#eb4d5c"/>
    `
    },
    {
      id: "piano",
      title: "おんがくのピアノ",
      subtitle: "ドレミファソラシド たのしく ひこう",
      category: "everyday",
      difficulty: difficultyFromCount(pianoDots.length),
      inkColor: "#3a3554",
      accentColor: "#f5b841",
      spineColor: "#3a3554",
      closeLoop: true,
      dots: pianoDots,
      svgContent: `
      ${bgCircle("#f2ebff", 0.76)}
      <path d="${polyPath(pianoNote1, false)}" fill="none" stroke="#eb5b85" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="216" cy="116" r="10" fill="#eb5b85"/>
      <circle cx="264" cy="110" r="10" fill="#eb5b85"/>
      <path d="${polyPath(pianoNote2, false)}" fill="none" stroke="#5cb8ff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="376" cy="150" r="10" fill="#5cb8ff"/>
      <path d="${polyPath(pianoPedal, true)}" fill="#4c4666" stroke="#242038" stroke-width="4.5" stroke-linejoin="round"/>
      <circle cx="282" cy="454" r="7" fill="#ffd452"/>
      <circle cx="318" cy="454" r="7" fill="#ffd452"/>
      <path d="${polyPath(pianoLegL, true)}" fill="#3a3554" stroke="#1e1b2e" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(pianoLegR, true)}" fill="#3a3554" stroke="#1e1b2e" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(pianoTop, true)}" fill="#464066" stroke="#1e1b2e" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(pianoKeys, true)}" fill="#ffffff" stroke="#1e1b2e" stroke-width="5" stroke-linejoin="round"/>
      <line x1="184" y1="304" x2="184" y2="376" stroke="#9ca3af" stroke-width="3"/>
      <line x1="242" y1="304" x2="242" y2="376" stroke="#9ca3af" stroke-width="3"/>
      <line x1="300" y1="304" x2="300" y2="376" stroke="#9ca3af" stroke-width="3"/>
      <line x1="358" y1="304" x2="358" y2="376" stroke="#9ca3af" stroke-width="3"/>
      <line x1="416" y1="304" x2="416" y2="376" stroke="#9ca3af" stroke-width="3"/>
      <path d="${polyPath(pianoBlack1, true)}" fill="#262338"/>
      <path d="${polyPath(pianoBlack2, true)}" fill="#262338"/>
      <path d="${polyPath(pianoBlack3, true)}" fill="#262338"/>
    `
    },
    {
      id: "circus_tent",
      title: "サーカステント",
      subtitle: "ワクワク ショーが はじまるよ",
      category: "everyday",
      difficulty: difficultyFromCount(circusTentDots.length),
      inkColor: "#c93242",
      accentColor: "#ffd452",
      spineColor: "#c93242",
      closeLoop: true,
      dots: circusTentDots,
      svgContent: `
      ${bgCircle("#fff3db", 0.76)}
      <path d="${polyPath(tentPennantL, false)}" fill="none" stroke="#5c6e85" stroke-width="4" stroke-linecap="round"/>
      <path d="${polyPath(tentPennantR, false)}" fill="none" stroke="#5c6e85" stroke-width="4" stroke-linecap="round"/>
      <polygon points="118,162 144,156 134,184" fill="#ff6b85"/>
      <polygon points="178,148 204,142 194,170" fill="#5cb8ff"/>
      <polygon points="396,142 422,148 406,170" fill="#5cb8ff"/>
      <polygon points="456,156 482,162 466,184" fill="#ffd452"/>
      <path d="${polyPath(tentFlag, true)}" fill="#ffd452" stroke="#9e620b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(tentWalls, true)}" fill="#fffaf0" stroke="#7a222c" stroke-width="5.5" stroke-linejoin="round"/>
      <rect x="228" y="296" width="144" height="180" fill="#ff6b6b"/>
      <path d="${polyPath(tentCurtainL, true)}" fill="#ffd452" stroke="#9e620b" stroke-width="4"/>
      <path d="${polyPath(tentCurtainR, true)}" fill="#ffd452" stroke="#9e620b" stroke-width="4"/>
      <path d="${smoothPath(tentDoor, true)}" fill="#3d2c54" stroke="#241936" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(tentRoof, true)}" fill="#eb4444" stroke="#7a1b22" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon points="300,126 228,286 300,304 372,286" fill="#fff6d6" stroke="#7a1b22" stroke-width="4" stroke-linejoin="round"/>
      <path d="${polyPath(tentStripeL, false)}" fill="none" stroke="#7a1b22" stroke-width="4"/>
      <path d="${polyPath(tentStripeR, false)}" fill="none" stroke="#7a1b22" stroke-width="4"/>
    `
    }
  ];

  // src/puzzles/everydayExtra.ts
  var cupBody = [
    [164, 214],
    [404, 214],
    [392, 386],
    [356, 452],
    [212, 452],
    [176, 386]
  ];
  var cupHandle = [
    [402, 248],
    [468, 256],
    [478, 326],
    [448, 378],
    [394, 374]
  ];
  var cupSteam1 = quadPts([238, 184], [218, 144], [248, 108], 3);
  var cupSteam2 = quadPts([328, 184], [308, 144], [338, 108], 3);
  var cupSaucer = [
    [124, 464],
    [300, 488],
    [456, 464]
  ];
  var cupDots = combineStrokes([
    { pts: cupBody, closeLoop: true, labelOffset: 22, partName: "マグカップ" },
    { pts: cupHandle, closeLoop: false, labelOffset: 20, partName: "もちて" },
    { pts: cupSteam1, closeLoop: false, labelOffset: 17, partName: "ほかほかゆげ" },
    { pts: cupSteam2, closeLoop: false, labelOffset: 17, partName: "あたたかいゆげ" },
    { pts: cupSaucer, closeLoop: false, labelOffset: 19, partName: "おさら" }
  ]);
  var pinBlade1 = [
    [300, 244],
    [234, 152],
    [300, 104],
    [352, 168]
  ];
  var pinBlade2 = [
    [300, 244],
    [392, 178],
    [444, 244],
    [378, 296]
  ];
  var pinBlade3 = [
    [300, 244],
    [366, 336],
    [300, 384],
    [248, 320]
  ];
  var pinBlade4 = [
    [300, 244],
    [208, 310],
    [156, 244],
    [222, 192]
  ];
  var pinCenter = circlePts(300, 244, 24, 24, 6, -90);
  var pinStick = [
    [300, 386],
    [300, 504]
  ];
  var pinWind1 = quadPts([96, 176], [134, 154], [166, 176], 3);
  var pinWind2 = quadPts([434, 336], [472, 314], [504, 336], 3);
  var pinBow = [
    [264, 424],
    [300, 444],
    [336, 424],
    [336, 464],
    [300, 444],
    [264, 464]
  ];
  var windmillDots = combineStrokes([
    { pts: pinBlade1, closeLoop: true, labelOffset: 21, partName: "うえのはね" },
    { pts: pinBlade2, closeLoop: true, labelOffset: 21, partName: "みぎのはね" },
    { pts: pinBlade3, closeLoop: true, labelOffset: 21, partName: "したのはね" },
    { pts: pinBlade4, closeLoop: true, labelOffset: 21, partName: "ひだりのはね" },
    { pts: pinCenter, closeLoop: true, labelOffset: 16, partName: "まんなかボタン" },
    { pts: pinStick, closeLoop: false, labelOffset: 18, partName: "もちてのぼう" },
    { pts: pinBow, closeLoop: false, labelOffset: 17, partName: "リボン" },
    { pts: pinWind1, closeLoop: false, labelOffset: 17, partName: "そよかぜ" },
    { pts: pinWind2, closeLoop: false, labelOffset: 17, partName: "くるくるかぜ" }
  ]);
  var bagBody = [
    [174, 166],
    [426, 166],
    [444, 444],
    [404, 484],
    [196, 484],
    [156, 444]
  ];
  var bagFlap = [
    [176, 176],
    [424, 176],
    [416, 378],
    [300, 412],
    [184, 378]
  ];
  var bagHandle = [
    [244, 166],
    [264, 114],
    [336, 114],
    [356, 166]
  ];
  var bagStrapL = [
    [170, 214],
    [114, 264],
    [114, 404],
    [160, 434]
  ];
  var bagStrapR = [
    [430, 214],
    [486, 264],
    [486, 404],
    [440, 434]
  ];
  var bagClasp = [
    [276, 396],
    [324, 396],
    [324, 444],
    [276, 444]
  ];
  var bagStitch = [
    [212, 232],
    [300, 276],
    [388, 232]
  ];
  var bagCharm = [
    [462, 336],
    [496, 366],
    [462, 396],
    [428, 366]
  ];
  var backpackDots = combineStrokes([
    { pts: bagBody, closeLoop: true, labelOffset: 22, partName: "ランドセルのほんたい" },
    { pts: bagFlap, closeLoop: true, labelOffset: 18, partName: "おおきなふた" },
    { pts: bagHandle, closeLoop: false, labelOffset: 19, partName: "もちて" },
    { pts: bagStrapL, closeLoop: false, labelOffset: 19, partName: "ひだりのベルト" },
    { pts: bagStrapR, closeLoop: false, labelOffset: 19, partName: "みぎのベルト" },
    { pts: bagClasp, closeLoop: true, labelOffset: 16, partName: "かなぐ" },
    { pts: bagStitch, closeLoop: false, labelOffset: 17, partName: "おしゃれステッチ" },
    { pts: bagCharm, closeLoop: true, labelOffset: 16, partName: "きらきらチャーム" }
  ]);
  var robHead = [
    [216, 156],
    [384, 156],
    [384, 264],
    [216, 264]
  ];
  var robAntenna = [
    [300, 154],
    [300, 102]
  ];
  var robVisor = [
    [236, 184],
    [364, 184],
    [364, 224],
    [236, 224]
  ];
  var robBody = [
    [194, 280],
    [406, 280],
    [406, 412],
    [194, 412]
  ];
  var robPanel = [
    [234, 308],
    [366, 308],
    [366, 382],
    [234, 382]
  ];
  var robArmL = [
    [192, 298],
    [124, 336],
    [124, 396],
    [164, 396],
    [164, 352],
    [192, 336]
  ];
  var robArmR = [
    [408, 298],
    [476, 336],
    [476, 396],
    [436, 396],
    [436, 352],
    [408, 336]
  ];
  var robLegL = [
    [226, 414],
    [280, 414],
    [280, 492],
    [208, 492],
    [208, 464],
    [226, 464]
  ];
  var robLegR = [
    [320, 414],
    [374, 414],
    [374, 464],
    [392, 464],
    [392, 492],
    [320, 492]
  ];
  var robEarL = [
    [214, 188],
    [184, 188],
    [184, 232],
    [214, 232]
  ];
  var robEarR = [
    [386, 188],
    [416, 188],
    [416, 232],
    [386, 232]
  ];
  var robotDots = combineStrokes([
    { pts: robHead, closeLoop: true, labelOffset: 21, partName: "ロボットのあたま" },
    { pts: robAntenna, closeLoop: false, labelOffset: 17, partName: "アンテナ" },
    { pts: robVisor, closeLoop: true, labelOffset: 16, partName: "ぴかぴかおめめ" },
    { pts: robBody, closeLoop: true, labelOffset: 21, partName: "からだ" },
    { pts: robPanel, closeLoop: true, labelOffset: 16, partName: "むねのメーター" },
    { pts: robArmL, closeLoop: true, labelOffset: 18, partName: "ひだりのうで" },
    { pts: robArmR, closeLoop: true, labelOffset: 18, partName: "みぎのうで" },
    { pts: robLegL, closeLoop: true, labelOffset: 18, partName: "ひだりのあし" },
    { pts: robLegR, closeLoop: true, labelOffset: 18, partName: "みぎのあし" },
    { pts: robEarL, closeLoop: false, labelOffset: 16, partName: "ひだりのみみ" },
    { pts: robEarR, closeLoop: false, labelOffset: 16, partName: "みぎのみみ" }
  ]);
  var shopRoof = [
    [112, 234],
    [300, 124],
    [488, 234]
  ];
  var shopWalls = [
    [136, 236],
    [464, 236],
    [464, 484],
    [136, 484]
  ];
  var shopAwning = [
    [116, 236],
    [484, 236],
    [496, 294],
    [444, 308],
    [392, 294],
    [340, 308],
    [288, 294],
    [236, 308],
    [184, 294],
    [132, 308],
    [104, 294]
  ];
  var shopDoor = [
    [174, 482],
    [174, 366],
    [216, 336],
    [258, 366],
    [258, 482]
  ];
  var shopWindow = [
    [298, 344],
    [434, 344],
    [434, 444],
    [298, 444]
  ];
  var shopCake = [
    [332, 434],
    [332, 392],
    [400, 392],
    [400, 434]
  ];
  var shopChimney = [
    [392, 178],
    [392, 126],
    [436, 126],
    [436, 204]
  ];
  var shopSign = [
    [234, 186],
    [366, 186],
    [366, 224],
    [234, 224]
  ];
  var shopSmoke = quadPts([416, 112], [438, 88], [468, 96], 3);
  var shopPath = [
    [184, 486],
    [248, 486],
    [264, 514],
    [168, 514]
  ];
  var dollhouseDots = combineStrokes([
    { pts: shopRoof, closeLoop: true, labelOffset: 22, partName: "さんかくやね" },
    { pts: shopWalls, closeLoop: true, labelOffset: 20, partName: "おみせのかべ" },
    { pts: shopAwning, closeLoop: true, labelOffset: 18, partName: "しましまひさし" },
    { pts: shopDoor, closeLoop: false, labelOffset: 18, partName: "いりぐちドア" },
    { pts: shopWindow, closeLoop: true, labelOffset: 17, partName: "ショーウィンドウ" },
    { pts: shopCake, closeLoop: true, labelOffset: 16, partName: "おいしそうなケーキ" },
    { pts: shopChimney, closeLoop: false, labelOffset: 17, partName: "えんとつ" },
    { pts: shopSign, closeLoop: true, labelOffset: 16, partName: "おみせのかんばん" },
    { pts: shopSmoke, closeLoop: false, labelOffset: 16, partName: "あまいけむり" },
    { pts: shopPath, closeLoop: true, labelOffset: 17, partName: "おみせのまえ" }
  ]);
  var EVERYDAY_PUZZLES_EXTRA = [
    {
      id: "cup",
      title: "あたたかマグカップ",
      subtitle: "ほっと ひといき おきにいりの カップ",
      category: "everyday",
      difficulty: difficultyFromCount(cupDots.length),
      inkColor: "#c9566e",
      accentColor: "#ff96b0",
      spineColor: "#c9566e",
      closeLoop: true,
      dots: cupDots,
      svgContent: `
      ${bgCircle("#fff2f5", 0.78)}
      <path d="${smoothPath(cupSteam1, false)}" fill="none" stroke="#c4d4e6" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(cupSteam2, false)}" fill="none" stroke="#c4d4e6" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(cupSaucer, false)}" fill="none" stroke="#8598ad" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(cupHandle, false)}" fill="none" stroke="#ff8aa6" stroke-width="22" stroke-linecap="round"/>
      <path d="${smoothPath(cupHandle, false)}" fill="none" stroke="#8a2c44" stroke-width="5" stroke-linecap="round"/>
      <path d="${smoothPath(cupBody, true)}" fill="#ffb0c4" stroke="#8a2c44" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="284" cy="214" rx="120" ry="18" fill="#8c5432" stroke="#8a2c44" stroke-width="4.5"/>
      <path d="M 284 316 C 284 294 252 294 252 318 C 252 342 284 364 284 364 C 284 364 316 342 316 318 C 316 294 284 294 284 316 Z" fill="#fffaf0" stroke="#c94466" stroke-width="4"/>
    `
    },
    {
      id: "windmill",
      title: "くるくるかざぐるま",
      subtitle: "かぜを うけて まわる カラフル かざぐるま",
      category: "everyday",
      difficulty: difficultyFromCount(windmillDots.length),
      inkColor: "#3678b8",
      accentColor: "#ff7085",
      spineColor: "#3678b8",
      closeLoop: true,
      dots: windmillDots,
      svgContent: `
      ${bgCircle("#e6f5ff", 0.78)}
      <path d="${smoothPath(pinWind1, false)}" fill="none" stroke="#7ec8f5" stroke-width="6" stroke-linecap="round"/>
      <path d="${smoothPath(pinWind2, false)}" fill="none" stroke="#7ec8f5" stroke-width="6" stroke-linecap="round"/>
      <path d="${polyPath(pinStick, false)}" stroke="#b8844c" stroke-width="14" stroke-linecap="round"/>
      <path d="${polyPath(pinBow, true)}" fill="#ff7085" stroke="#8a2236" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="300" cy="444" r="10" fill="#ffd452" stroke="#8a560b" stroke-width="3.5"/>
      <path d="${smoothPath(pinBlade1, true)}" fill="#ff7085" stroke="#8a2236" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(pinBlade2, true)}" fill="#ffd452" stroke="#8a560b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(pinBlade3, true)}" fill="#64c97a" stroke="#1f6e34" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(pinBlade4, true)}" fill="#5cb8ff" stroke="#1e548a" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(pinCenter, true)}" fill="#ffffff" stroke="#454e66" stroke-width="4.5"/>
      <circle cx="300" cy="244" r="10" fill="#ffd452"/>
    `
    },
    {
      id: "backpack",
      title: "わくわくランドセル",
      subtitle: "あたらしい まいにち げんきに でかけよう",
      category: "everyday",
      difficulty: difficultyFromCount(backpackDots.length),
      inkColor: "#c93244",
      accentColor: "#ffd452",
      spineColor: "#c93244",
      closeLoop: true,
      dots: backpackDots,
      svgContent: `
      ${bgCircle("#fff0f2", 0.76)}
      ${decoStar(118, 152, 11, "#ffd454")}
      ${decoStar(482, 152, 11, "#ffd454")}
      <path d="${smoothPath(bagHandle, false)}" fill="none" stroke="#c93244" stroke-width="16" stroke-linecap="round"/>
      <path d="${smoothPath(bagStrapL, false)}" fill="none" stroke="#c93244" stroke-width="20" stroke-linecap="round"/>
      <path d="${smoothPath(bagStrapR, false)}" fill="none" stroke="#c93244" stroke-width="20" stroke-linecap="round"/>
      <path d="${smoothPath(bagBody, true)}" fill="#d9384a" stroke="#751822" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(bagFlap, true)}" fill="#f04a5c" stroke="#751822" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(bagStitch, false)}" fill="none" stroke="#ffbfd0" stroke-width="4.5" stroke-dasharray="10 8" stroke-linecap="round"/>
      <path d="${polyPath(bagClasp, true)}" fill="#ffd452" stroke="#8a560b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(bagCharm, true)}" fill="#ffe066" stroke="#8a560b" stroke-width="4" stroke-linejoin="round"/>
    `
    },
    {
      id: "robot",
      title: "なかよしロボット",
      subtitle: "ピコピコ ひかる おもちゃの ロボット",
      category: "everyday",
      difficulty: difficultyFromCount(robotDots.length),
      inkColor: "#3a6eb8",
      accentColor: "#ffd452",
      spineColor: "#3a6eb8",
      closeLoop: true,
      dots: robotDots,
      svgContent: `
      ${bgCircle("#e6f2ff", 0.78)}
      <path d="${polyPath(robAntenna, false)}" stroke="#475569" stroke-width="8" stroke-linecap="round"/>
      <circle cx="300" cy="96" r="14" fill="#ff5c6c" stroke="#851c27" stroke-width="4"/>
      <path d="${polyPath(robEarL, true)}" fill="#ffd452" stroke="#8a560b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(robEarR, true)}" fill="#ffd452" stroke="#8a560b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(robArmL, true)}" fill="#8fa8c4" stroke="#364a66" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(robArmR, true)}" fill="#8fa8c4" stroke="#364a66" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(robLegL, true)}" fill="#6c8cb5" stroke="#2c3e59" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(robLegR, true)}" fill="#6c8cb5" stroke="#2c3e59" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(robBody, true)}" fill="#5cb0f2" stroke="#1e4a7a" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(robPanel, true)}" fill="#fffaf0" stroke="#1e4a7a" stroke-width="4.5" stroke-linejoin="round"/>
      <circle cx="268" cy="346" r="14" fill="#ff6b7a"/>
      <circle cx="308" cy="346" r="14" fill="#ffd452"/>
      <circle cx="344" cy="346" r="11" fill="#64c97a"/>
      <path d="${polyPath(robHead, true)}" fill="#78c4ff" stroke="#1e4a7a" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(robVisor, true)}" fill="#26334d" stroke="#141c2e" stroke-width="4.5" stroke-linejoin="round"/>
      ${cuteEye(268, 204, 11)}
      ${cuteEye(332, 204, 11)}
      <path d="M 276 244 L 324 244" stroke="#1e4a7a" stroke-width="5" stroke-linecap="round"/>
    `
    },
    {
      id: "dollhouse",
      title: "ゆめのケーキやさん",
      subtitle: "あまい かおりが する すてきな おみせ",
      category: "everyday",
      difficulty: difficultyFromCount(dollhouseDots.length),
      inkColor: "#c94c78",
      accentColor: "#ffd466",
      spineColor: "#c94c78",
      closeLoop: true,
      dots: dollhouseDots,
      svgContent: `
      ${bgCircle("#fff0f5", 0.78)}
      <path d="${smoothPath(shopSmoke, false)}" fill="none" stroke="#d4ddeb" stroke-width="10" stroke-linecap="round"/>
      <path d="${polyPath(shopChimney, true)}" fill="#e38268" stroke="#7d3624" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(shopWalls, true)}" fill="#fff8e6" stroke="#8a4c5e" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(shopPath, true)}" fill="#e8cfa8" stroke="#8a6844" stroke-width="4" stroke-linejoin="round"/>
      <path d="${smoothPath(shopDoor, true)}" fill="#ff9eb8" stroke="#8a2c48" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="240" cy="424" r="6" fill="#ffd452"/>
      <path d="${polyPath(shopWindow, true)}" fill="#d4f2ff" stroke="#456e8a" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(shopCake, true)}" fill="#fffdf8" stroke="#b87a8c" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="366" cy="384" r="10" fill="#eb3853"/>
      <path d="${polyPath(shopRoof, true)}" fill="#ff7a98" stroke="#8a2444" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(shopSign, true)}" fill="#ffe894" stroke="#9e6416" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(shopAwning, true)}" fill="#ff5c7a" stroke="#8a1c36" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="184" y="238" width="52" height="58" fill="#ffffff" opacity="0.88"/>
      <rect x="288" y="238" width="52" height="58" fill="#ffffff" opacity="0.88"/>
      <rect x="392" y="238" width="52" height="58" fill="#ffffff" opacity="0.88"/>
    `
    }
  ];

  // src/puzzles/food.ts
  var berryBody = [
    [300, 182],
    [394, 198],
    [446, 272],
    [424, 372],
    [358, 456],
    [300, 492],
    [242, 456],
    [176, 372],
    [154, 272],
    [206, 198]
  ];
  var berryCalyx = [
    [184, 204],
    [244, 168],
    [272, 212],
    [300, 162],
    [328, 212],
    [356, 168],
    [416, 204]
  ];
  var berryStem = [
    [300, 162],
    [308, 112],
    [346, 98]
  ];
  var berryShine = quadPts([210, 266], [202, 318], [224, 366], 3);
  var berrySeeds = [
    [264, 294],
    [336, 294],
    [300, 366]
  ];
  var strawberryDots = combineStrokes([
    { pts: berryBody, closeLoop: true, labelOffset: 22, partName: "まっかなイチゴ" },
    { pts: berryCalyx, closeLoop: false, labelOffset: 20, partName: "みどりのヘタ" },
    { pts: berryStem, closeLoop: false, labelOffset: 18, partName: "くき" },
    { pts: berryShine, closeLoop: false, labelOffset: 17, partName: "つやつやハイライト" },
    { pts: berrySeeds, closeLoop: false, labelOffset: 17, partName: "つぶつぶたね" }
  ]);
  var cakeBody = [
    [152, 268],
    [448, 268],
    [448, 424],
    [152, 424]
  ];
  var cakeCreamTop = [
    [144, 268],
    [196, 240],
    [252, 268],
    [300, 240],
    [348, 268],
    [404, 240],
    [456, 268]
  ];
  var cakeLayer1 = [
    [156, 326],
    [300, 326],
    [444, 326]
  ];
  var cakeLayer2 = [
    [156, 376],
    [300, 376],
    [444, 376]
  ];
  var cakeBerry = [
    [300, 142],
    [344, 178],
    [332, 234],
    [268, 234],
    [256, 178]
  ];
  var cakePlate = [
    [92, 428],
    [164, 466],
    [300, 474],
    [436, 466],
    [508, 428]
  ];
  var shortcakeDots = combineStrokes([
    { pts: cakeBody, closeLoop: true, labelOffset: 22, partName: "スポンジケーキ" },
    { pts: cakeCreamTop, closeLoop: false, labelOffset: 20, partName: "ふわふわクリーム" },
    { pts: cakeBerry, closeLoop: true, labelOffset: 19, partName: "うえのイチゴ" },
    { pts: cakeLayer1, closeLoop: false, labelOffset: 17, partName: "クリームのそう" },
    { pts: cakeLayer2, closeLoop: false, labelOffset: 17, partName: "イチゴのそう" },
    { pts: cakePlate, closeLoop: false, labelOffset: 20, partName: "おさら" }
  ]);
  var iceCone = [
    [212, 336],
    [388, 336],
    [344, 434],
    [300, 514],
    [256, 434]
  ];
  var iceWaffle1 = [
    [234, 376],
    [366, 376]
  ];
  var iceWaffle2 = [
    [260, 426],
    [340, 426]
  ];
  var iceScoopBot = [
    [196, 328],
    [184, 272],
    [232, 238],
    [368, 238],
    [416, 272],
    [404, 328]
  ];
  var iceScoopTop = [
    [222, 234],
    [214, 174],
    [262, 134],
    [338, 134],
    [386, 174],
    [378, 234]
  ];
  var iceCherry = circlePts(300, 108, 26, 24, 5, -90);
  var iceStem = quadPts([308, 86], [338, 62], [364, 72], 3);
  var icecreamDots = combineStrokes([
    { pts: iceCone, closeLoop: true, labelOffset: 22, partName: "ワッフルコーン" },
    { pts: iceWaffle1, closeLoop: false, labelOffset: 17, partName: "コーンのもよう" },
    { pts: iceWaffle2, closeLoop: false, labelOffset: 17, partName: "コーンのしたもよう" },
    { pts: iceScoopBot, closeLoop: false, labelOffset: 20, partName: "したのアイス" },
    { pts: iceScoopTop, closeLoop: false, labelOffset: 20, partName: "うえのアイス" },
    { pts: iceCherry, closeLoop: true, labelOffset: 18, partName: "チェリー" },
    { pts: iceStem, closeLoop: false, labelOffset: 17, partName: "チェリーのくき" }
  ]);
  var bentoBox = [
    [124, 168],
    [476, 168],
    [498, 224],
    [498, 396],
    [476, 452],
    [124, 452],
    [102, 396],
    [102, 224]
  ];
  var bentoDivider = [
    [308, 174],
    [308, 310],
    [308, 446]
  ];
  var bentoOnigiri = [
    [206, 212],
    [272, 304],
    [254, 344],
    [158, 344],
    [140, 304]
  ];
  var bentoNori = [
    [176, 304],
    [236, 304],
    [236, 344],
    [176, 344]
  ];
  var bentoTamago = [
    [344, 212],
    [456, 212],
    [456, 286],
    [344, 286]
  ];
  var bentoTomato = circlePts(380, 376, 36, 36, 6, -90);
  var bentoOctopus = [
    [434, 336],
    [472, 336],
    [478, 398],
    [452, 422],
    [426, 398]
  ];
  var bentoChopsticks = [
    [146, 114],
    [454, 114]
  ];
  var bentoDots = combineStrokes([
    { pts: bentoBox, closeLoop: true, labelOffset: 22, partName: "おべんとうばこ" },
    { pts: bentoDivider, closeLoop: false, labelOffset: 17, partName: "しきり" },
    { pts: bentoOnigiri, closeLoop: true, labelOffset: 18, partName: "おにぎり" },
    { pts: bentoNori, closeLoop: true, labelOffset: 16, partName: "のり" },
    { pts: bentoTamago, closeLoop: true, labelOffset: 18, partName: "たまごやき" },
    { pts: bentoTomato, closeLoop: true, labelOffset: 17, partName: "プチトマト" },
    { pts: bentoOctopus, closeLoop: true, labelOffset: 17, partName: "タコさんウインナー" },
    { pts: bentoChopsticks, closeLoop: false, labelOffset: 18, partName: "おはし" }
  ]);
  var appleBody = [
    [300, 194],
    [364, 174],
    [434, 214],
    [456, 294],
    [434, 386],
    [376, 456],
    [300, 444],
    [224, 456],
    [166, 386],
    [144, 294],
    [166, 214],
    [236, 174]
  ];
  var appleLeaf = [
    [300, 184],
    [336, 124],
    [404, 128],
    [364, 174]
  ];
  var appleDots = combineStrokes([
    { pts: appleBody, closeLoop: true, labelOffset: 22, partName: "まっかなリンゴ" },
    { pts: appleLeaf, closeLoop: true, labelOffset: 19, partName: "みどりのはっぱ" }
  ]);
  var puddingOutline = [
    [224, 184],
    [300, 172],
    [376, 184],
    [408, 256],
    [434, 344],
    [448, 412],
    [504, 424],
    [468, 464],
    [300, 478],
    [132, 464],
    [96, 424],
    [152, 412],
    [166, 344],
    [192, 256]
  ];
  var puddingDots = combineStrokes([
    { pts: puddingOutline, closeLoop: true, labelOffset: 22, partName: "プリンのシルエット" }
  ]);
  var donutOuter = circlePts(300, 300, 168, 158, 12, -90);
  var donutHole = circlePts(300, 300, 62, 58, 6, -90);
  var donutGlaze = [
    [142, 312],
    [184, 344],
    [226, 316],
    [264, 366],
    [300, 336],
    [342, 368],
    [382, 326],
    [424, 348],
    [458, 308]
  ];
  var donutSprinkle1 = [
    [212, 212],
    [244, 186]
  ];
  var donutSprinkle2 = [
    [348, 186],
    [386, 212]
  ];
  var donutSprinkle3 = [
    [284, 168],
    [316, 168]
  ];
  var donutBiteStar = [
    [464, 152],
    [488, 178],
    [464, 204]
  ];
  var donutDots = combineStrokes([
    { pts: donutOuter, closeLoop: true, labelOffset: 22, partName: "ふわふわドーナツ" },
    { pts: donutHole, closeLoop: true, labelOffset: 17, partName: "まんなかのあな" },
    { pts: donutGlaze, closeLoop: false, labelOffset: 17, partName: "とろーりチョコ" },
    { pts: donutSprinkle1, closeLoop: false, labelOffset: 16, partName: "ひだりのトッピング" },
    { pts: donutSprinkle2, closeLoop: false, labelOffset: 16, partName: "みぎのトッピング" },
    { pts: donutSprinkle3, closeLoop: false, labelOffset: 16, partName: "うえのトッピング" },
    { pts: donutBiteStar, closeLoop: false, labelOffset: 18, partName: "きらきらマーク" }
  ]);
  var melonOuter = [
    [104, 256],
    [496, 256],
    [478, 346],
    [424, 418],
    [344, 456],
    [256, 456],
    [176, 418],
    [122, 346]
  ];
  var melonInner = [
    [142, 286],
    [164, 356],
    [224, 408],
    [300, 424],
    [376, 408],
    [436, 356],
    [458, 286]
  ];
  var melonTopLine = [
    [142, 286],
    [300, 286],
    [458, 286]
  ];
  var melonSeed1 = [
    [212, 326],
    [244, 366],
    [276, 326]
  ];
  var melonSeed2 = [
    [324, 326],
    [356, 366],
    [388, 326]
  ];
  var melonSmile = quadPts([264, 212], [300, 184], [336, 212], 3);
  var melonDropL = [
    [124, 184],
    [156, 152],
    [184, 184]
  ];
  var melonDropR = [
    [416, 184],
    [444, 152],
    [476, 184]
  ];
  var watermelonDots = combineStrokes([
    { pts: melonOuter, closeLoop: true, labelOffset: 22, partName: "スイカのかわ" },
    { pts: melonInner, closeLoop: false, labelOffset: 17, partName: "あかいスイカ" },
    { pts: melonTopLine, closeLoop: false, labelOffset: 17, partName: "うえのライン" },
    { pts: melonSeed1, closeLoop: false, labelOffset: 16, partName: "ひだりのたね" },
    { pts: melonSeed2, closeLoop: false, labelOffset: 16, partName: "みぎのたね" },
    { pts: melonSmile, closeLoop: false, labelOffset: 18, partName: "なつのおひさま" },
    { pts: melonDropL, closeLoop: false, labelOffset: 18, partName: "ひだりのしずく" },
    { pts: melonDropR, closeLoop: false, labelOffset: 18, partName: "みぎのしずく" }
  ]);
  var parfaitGlass = [
    [184, 248],
    [416, 248],
    [388, 356],
    [324, 412],
    [276, 412],
    [212, 356]
  ];
  var parfaitStem = [
    [284, 416],
    [284, 468],
    [216, 496],
    [384, 496],
    [316, 468],
    [316, 416]
  ];
  var parfaitCream = [
    [176, 244],
    [188, 198],
    [244, 178],
    [300, 156],
    [356, 178],
    [412, 198],
    [424, 244]
  ];
  var parfaitScoopL = circlePts(248, 212, 36, 32, 5, -90);
  var parfaitScoopR = circlePts(352, 212, 36, 32, 5, -90);
  var parfaitBerry = [
    [300, 88],
    [336, 124],
    [324, 162],
    [276, 162],
    [264, 124]
  ];
  var parfaitWafer = [
    [376, 178],
    [434, 102],
    [468, 126],
    [408, 198]
  ];
  var parfaitSpoon = [
    [224, 178],
    [162, 106],
    [136, 128],
    [196, 198]
  ];
  var parfaitLayer1 = [
    [208, 304],
    [300, 316],
    [392, 304]
  ];
  var parfaitLayer2 = [
    [234, 356],
    [300, 368],
    [366, 356]
  ];
  var parfaitDots = combineStrokes([
    { pts: parfaitGlass, closeLoop: true, labelOffset: 22, partName: "パフェのグラス" },
    { pts: parfaitStem, closeLoop: false, labelOffset: 20, partName: "グラスのあし" },
    { pts: parfaitCream, closeLoop: false, labelOffset: 20, partName: "ふわふわクリーム" },
    { pts: parfaitScoopL, closeLoop: true, labelOffset: 16, partName: "ひだりのアイス" },
    { pts: parfaitScoopR, closeLoop: true, labelOffset: 16, partName: "みぎのアイス" },
    { pts: parfaitBerry, closeLoop: true, labelOffset: 18, partName: "てっぺんのイチゴ" },
    { pts: parfaitWafer, closeLoop: false, labelOffset: 18, partName: "サクサクウエハース" },
    { pts: parfaitSpoon, closeLoop: false, labelOffset: 18, partName: "ながいスプーン" },
    { pts: parfaitLayer1, closeLoop: false, labelOffset: 16, partName: "フルーツのそう" },
    { pts: parfaitLayer2, closeLoop: false, labelOffset: 16, partName: "ゼリーのそう" }
  ]);
  var ramenBowl = [
    [112, 268],
    [488, 268],
    [468, 366],
    [404, 434],
    [196, 434],
    [132, 366]
  ];
  var ramenFoot = [
    [218, 436],
    [212, 476],
    [388, 476],
    [382, 436]
  ];
  var ramenRim = [
    [136, 316],
    [300, 326],
    [464, 316]
  ];
  var ramenNaruto = circlePts(224, 242, 38, 34, 6, -90);
  var ramenEgg = circlePts(368, 242, 40, 34, 6, -90);
  var ramenNori1 = [
    [148, 266],
    [132, 168],
    [194, 168],
    [202, 248]
  ];
  var ramenNori2 = [
    [404, 248],
    [412, 168],
    [468, 168],
    [452, 266]
  ];
  var ramenChopsticks = [
    [234, 134],
    [496, 108],
    [496, 136],
    [234, 152]
  ];
  var ramenSteamL = quadPts([236, 118], [216, 84], [244, 58], 3);
  var ramenSteamR = quadPts([336, 118], [316, 84], [344, 58], 3);
  var ramenDots = combineStrokes([
    { pts: ramenBowl, count: 12, smooth: true, closeLoop: true, labelOffset: 22, partName: "どんぶり" },
    { pts: ramenFoot, closeLoop: false, labelOffset: 19, partName: "どんぶりのあし" },
    { pts: ramenRim, closeLoop: false, labelOffset: 17, partName: "どんぶりのもよう" },
    { pts: ramenNaruto, closeLoop: true, labelOffset: 17, partName: "くるくるナルト" },
    { pts: ramenEgg, closeLoop: true, labelOffset: 17, partName: "にたまご" },
    { pts: ramenNori1, closeLoop: false, labelOffset: 18, partName: "ひだりのノリ" },
    { pts: ramenNori2, closeLoop: false, labelOffset: 18, partName: "みぎのノリ" },
    { pts: ramenChopsticks, closeLoop: false, labelOffset: 18, partName: "おはし" },
    { pts: ramenSteamL, closeLoop: false, labelOffset: 17, partName: "ほかほかゆげ" },
    { pts: ramenSteamR, closeLoop: false, labelOffset: 17, partName: "ゆげもういっぽん" }
  ]);
  var FOOD_PUZZLES = [
    {
      id: "strawberry",
      title: "あまいイチゴ",
      subtitle: "つやつや まっかな はるのイチゴ",
      category: "food",
      difficulty: difficultyFromCount(strawberryDots.length),
      inkColor: "#c92e4b",
      accentColor: "#56a85c",
      spineColor: "#c93852",
      closeLoop: true,
      dots: strawberryDots,
      svgContent: `
      <defs>
        <radialGradient id="berryGrad" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stop-color="#ff7890"/>
          <stop offset="55%" stop-color="#e83553"/>
          <stop offset="100%" stop-color="#b51b37"/>
        </radialGradient>
      </defs>
      ${bgCircle("#ffe8ee", 0.72)}
      ${decoStar(124, 168, 11, "#ffd454")}
      ${decoStar(478, 174, 10, "#ffd454")}
      <path d="${smoothPath(berryBody, true)}" fill="url(#berryGrad)" stroke="#7a1226" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(berryStem, false)}" fill="none" stroke="#3c7d3c" stroke-width="11" stroke-linecap="round"/>
      <path d="${polyPath(berryCalyx, true)}" fill="#65bd63" stroke="#2c6330" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(berryShine, false)}" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity="0.55"/>
      <ellipse cx="264" cy="294" rx="5.5" ry="9" fill="#ffe680"/>
      <ellipse cx="336" cy="294" rx="5.5" ry="9" fill="#ffe680"/>
      <ellipse cx="300" cy="366" rx="5.5" ry="9" fill="#ffe680"/>
      <ellipse cx="238" cy="366" rx="5" ry="8" fill="#ffe680"/>
      <ellipse cx="362" cy="366" rx="5" ry="8" fill="#ffe680"/>
      <ellipse cx="300" cy="432" rx="5" ry="8" fill="#ffe680"/>
      ${blush(244, 326, 12, 6)}
      ${blush(356, 326, 12, 6)}
    `
    },
    {
      id: "shortcake",
      title: "いちごショートケーキ",
      subtitle: "ふわふわ クリームの おいわいケーキ",
      category: "food",
      difficulty: difficultyFromCount(shortcakeDots.length),
      inkColor: "#c94967",
      accentColor: "#f5b841",
      spineColor: "#c94967",
      closeLoop: true,
      dots: shortcakeDots,
      svgContent: `
      ${bgCircle("#fff0f5", 0.75)}
      ${decoStar(116, 184, 11, "#ffd454")}
      ${decoStar(484, 178, 12, "#ffd454")}
      <path d="${smoothPath(cakePlate, true)}" fill="#e3f0fa" stroke="#5c7d99" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(cakeBody, true)}" fill="#ffe8a8" stroke="#8c5a2b" stroke-width="5.5" stroke-linejoin="round"/>
      <rect x="155" y="324" width="290" height="52" fill="#fffaf2"/>
      <path d="${polyPath(cakeLayer1, false)}" stroke="#e3b684" stroke-width="4"/>
      <path d="${polyPath(cakeLayer2, false)}" stroke="#e3b684" stroke-width="4"/>
      <ellipse cx="212" cy="350" rx="22" ry="13" fill="#f0465e"/>
      <ellipse cx="300" cy="350" rx="22" ry="13" fill="#f0465e"/>
      <ellipse cx="388" cy="350" rx="22" ry="13" fill="#f0465e"/>
      <path d="${smoothPath(cakeCreamTop, false)} L 448 292 Q 396 312 348 292 Q 300 312 252 292 Q 204 312 152 292 Z" fill="#fffdf8" stroke="#c99ca6" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(cakeBerry, true)}" fill="#eb3853" stroke="#85172a" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 278 232 L 300 220 L 322 232" fill="#5fb55e" stroke="#2c6330" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="288" cy="186" r="4" fill="#ffe680"/>
      <circle cx="312" cy="196" r="4" fill="#ffe680"/>
    `
    },
    {
      id: "icecream",
      title: "トリプルアイス",
      subtitle: "あまくて つめたい なつのおやつ",
      category: "food",
      difficulty: difficultyFromCount(icecreamDots.length),
      inkColor: "#c2547c",
      accentColor: "#f2b857",
      spineColor: "#bd597d",
      closeLoop: true,
      dots: icecreamDots,
      svgContent: `
      ${bgCircle("#fff5e4", 0.74)}
      ${decoStar(132, 166, 11, "#ffd454")}
      ${decoStar(472, 198, 10, "#ff9ec2")}
      <path d="${polyPath(iceCone, true)}" fill="#f2b866" stroke="#8c541b" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(iceWaffle1, false)}" stroke="#b8762c" stroke-width="4" stroke-linecap="round"/>
      <path d="${polyPath(iceWaffle2, false)}" stroke="#b8762c" stroke-width="4" stroke-linecap="round"/>
      <line x1="256" y1="338" x2="322" y2="462" stroke="#b8762c" stroke-width="3.5"/>
      <line x1="344" y1="338" x2="278" y2="462" stroke="#b8762c" stroke-width="3.5"/>
      <path d="${smoothPath(iceScoopBot, true)}" fill="#98e6c1" stroke="#2e7a5d" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(iceScoopTop, true)}" fill="#ff9ec2" stroke="#9e335c" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="268" cy="176" r="5" fill="#fff5b8"/>
      <circle cx="332" cy="186" r="5" fill="#7cd8ff"/>
      <circle cx="298" cy="204" r="5" fill="#ffffff"/>
      <path d="${smoothPath(iceStem, false)}" fill="none" stroke="#427d3c" stroke-width="5.5" stroke-linecap="round"/>
      <path d="${smoothPath(iceCherry, true)}" fill="#e83249" stroke="#7d1323" stroke-width="5"/>
      <circle cx="290" cy="100" r="6" fill="#ffffff" opacity="0.65"/>
    `
    },
    {
      id: "bento",
      title: "おでかけおべんとう",
      subtitle: "おにぎり たまごやき タコさんウインナー",
      category: "food",
      difficulty: difficultyFromCount(bentoDots.length),
      inkColor: "#a84432",
      accentColor: "#5da856",
      spineColor: "#a84432",
      closeLoop: true,
      dots: bentoDots,
      svgContent: `
      ${bgCircle("#fff3db", 0.72)}
      <path d="${polyPath(bentoChopsticks, false)}" stroke="#a86832" stroke-width="9" stroke-linecap="round"/>
      <path d="M 146 130 L 454 130" stroke="#c98649" stroke-width="9" stroke-linecap="round"/>
      <path d="${smoothPath(bentoBox, true)}" fill="#e85b48" stroke="#7a2218" stroke-width="6" stroke-linejoin="round"/>
      <rect x="122" y="186" width="356" height="248" rx="22" fill="#fffaf0" stroke="#7a2218" stroke-width="4"/>
      <path d="${polyPath(bentoDivider, false)}" stroke="#5ca856" stroke-width="10" stroke-linecap="round"/>
      <path d="${smoothPath(bentoOnigiri, true)}" fill="#ffffff" stroke="#4d4454" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(bentoNori, true)}" fill="#2c332e" stroke="#1a1f1c" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="192" cy="264" r="4" fill="#2c332e"/>
      <circle cx="220" cy="264" r="4" fill="#2c332e"/>
      ${blush(180, 278, 8, 4.5)}
      ${blush(232, 278, 8, 4.5)}
      <path d="${polyPath(bentoTamago, true)}" fill="#ffd95c" stroke="#b37812" stroke-width="5" stroke-linejoin="round"/>
      <line x1="382" y1="214" x2="382" y2="284" stroke="#d99a26" stroke-width="4"/>
      <line x1="418" y1="214" x2="418" y2="284" stroke="#d99a26" stroke-width="4"/>
      <path d="${smoothPath(bentoTomato, true)}" fill="#eb3b44" stroke="#85171e" stroke-width="5"/>
      <circle cx="368" cy="364" r="7" fill="#ffffff" opacity="0.6"/>
      <path d="${smoothPath(bentoOctopus, true)}" fill="#e3564b" stroke="#7d221c" stroke-width="5" stroke-linejoin="round"/>
      ${cuteEye(446, 362, 4.5)}
      ${cuteEye(460, 362, 4.5)}
      <ellipse cx="206" cy="398" rx="48" ry="22" fill="#70bd66" stroke="#366e30" stroke-width="4"/>
    `
    },
    {
      id: "apple",
      title: "まっかなリンゴ",
      subtitle: "シャキッと おいしい あかい リンゴ",
      category: "food",
      difficulty: difficultyFromCount(appleDots.length),
      inkColor: "#c92e3b",
      accentColor: "#5ea856",
      spineColor: "#c92e3b",
      closeLoop: true,
      dots: appleDots,
      svgContent: `
      <defs>
        <radialGradient id="appleGrad" cx="38%" cy="34%" r="65%">
          <stop offset="0%" stop-color="#ff7a7a"/>
          <stop offset="60%" stop-color="#e83542"/>
          <stop offset="100%" stop-color="#b51b28"/>
        </radialGradient>
      </defs>
      ${bgCircle("#fff0ec", 0.76)}
      ${decoStar(132, 166, 11, "#ffd454")}
      ${decoStar(468, 174, 10, "#ffd454")}
      <path d="M 300 194 Q 296 146 274 126" fill="none" stroke="#6e4222" stroke-width="11" stroke-linecap="round"/>
      <path d="${smoothPath(appleLeaf, true)}" fill="#6ec25e" stroke="#2d6b2b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(appleBody, true)}" fill="url(#appleGrad)" stroke="#7a141e" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 196 254 Q 186 306 206 352" fill="none" stroke="#ffffff" stroke-width="11" stroke-linecap="round" opacity="0.52"/>
      ${cuteEye(262, 316, 9)}
      ${cuteEye(338, 316, 9)}
      ${blush(240, 342, 12, 6.5)}
      ${blush(360, 342, 12, 6.5)}
      <path d="M 284 344 Q 300 360 316 344" fill="none" stroke="#5c121a" stroke-width="4" stroke-linecap="round"/>
    `
    },
    {
      id: "pudding",
      title: "ぷるぷるプリン",
      subtitle: "あまい カラメル たっぷり プリン",
      category: "food",
      difficulty: difficultyFromCount(puddingDots.length),
      inkColor: "#b87616",
      accentColor: "#7d441e",
      spineColor: "#b87616",
      closeLoop: true,
      dots: puddingDots,
      svgContent: `
      ${bgCircle("#fff6e0", 0.76)}
      ${decoStar(132, 168, 11, "#ffd454")}
      ${decoStar(468, 168, 10, "#ff9ec2")}
      <path d="${smoothPath(puddingOutline, true)}" fill="#ffe678" stroke="#8a5412" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 224 184 Q 300 172 376 184 L 404 248 Q 368 272 342 246 Q 306 286 266 246 Q 232 274 196 248 Z" fill="#8c481c" stroke="#54280e" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M 96 424 Q 300 444 504 424 Q 468 464 300 478 Q 132 464 96 424 Z" fill="#e6f2fc" stroke="#5c7d99" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="300" cy="158" r="20" fill="#eb384e" stroke="#7d1424" stroke-width="4.5"/>
      <circle cx="292" cy="150" r="5" fill="#ffffff" opacity="0.65"/>
      ${cuteEye(264, 336, 9)}
      ${cuteEye(336, 336, 9)}
      ${blush(242, 360, 12, 6.5)}
      ${blush(358, 360, 12, 6.5)}
      <path d="M 286 364 Q 300 378 314 364" fill="none" stroke="#6e3e12" stroke-width="4" stroke-linecap="round"/>
    `
    },
    {
      id: "donut",
      title: "チョコリングドーナツ",
      subtitle: "カラフル スプレーの あまい ドーナツ",
      category: "food",
      difficulty: difficultyFromCount(donutDots.length),
      inkColor: "#7d4424",
      accentColor: "#ff8fb1",
      spineColor: "#7d4424",
      closeLoop: true,
      dots: donutDots,
      svgContent: `
      ${bgCircle("#fff0f5", 0.76)}
      ${decoStar(464, 178, 16, "#ffd454")}
      ${decoStar(132, 166, 11, "#ff9ec2")}
      <path d="${smoothPath(donutOuter, true)}" fill="#f5c678" stroke="#8c541b" stroke-width="5.5"/>
      <path d="M 142 312 A 164 154 0 1 1 458 308 Q 424 348 382 326 Q 342 368 300 336 Q 264 366 226 316 Q 184 344 142 312 Z" fill="#7a4224" stroke="#4a2412" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(donutHole, true)}" fill="#fff0f5" stroke="#8c541b" stroke-width="5"/>
      <path d="${polyPath(donutSprinkle1, false)}" stroke="#ff7aa8" stroke-width="10" stroke-linecap="round"/>
      <path d="${polyPath(donutSprinkle2, false)}" stroke="#7cd8ff" stroke-width="10" stroke-linecap="round"/>
      <path d="${polyPath(donutSprinkle3, false)}" stroke="#ffe45e" stroke-width="10" stroke-linecap="round"/>
      <line x1="184" y1="264" x2="208" y2="278" stroke="#98e6a8" stroke-width="9" stroke-linecap="round"/>
      <line x1="392" y1="264" x2="416" y2="278" stroke="#ffe45e" stroke-width="9" stroke-linecap="round"/>
    `
    },
    {
      id: "watermelon",
      title: "なつのスイカ",
      subtitle: "しゃりっと つめたい おおきな スイカ",
      category: "food",
      difficulty: difficultyFromCount(watermelonDots.length),
      inkColor: "#2e8544",
      accentColor: "#f04658",
      spineColor: "#2e8544",
      closeLoop: true,
      dots: watermelonDots,
      svgContent: `
      ${bgCircle("#e8faff", 0.76)}
      <circle cx="300" cy="198" r="24" fill="#ffe05c" stroke="#d99416" stroke-width="4"/>
      <path d="${smoothPath(melonOuter, true)}" fill="#48a852" stroke="#1e5c26" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(melonInner, false)} Z" fill="#ff5468" stroke="#fff6e0" stroke-width="12" stroke-linejoin="round"/>
      <path d="${polyPath(melonTopLine, false)}" stroke="#b82436" stroke-width="4"/>
      <ellipse cx="212" cy="326" rx="7" ry="11" fill="#2c2436"/>
      <ellipse cx="244" cy="366" rx="7" ry="11" fill="#2c2436"/>
      <ellipse cx="276" cy="326" rx="7" ry="11" fill="#2c2436"/>
      <ellipse cx="324" cy="326" rx="7" ry="11" fill="#2c2436"/>
      <ellipse cx="356" cy="366" rx="7" ry="11" fill="#2c2436"/>
      <ellipse cx="388" cy="326" rx="7" ry="11" fill="#2c2436"/>
      <circle cx="156" cy="166" r="8" fill="#75d4ff"/>
      <circle cx="444" cy="166" r="8" fill="#75d4ff"/>
    `
    },
    {
      id: "parfait",
      title: "フルーツパフェ",
      subtitle: "イチゴと アイスが いっぱいの パフェ",
      category: "food",
      difficulty: difficultyFromCount(parfaitDots.length),
      inkColor: "#c94472",
      accentColor: "#ffd452",
      spineColor: "#c94472",
      closeLoop: true,
      dots: parfaitDots,
      svgContent: `
      ${bgCircle("#fff0f7", 0.76)}
      ${decoStar(118, 198, 11, "#ffd454")}
      ${decoStar(484, 212, 11, "#ffd454")}
      <path d="${polyPath(parfaitSpoon, true)}" fill="#dce6f2" stroke="#5c6e85" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(parfaitWafer, true)}" fill="#f2b866" stroke="#8c541b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(parfaitScoopL, true)}" fill="#ff9ec2" stroke="#9e335c" stroke-width="4.5"/>
      <path d="${smoothPath(parfaitScoopR, true)}" fill="#98e6c1" stroke="#2e7a5d" stroke-width="4.5"/>
      <path d="${smoothPath(parfaitCream, true)}" fill="#fffdf8" stroke="#c99ca6" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(parfaitBerry, true)}" fill="#eb3853" stroke="#85172a" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(parfaitStem, true)}" fill="#e3f2fc" stroke="#5c7d99" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(parfaitGlass, true)}" fill="#ffe8c2" stroke="#5c7d99" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 208 304 Q 300 316 392 304 L 366 356 Q 300 368 234 356 Z" fill="#ff8fb1"/>
      <path d="M 234 356 Q 300 368 366 356 L 324 412 L 276 412 Z" fill="#ffd466"/>
      <path d="${smoothPath(parfaitLayer1, false)}" fill="none" stroke="#ffffff" stroke-width="4"/>
      <path d="${smoothPath(parfaitLayer2, false)}" fill="none" stroke="#ffffff" stroke-width="4"/>
    `
    },
    {
      id: "ramen",
      title: "あったかラーメン",
      subtitle: "ほかほか ゆげが たつ おいしい ラーメン",
      category: "food",
      difficulty: difficultyFromCount(ramenDots.length),
      inkColor: "#c9382e",
      accentColor: "#ffd452",
      spineColor: "#c9382e",
      closeLoop: true,
      dots: ramenDots,
      svgContent: `
      ${bgCircle("#fff5e0", 0.76)}
      <path d="${smoothPath(ramenSteamL, false)}" fill="none" stroke="#b8c9db" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(ramenSteamR, false)}" fill="none" stroke="#b8c9db" stroke-width="8" stroke-linecap="round"/>
      <path d="${polyPath(ramenNori1, true)}" fill="#2c3832" stroke="#18211d" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(ramenNori2, true)}" fill="#2c3832" stroke="#18211d" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(ramenNaruto, true)}" fill="#ffffff" stroke="#c96b85" stroke-width="4.5"/>
      <path d="M 214 242 A 10 10 0 1 1 234 242 A 18 18 0 1 1 206 242" fill="none" stroke="#ff7aa8" stroke-width="5" stroke-linecap="round"/>
      <path d="${smoothPath(ramenEgg, true)}" fill="#fffaf0" stroke="#8c6438" stroke-width="4.5"/>
      <circle cx="368" cy="242" r="18" fill="#ffb838"/>
      <path d="${polyPath(ramenChopsticks, false)}" fill="none" stroke="#a86832" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(ramenFoot, true)}" fill="#c9322c" stroke="#751714" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(ramenBowl, true)}" fill="#eb4438" stroke="#751714" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(ramenRim, false)}" fill="none" stroke="#ffd452" stroke-width="10" stroke-linecap="round" stroke-dasharray="16 12"/>
    `
    }
  ];

  // src/puzzles/foodExtra.ts
  var onigiriBody = [
    [300, 118],
    [386, 206],
    [456, 336],
    [446, 434],
    [364, 464],
    [236, 464],
    [154, 434],
    [144, 336],
    [214, 206]
  ];
  var onigiriNori = [
    [208, 344],
    [392, 344],
    [392, 462],
    [208, 462]
  ];
  var onigiriDots = combineStrokes([
    { pts: onigiriBody, closeLoop: true, labelOffset: 22, partName: "さんかくごはん" },
    { pts: onigiriNori, closeLoop: true, labelOffset: 19, partName: "パリパリのり" }
  ]);
  var panPlate = [
    [92, 444],
    [152, 488],
    [300, 502],
    [448, 488],
    [508, 444]
  ];
  var panLayer1 = [
    [146, 386],
    [454, 386],
    [468, 444],
    [132, 444]
  ];
  var panLayer2 = [
    [156, 326],
    [444, 326],
    [456, 384],
    [144, 384]
  ];
  var panLayer3 = [
    [166, 266],
    [434, 266],
    [446, 324],
    [154, 324]
  ];
  var panSyrup = [
    [184, 274],
    [218, 336],
    [256, 294],
    [300, 356],
    [344, 294],
    [382, 336],
    [416, 274]
  ];
  var panButter = [
    [254, 214],
    [346, 214],
    [346, 262],
    [254, 262]
  ];
  var panBerry = [
    [300, 142],
    [334, 178],
    [324, 212],
    [276, 212],
    [266, 178]
  ];
  var pancakeDots = combineStrokes([
    { pts: panPlate, closeLoop: false, labelOffset: 21, partName: "おさら" },
    { pts: panLayer1, closeLoop: true, labelOffset: 20, partName: "いちばんしたのパンケーキ" },
    { pts: panLayer2, closeLoop: true, labelOffset: 19, partName: "まんなかのパンケーキ" },
    { pts: panLayer3, closeLoop: true, labelOffset: 19, partName: "うえのパンケーキ" },
    { pts: panSyrup, closeLoop: false, labelOffset: 17, partName: "とろーりメープル" },
    { pts: panButter, closeLoop: true, labelOffset: 17, partName: "バター" },
    { pts: panBerry, closeLoop: true, labelOffset: 18, partName: "てっぺんのイチゴ" }
  ]);
  var burTopBun = [
    [136, 266],
    [166, 176],
    [244, 134],
    [356, 134],
    [434, 176],
    [464, 266]
  ];
  var burLettuce = [
    [114, 294],
    [168, 272],
    [222, 304],
    [276, 272],
    [330, 304],
    [384, 272],
    [438, 304],
    [486, 286]
  ];
  var burCheese = [
    [134, 316],
    [466, 316],
    [424, 366],
    [300, 336],
    [176, 366]
  ];
  var burPatty = [
    [134, 344],
    [466, 344],
    [478, 396],
    [122, 396]
  ];
  var burBotBun = [
    [144, 404],
    [456, 404],
    [442, 464],
    [158, 464]
  ];
  var burTomatoL = [
    [156, 296],
    [248, 296],
    [248, 316],
    [156, 316]
  ];
  var burTomatoR = [
    [352, 296],
    [444, 296],
    [444, 316],
    [352, 316]
  ];
  var hamburgerDots = combineStrokes([
    { pts: burTopBun, closeLoop: true, labelOffset: 22, partName: "ふわふわ上のパン" },
    { pts: burLettuce, closeLoop: false, labelOffset: 19, partName: "しゃきしゃきレタス" },
    { pts: burTomatoL, closeLoop: true, labelOffset: 16, partName: "ひだりのトマト" },
    { pts: burTomatoR, closeLoop: true, labelOffset: 16, partName: "みぎのトマト" },
    { pts: burCheese, closeLoop: true, labelOffset: 17, partName: "とろけるチーズ" },
    { pts: burPatty, closeLoop: true, labelOffset: 19, partName: "ジューシーハンバーグ" },
    { pts: burBotBun, closeLoop: true, labelOffset: 20, partName: "したのパン" }
  ]);
  var sushiBoard = [
    [92, 394],
    [508, 394],
    [508, 444],
    [92, 444]
  ];
  var sushiFootL = [
    [144, 444],
    [188, 444],
    [188, 484],
    [144, 484]
  ];
  var sushiFootR = [
    [412, 444],
    [456, 444],
    [456, 484],
    [412, 484]
  ];
  var sushiMaguroTop = [
    [114, 304],
    [176, 272],
    [254, 278],
    [284, 316],
    [244, 336],
    [136, 336]
  ];
  var sushiMaguroRice = [
    [144, 336],
    [256, 336],
    [252, 386],
    [148, 386]
  ];
  var sushiTamagoTop = [
    [316, 286],
    [474, 286],
    [478, 336],
    [312, 336]
  ];
  var sushiTamagoRice = [
    [334, 336],
    [456, 336],
    [452, 386],
    [338, 386]
  ];
  var sushiRoll = circlePts(300, 186, 62, 62, 8, -90);
  var sushiRollCenter = circlePts(300, 186, 24, 24, 4, -45);
  var sushiDots = combineStrokes([
    { pts: sushiBoard, closeLoop: true, labelOffset: 22, partName: "おすしのげた" },
    { pts: sushiFootL, closeLoop: true, labelOffset: 17, partName: "ひだりのあし" },
    { pts: sushiFootR, closeLoop: true, labelOffset: 17, partName: "みぎのあし" },
    { pts: sushiMaguroTop, closeLoop: true, labelOffset: 19, partName: "まぐろのネタ" },
    { pts: sushiMaguroRice, closeLoop: true, labelOffset: 17, partName: "まぐろのしゃり" },
    { pts: sushiTamagoTop, closeLoop: true, labelOffset: 19, partName: "あまいたまご" },
    { pts: sushiTamagoRice, closeLoop: true, labelOffset: 17, partName: "たまごのしゃり" },
    { pts: sushiRoll, closeLoop: true, labelOffset: 20, partName: "のりまき" },
    { pts: sushiRollCenter, closeLoop: true, labelOffset: 16, partName: "のりまきのぐざい" }
  ]);
  var curryPlate = circlePts(300, 326, 206, 146, 12, -90);
  var curryRice = [
    [136, 326],
    [164, 242],
    [254, 214],
    [308, 256],
    [292, 326],
    [314, 396],
    [244, 434],
    [160, 404]
  ];
  var currySauce = [
    [308, 256],
    [386, 224],
    [458, 276],
    [464, 356],
    [404, 424],
    [314, 396]
  ];
  var curryCarrot = circlePts(368, 296, 22, 22, 4, -45);
  var curryPotato = circlePts(412, 356, 24, 20, 4, -45);
  var curryBroccoli = circlePts(348, 366, 20, 20, 4, -45);
  var currySpoon = [
    [116, 488],
    [326, 488],
    [414, 472],
    [456, 488],
    [414, 504],
    [326, 496]
  ];
  var currySteamL = quadPts([236, 166], [216, 132], [244, 98], 3);
  var currySteamR = quadPts([356, 166], [336, 132], [364, 98], 3);
  var curryDots = combineStrokes([
    { pts: curryPlate, closeLoop: true, labelOffset: 22, partName: "おおきなおさら" },
    { pts: curryRice, closeLoop: true, labelOffset: 18, partName: "ほかほかごはん" },
    { pts: currySauce, closeLoop: true, labelOffset: 18, partName: "おいしいカレー" },
    { pts: curryCarrot, closeLoop: true, labelOffset: 16, partName: "にんじん" },
    { pts: curryPotato, closeLoop: true, labelOffset: 16, partName: "じゃがいも" },
    { pts: curryBroccoli, closeLoop: true, labelOffset: 16, partName: "ブロッコリー" },
    { pts: currySpoon, closeLoop: true, labelOffset: 18, partName: "スプーン" },
    { pts: currySteamL, closeLoop: false, labelOffset: 17, partName: "ゆげ" },
    { pts: currySteamR, closeLoop: false, labelOffset: 17, partName: "あたたかいゆげ" }
  ]);
  var FOOD_PUZZLES_EXTRA = [
    {
      id: "onigiri",
      title: "さんかくおにぎり",
      subtitle: "パリパリ のりの にこにこ おにぎり",
      category: "food",
      difficulty: difficultyFromCount(onigiriDots.length),
      inkColor: "#364152",
      accentColor: "#eb576b",
      spineColor: "#364152",
      closeLoop: true,
      dots: onigiriDots,
      svgContent: `
      ${bgCircle("#fff3db", 0.78)}
      ${decoStar(132, 174, 11, "#ffd454")}
      ${decoStar(468, 174, 11, "#ffd454")}
      <path d="${smoothPath(onigiriBody, true)}" fill="#fffdf8" stroke="#595066" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(onigiriNori, true)}" fill="#2c3832" stroke="#18211d" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="300" cy="184" r="18" fill="#eb4d5c" stroke="#851c27" stroke-width="4"/>
      ${cuteEye(252, 266, 9.5)}
      ${cuteEye(348, 266, 9.5)}
      ${blush(228, 294, 13, 7.5)}
      ${blush(372, 294, 13, 7.5)}
      <path d="M 284 294 Q 300 310 316 294" fill="none" stroke="#453a4f" stroke-width="4.5" stroke-linecap="round"/>
    `
    },
    {
      id: "pancake",
      title: "ふわふわパンケーキ",
      subtitle: "メープルと バターの あまい パンケーキ",
      category: "food",
      difficulty: difficultyFromCount(pancakeDots.length),
      inkColor: "#b5641c",
      accentColor: "#ffd452",
      spineColor: "#b5641c",
      closeLoop: true,
      dots: pancakeDots,
      svgContent: `
      ${bgCircle("#fff2e0", 0.76)}
      ${decoStar(124, 184, 11, "#ffd454")}
      ${decoStar(476, 184, 11, "#ffd454")}
      <path d="${smoothPath(panPlate, false)} Z" fill="#ffffff" stroke="#7a8c9e" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(panLayer1, true)}" fill="#f2b85c" stroke="#8c4e14" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(panLayer2, true)}" fill="#f7c46a" stroke="#8c4e14" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(panLayer3, true)}" fill="#ffd17a" stroke="#8c4e14" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(panSyrup, false)} L 416 268 L 184 268 Z" fill="#c9681c" stroke="#7d3b0b" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="${polyPath(panButter, true)}" fill="#fff28c" stroke="#b88412" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(panBerry, true)}" fill="#eb3853" stroke="#85172a" stroke-width="4.5" stroke-linejoin="round"/>
      <ellipse cx="290" cy="148" rx="14" ry="7" transform="rotate(-24 290 148)" fill="#58b858"/>
      <ellipse cx="310" cy="148" rx="14" ry="7" transform="rotate(24 310 148)" fill="#58b858"/>
    `
    },
    {
      id: "hamburger",
      title: "まんぷくハンバーガー",
      subtitle: "レタスも チーズも たっぷり はさんだよ",
      category: "food",
      difficulty: difficultyFromCount(hamburgerDots.length),
      inkColor: "#b85c1c",
      accentColor: "#64ba58",
      spineColor: "#b85c1c",
      closeLoop: true,
      dots: hamburgerDots,
      svgContent: `
      ${bgCircle("#fff5db", 0.76)}
      <path d="${smoothPath(burBotBun, true)}" fill="#f2b25c" stroke="#854a14" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(burPatty, true)}" fill="#7d4022" stroke="#45200e" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(burCheese, true)}" fill="#ffd83b" stroke="#a6720c" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(burTomatoL, true)}" fill="#eb4444" stroke="#851c1c" stroke-width="4"/>
      <path d="${polyPath(burTomatoR, true)}" fill="#eb4444" stroke="#851c1c" stroke-width="4"/>
      <path d="${smoothPath(burLettuce, false)} L 486 308 L 114 308 Z" fill="#68c958" stroke="#286e24" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(burTopBun, true)}" fill="#f7b962" stroke="#854a14" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="228" cy="186" rx="9" ry="5" transform="rotate(-18 228 186)" fill="#fff5d6"/>
      <ellipse cx="300" cy="168" rx="9" ry="5" fill="#fff5d6"/>
      <ellipse cx="372" cy="186" rx="9" ry="5" transform="rotate(18 372 186)" fill="#fff5d6"/>
      <ellipse cx="264" cy="216" rx="9" ry="5" fill="#fff5d6"/>
      <ellipse cx="336" cy="216" rx="9" ry="5" fill="#fff5d6"/>
    `
    },
    {
      id: "sushi",
      title: "たのしいおすし",
      subtitle: "まぐろに たまご わくわく おすしセット",
      category: "food",
      difficulty: difficultyFromCount(sushiDots.length),
      inkColor: "#c94438",
      accentColor: "#ffd452",
      spineColor: "#c94438",
      closeLoop: true,
      dots: sushiDots,
      svgContent: `
      ${bgCircle("#fff2e6", 0.76)}
      <path d="${polyPath(sushiFootL, true)}" fill="#c48a52" stroke="#6e441c" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(sushiFootR, true)}" fill="#c48a52" stroke="#6e441c" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(sushiBoard, true)}" fill="#e3ad74" stroke="#6e441c" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sushiMaguroRice, true)}" fill="#fffdf8" stroke="#7d7268" stroke-width="4.5"/>
      <path d="${smoothPath(sushiMaguroTop, true)}" fill="#eb4444" stroke="#851c1c" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 156 296 Q 204 288 252 304" fill="none" stroke="#ff9696" stroke-width="5" stroke-linecap="round"/>
      <path d="${smoothPath(sushiTamagoRice, true)}" fill="#fffdf8" stroke="#7d7268" stroke-width="4.5"/>
      <path d="${smoothPath(sushiTamagoTop, true)}" fill="#ffd84d" stroke="#9e6c0b" stroke-width="5" stroke-linejoin="round"/>
      <rect x="374" y="286" width="42" height="100" rx="4" fill="#2c3832" stroke="#18211d" stroke-width="4"/>
      <path d="${smoothPath(sushiRoll, true)}" fill="#2c3832" stroke="#18211d" stroke-width="5"/>
      <circle cx="300" cy="186" r="46" fill="#fffdf8"/>
      <path d="${smoothPath(sushiRollCenter, true)}" fill="#ff7066" stroke="#9e2c24" stroke-width="4"/>
    `
    },
    {
      id: "curry",
      title: "にこにこカレーライス",
      subtitle: "にんじん じゃがいも ほくほく カレー",
      category: "food",
      difficulty: difficultyFromCount(curryDots.length),
      inkColor: "#9e5414",
      accentColor: "#ff9642",
      spineColor: "#9e5414",
      closeLoop: true,
      dots: curryDots,
      svgContent: `
      ${bgCircle("#fff5dc", 0.76)}
      <path d="${smoothPath(currySteamL, false)}" fill="none" stroke="#b8c9db" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(currySteamR, false)}" fill="none" stroke="#b8c9db" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(curryPlate, true)}" fill="#ffffff" stroke="#7a8c9e" stroke-width="5.5"/>
      <path d="${smoothPath(currySauce, true)}" fill="#b8641e" stroke="#6e360c" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(curryRice, true)}" fill="#fffdf8" stroke="#b8ab96" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(curryCarrot, true)}" fill="#ff7a38" stroke="#9e3e12" stroke-width="4"/>
      <path d="${smoothPath(curryPotato, true)}" fill="#ffe89e" stroke="#9e7a2c" stroke-width="4"/>
      <path d="${smoothPath(curryBroccoli, true)}" fill="#52b858" stroke="#246e2a" stroke-width="4"/>
      <path d="${smoothPath(currySpoon, true)}" fill="#dce6f2" stroke="#5c6e85" stroke-width="4.5" stroke-linejoin="round"/>
    `
    }
  ];

  // src/puzzles/nature.ts
  var tulipPetal = [
    [212, 134],
    [264, 184],
    [300, 118],
    [336, 184],
    [388, 134],
    [398, 242],
    [354, 304],
    [246, 304],
    [202, 242]
  ];
  var tulipStem = [
    [300, 308],
    [300, 404],
    [300, 492]
  ];
  var tulipLeafL = [
    [298, 458],
    [208, 412],
    [164, 338],
    [234, 368]
  ];
  var tulipLeafR = [
    [302, 458],
    [392, 412],
    [436, 338],
    [366, 368]
  ];
  var tulipGround = quadPts([132, 496], [300, 472], [468, 496], 3);
  var tulipDots = combineStrokes([
    { pts: tulipPetal, closeLoop: true, labelOffset: 22, partName: "おはな" },
    { pts: tulipStem, closeLoop: false, labelOffset: 19, partName: "くき" },
    { pts: tulipLeafL, closeLoop: true, labelOffset: 20, partName: "ひだりのはっぱ" },
    { pts: tulipLeafR, closeLoop: true, labelOffset: 20, partName: "みぎのはっぱ" },
    { pts: tulipGround, closeLoop: false, labelOffset: 19, partName: "はるののはら" }
  ]);
  var moonBody = [
    [362, 136],
    [272, 146],
    [192, 212],
    [168, 306],
    [208, 402],
    [298, 448],
    [396, 434],
    [324, 386],
    [284, 306],
    [304, 218]
  ];
  var moonCap = [
    [246, 154],
    [318, 92],
    [398, 108],
    [356, 144]
  ];
  var moonCloud = [
    [118, 466],
    [154, 418],
    [236, 422],
    [300, 402],
    [374, 422],
    [448, 418],
    [482, 466]
  ];
  var moonStar = [
    [424, 224],
    [444, 266],
    [404, 266]
  ];
  var moonSleepEye = quadPts([220, 294], [244, 314], [268, 294], 3);
  var crescentDots = combineStrokes([
    { pts: moonBody, closeLoop: true, labelOffset: 22, partName: "みかづき" },
    { pts: moonCap, closeLoop: true, labelOffset: 19, partName: "おやすみぼうし" },
    { pts: moonSleepEye, closeLoop: false, labelOffset: 18, partName: "すやすやのめ" },
    { pts: moonStar, closeLoop: true, labelOffset: 18, partName: "ゆれるほし" },
    { pts: moonCloud, closeLoop: true, labelOffset: 20, partName: "ふわふわくも" }
  ]);
  var sunPetals = radialPts(300, 244, 18, (i) => i % 2 === 0 ? 150 : 104);
  var sunCenter = circlePts(300, 244, 72, 72, 8, -90);
  var sunStem = [
    [300, 392],
    [300, 456],
    [300, 514]
  ];
  var sunLeafL = [
    [298, 456],
    [212, 444],
    [184, 394],
    [244, 402]
  ];
  var sunLeafR = [
    [302, 464],
    [388, 452],
    [416, 402],
    [356, 410]
  ];
  var sunSmile = quadPts([266, 256], [300, 286], [334, 256], 3);
  var sunflowerDots = combineStrokes([
    { pts: sunPetals, closeLoop: true, labelOffset: 22, partName: "きいろいはなびら" },
    { pts: sunCenter, closeLoop: true, labelOffset: 17, partName: "まんなかのたね" },
    { pts: sunSmile, closeLoop: false, labelOffset: 16, partName: "にっこりえがお" },
    { pts: sunStem, closeLoop: false, labelOffset: 19, partName: "まっすぐなくき" },
    { pts: sunLeafL, closeLoop: true, labelOffset: 19, partName: "ひだりのはっぱ" },
    { pts: sunLeafR, closeLoop: true, labelOffset: 19, partName: "みぎのはっぱ" }
  ]);
  var castleMain = [
    [216, 466],
    [216, 286],
    [384, 286],
    [384, 466]
  ];
  var castleSpire = [
    [254, 286],
    [254, 212],
    [300, 126],
    [346, 212],
    [346, 286]
  ];
  var castleTowerL = [
    [124, 466],
    [124, 272],
    [168, 194],
    [212, 272],
    [212, 466]
  ];
  var castleTowerR = [
    [388, 466],
    [388, 272],
    [432, 194],
    [476, 272],
    [476, 466]
  ];
  var castleGate = [
    [264, 466],
    [264, 396],
    [300, 366],
    [336, 396],
    [336, 466]
  ];
  var castleRainbow = arcPts(300, 336, 232, 218, -162, -18, 7);
  var castleFlags = [
    [300, 126],
    [300, 86],
    [342, 102],
    [300, 116]
  ];
  var castleWinL = [
    [152, 326],
    [184, 326],
    [184, 366],
    [152, 366]
  ];
  var castleWinR = [
    [416, 326],
    [448, 326],
    [448, 366],
    [416, 366]
  ];
  var castleDots = combineStrokes([
    { pts: castleMain, closeLoop: true, labelOffset: 20, partName: "おしろのまんなか" },
    { pts: castleSpire, closeLoop: false, labelOffset: 20, partName: "たかいとんがりやね" },
    { pts: castleTowerL, closeLoop: true, labelOffset: 21, partName: "ひだりのとう" },
    { pts: castleTowerR, closeLoop: true, labelOffset: 21, partName: "みぎのとう" },
    { pts: castleGate, closeLoop: false, labelOffset: 17, partName: "おしろのもん" },
    { pts: castleFlags, closeLoop: false, labelOffset: 18, partName: "てっぺんのはた" },
    { pts: castleRainbow, closeLoop: false, labelOffset: 20, partName: "おおきなにじ" },
    { pts: castleWinL, closeLoop: true, labelOffset: 16, partName: "ひだりのまど" },
    { pts: castleWinR, closeLoop: true, labelOffset: 16, partName: "みぎのまど" }
  ]);
  var cloudOutline = [
    [148, 396],
    [98, 356],
    [104, 294],
    [162, 254],
    [192, 186],
    [264, 152],
    [342, 168],
    [398, 212],
    [468, 232],
    [504, 298],
    [482, 366],
    [424, 396],
    [336, 404],
    [234, 404]
  ];
  var cloudDots = combineStrokes([
    { pts: cloudOutline, closeLoop: true, labelOffset: 22, partName: "ふわふわくも" }
  ]);
  var mushCap = [
    [118, 304],
    [146, 214],
    [216, 148],
    [300, 128],
    [384, 148],
    [454, 214],
    [482, 304],
    [392, 318],
    [300, 322],
    [208, 318]
  ];
  var mushStem = [
    [234, 324],
    [218, 434],
    [254, 474],
    [346, 474],
    [382, 434],
    [366, 324]
  ];
  var mushroomDots = combineStrokes([
    { pts: mushCap, closeLoop: true, labelOffset: 22, partName: "あかいカサ" },
    { pts: mushStem, closeLoop: false, labelOffset: 20, partName: "しろいじく" }
  ]);
  var rainArchOut = arcPts(300, 386, 218, 218, -172, -8, 9);
  var rainArchMid = arcPts(300, 386, 174, 174, -172, -8, 7);
  var rainArchIn = arcPts(300, 386, 130, 130, -172, -8, 5);
  var rainCloudL = [
    [78, 424],
    [92, 376],
    [144, 362],
    [196, 378],
    [212, 424],
    [144, 444]
  ];
  var rainCloudR = [
    [388, 424],
    [404, 378],
    [456, 362],
    [508, 376],
    [522, 424],
    [456, 444]
  ];
  var rainSun = circlePts(478, 146, 36, 36, 6, -90);
  var rainbowDots = combineStrokes([
    { pts: rainArchOut, closeLoop: false, labelOffset: 21, partName: "おおきなにじ" },
    { pts: rainArchMid, closeLoop: false, labelOffset: 17, partName: "まんなかのにじ" },
    { pts: rainArchIn, closeLoop: false, labelOffset: 17, partName: "うちがわのにじ" },
    { pts: rainCloudL, closeLoop: true, labelOffset: 19, partName: "ひだりのくも" },
    { pts: rainCloudR, closeLoop: true, labelOffset: 19, partName: "みぎのくも" },
    { pts: rainSun, closeLoop: true, labelOffset: 18, partName: "きらきらおひさま" }
  ]);
  var saturnBody = circlePts(300, 300, 118, 118, 12, -90);
  var saturnRingFront = [
    [104, 356],
    [172, 366],
    [276, 344],
    [384, 304],
    [468, 256],
    [504, 212]
  ];
  var saturnRingBack = [
    [104, 356],
    [124, 304],
    [178, 266]
  ];
  var saturnRingBackR = [
    [412, 206],
    [478, 194],
    [504, 212]
  ];
  var saturnBand1 = quadPts([198, 248], [300, 224], [398, 248], 4);
  var saturnBand2 = quadPts([202, 356], [300, 382], [398, 356], 4);
  var saturnStarL = [
    [124, 152],
    [148, 178],
    [124, 204],
    [100, 178]
  ];
  var saturnStarR = [
    [456, 396],
    [480, 422],
    [456, 448],
    [432, 422]
  ];
  var saturnDots = combineStrokes([
    { pts: saturnBody, closeLoop: true, labelOffset: 21, partName: "どせいのほし" },
    { pts: saturnRingFront, closeLoop: false, labelOffset: 20, partName: "まえのわっか" },
    { pts: saturnRingBack, closeLoop: false, labelOffset: 19, partName: "ひだりのわっか" },
    { pts: saturnRingBackR, closeLoop: false, labelOffset: 19, partName: "みぎのわっか" },
    { pts: saturnBand1, closeLoop: false, labelOffset: 16, partName: "うえのしまもよう" },
    { pts: saturnBand2, closeLoop: false, labelOffset: 16, partName: "したのしまもよう" },
    { pts: saturnStarL, closeLoop: true, labelOffset: 17, partName: "きらきらぼし" },
    { pts: saturnStarR, closeLoop: true, labelOffset: 17, partName: "もうひとつのおほしさま" }
  ]);
  var sakuraCanopy = [
    [154, 316],
    [104, 266],
    [124, 194],
    [192, 152],
    [254, 108],
    [346, 108],
    [408, 152],
    [476, 194],
    [496, 266],
    [446, 316],
    [376, 336],
    [224, 336]
  ];
  var sakuraTrunk = [
    [256, 338],
    [264, 412],
    [224, 488],
    [376, 488],
    [336, 412],
    [344, 338]
  ];
  var sakuraPuff1 = circlePts(218, 232, 44, 38, 6, -90);
  var sakuraPuff2 = circlePts(382, 232, 44, 38, 6, -90);
  var sakuraPuff3 = circlePts(300, 184, 48, 40, 6, -90);
  var sakuraHill = [
    [92, 492],
    [184, 466],
    [300, 488],
    [416, 466],
    [508, 492]
  ];
  var sakuraPetalsL = [
    [124, 376],
    [156, 416],
    [118, 446]
  ];
  var sakuraPetalsR = [
    [468, 366],
    [434, 404],
    [472, 444]
  ];
  var sakuraTreeDots = combineStrokes([
    { pts: sakuraCanopy, closeLoop: true, labelOffset: 22, partName: "まんかいのサクラ" },
    { pts: sakuraTrunk, closeLoop: false, labelOffset: 20, partName: "おおきなみき" },
    { pts: sakuraPuff1, closeLoop: true, labelOffset: 16, partName: "ひだりのおはな" },
    { pts: sakuraPuff2, closeLoop: true, labelOffset: 16, partName: "みぎのおはな" },
    { pts: sakuraPuff3, closeLoop: true, labelOffset: 16, partName: "てっぺんのおはな" },
    { pts: sakuraHill, closeLoop: false, labelOffset: 19, partName: "はるののはら" },
    { pts: sakuraPetalsL, closeLoop: false, labelOffset: 17, partName: "ひらひらはなびら" },
    { pts: sakuraPetalsR, closeLoop: false, labelOffset: 17, partName: "もういちまいはなびら" }
  ]);
  var snowBot = circlePts(300, 396, 108, 96, 10, -90);
  var snowTop = circlePts(300, 232, 74, 68, 8, -90);
  var snowHat = [
    [234, 168],
    [254, 98],
    [346, 98],
    [366, 168]
  ];
  var snowScarf = [
    [226, 286],
    [300, 304],
    [374, 286],
    [368, 318],
    [300, 334],
    [232, 318]
  ];
  var snowArmL = [
    [202, 356],
    [124, 304],
    [98, 274],
    [124, 326]
  ];
  var snowArmR = [
    [398, 356],
    [476, 304],
    [502, 274],
    [476, 326]
  ];
  var snowNose = [
    [300, 224],
    [348, 236],
    [300, 248]
  ];
  var snowButtons = [
    [300, 366],
    [300, 404],
    [300, 442]
  ];
  var snowGround = [
    [92, 498],
    [212, 488],
    [300, 496],
    [388, 488],
    [508, 498]
  ];
  var snowmanDots = combineStrokes([
    { pts: snowBot, closeLoop: true, labelOffset: 22, partName: "おおきなからだ" },
    { pts: snowTop, closeLoop: true, labelOffset: 20, partName: "まるいあたま" },
    { pts: snowHat, closeLoop: true, labelOffset: 19, partName: "バケツぼうし" },
    { pts: snowScarf, closeLoop: true, labelOffset: 16, partName: "あったかマフラー" },
    { pts: snowArmL, closeLoop: false, labelOffset: 19, partName: "ひだりのえだて" },
    { pts: snowArmR, closeLoop: false, labelOffset: 19, partName: "みぎのえだて" },
    { pts: snowNose, closeLoop: true, labelOffset: 16, partName: "ニンジンのおはな" },
    { pts: snowButtons, closeLoop: false, labelOffset: 16, partName: "ボタン" },
    { pts: snowGround, closeLoop: false, labelOffset: 19, partName: "ふわふわゆき" }
  ]);
  var NATURE_PUZZLES = [
    {
      id: "tulip",
      title: "はるのチューリップ",
      subtitle: "あたたかい かぜに ゆれる おはな",
      category: "nature",
      difficulty: difficultyFromCount(tulipDots.length),
      inkColor: "#c9426d",
      accentColor: "#5ea856",
      spineColor: "#c2466e",
      closeLoop: true,
      dots: tulipDots,
      svgContent: `
      <defs>
        <linearGradient id="tulipGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ff8fb1"/>
          <stop offset="100%" stop-color="#e33d6d"/>
        </linearGradient>
      </defs>
      ${bgCircle("#fff2e8", 0.72)}
      ${decoStar(144, 152, 11, "#ffd454")}
      ${decoStar(456, 166, 10, "#ffd454")}
      <path d="${smoothPath(tulipGround, false)} L 468 520 L 132 520 Z" fill="#a8de8a" opacity="0.5"/>
      <path d="${polyPath(tulipStem, false)}" stroke="#4e9e4c" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(tulipLeafL, true)}" fill="#70c46c" stroke="#2f6e30" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(tulipLeafR, true)}" fill="#70c46c" stroke="#2f6e30" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(tulipPetal, true)}" fill="url(#tulipGrad)" stroke="#8a1e42" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 264 184 Q 300 264 336 184" fill="none" stroke="#ffbfd2" stroke-width="5" stroke-linecap="round"/>
    `
    },
    {
      id: "crescent",
      title: "ゆめみる三日月",
      subtitle: "おほしさまといっしょに おやすみなさい",
      category: "nature",
      difficulty: difficultyFromCount(crescentDots.length),
      inkColor: "#3a4a8f",
      accentColor: "#ffd454",
      spineColor: "#3a4a8f",
      closeLoop: true,
      dots: crescentDots,
      svgContent: `
      <defs>
        <linearGradient id="moonGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fff094"/>
          <stop offset="100%" stop-color="#f5b83d"/>
        </linearGradient>
      </defs>
      ${bgCircle("#dfe6ff", 0.78)}
      ${decoStar(132, 164, 12, "#ffd454")}
      ${decoStar(468, 178, 10, "#ffe894")}
      <line x1="424" y1="126" x2="424" y2="224" stroke="#b3882b" stroke-width="3" stroke-dasharray="5 5"/>
      <path d="${polyPath(moonStar, true)}" fill="#ffdf66" stroke="#b37812" stroke-width="4" stroke-linejoin="round"/>
      ${decoStar(424, 250, 24, "#ffd44d")}
      <path d="${smoothPath(moonBody, true)}" fill="url(#moonGrad)" stroke="#94620d" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(moonCap, true)}" fill="#5f78d6" stroke="#2c3a7a" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="404" cy="108" r="14" fill="#fffaf0" stroke="#2c3a7a" stroke-width="4"/>
      <path d="${smoothPath(moonSleepEye, false)}" fill="none" stroke="#6e470c" stroke-width="4.5" stroke-linecap="round"/>
      ${blush(226, 326, 13, 7)}
      <path d="${smoothPath(moonCloud, true)}" fill="#ffffff" stroke="#7c96bd" stroke-width="5" stroke-linejoin="round"/>
    `
    },
    {
      id: "sunflower",
      title: "げんきなヒマワリ",
      subtitle: "おひさまに向かって ぐんぐん さくよ",
      category: "nature",
      difficulty: difficultyFromCount(sunflowerDots.length),
      inkColor: "#c27a12",
      accentColor: "#56a34c",
      spineColor: "#b87616",
      closeLoop: true,
      dots: sunflowerDots,
      svgContent: `
      ${bgCircle("#e6f7ff", 0.72)}
      <path d="${polyPath(sunStem, false)}" stroke="#4a9946" stroke-width="16" stroke-linecap="round"/>
      <path d="${smoothPath(sunLeafL, true)}" fill="#6ec267" stroke="#2d6b2b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(sunLeafR, true)}" fill="#6ec267" stroke="#2d6b2b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(sunPetals, true)}" fill="#ffd542" stroke="#b36e0d" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sunCenter, true)}" fill="#7d4a24" stroke="#4a2810" stroke-width="5.5"/>
      <circle cx="276" cy="232" r="7" fill="#fffaf0"/>
      <circle cx="324" cy="232" r="7" fill="#fffaf0"/>
      <circle cx="276" cy="232" r="3.5" fill="#261a12"/>
      <circle cx="324" cy="232" r="3.5" fill="#261a12"/>
      ${blush(258, 252, 11, 6)}
      ${blush(342, 252, 11, 6)}
      <path d="${smoothPath(sunSmile, false)}" fill="none" stroke="#fffaf0" stroke-width="4.5" stroke-linecap="round"/>
    `
    },
    {
      id: "castle_rainbow",
      title: "にじのくにのおしろ",
      subtitle: "なないろの にじが かかる ゆめのおしろ",
      category: "nature",
      difficulty: difficultyFromCount(castleDots.length),
      inkColor: "#6d4fa8",
      accentColor: "#f285b3",
      spineColor: "#6d4fa8",
      closeLoop: true,
      dots: castleDots,
      svgContent: `
      ${bgCircle("#edf4ff", 0.76)}
      <path d="${smoothPath(castleRainbow, false)}" fill="none" stroke="#ff7a8a" stroke-width="22" stroke-linecap="round" opacity="0.72"/>
      <path d="${smoothPath(castleRainbow, false)}" fill="none" stroke="#ffd566" stroke-width="14" stroke-linecap="round" opacity="0.82"/>
      <path d="${smoothPath(castleRainbow, false)}" fill="none" stroke="#78d4ff" stroke-width="6" stroke-linecap="round" opacity="0.88"/>
      <path d="${polyPath(castleMain, true)}" fill="#fff6eb" stroke="#5b437a" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(castleSpire, true)}" fill="#fff6eb" stroke="#5b437a" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="254,212 300,126 346,212" fill="#f075a6" stroke="#7d2c50" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(castleTowerL, true)}" fill="#fff6eb" stroke="#5b437a" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="124,272 168,194 212,272" fill="#7ab8f5" stroke="#325c8f" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(castleTowerR, true)}" fill="#fff6eb" stroke="#5b437a" stroke-width="5" stroke-linejoin="round"/>
      <polygon points="388,272 432,194 476,272" fill="#7ab8f5" stroke="#325c8f" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(castleFlags, true)}" fill="#ffd44d" stroke="#99640b" stroke-width="4" stroke-linejoin="round"/>
      <path d="${polyPath(castleGate, true)}" fill="#9e6d47" stroke="#4f321c" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(castleWinL, true)}" fill="#b8e4ff" stroke="#5b437a" stroke-width="4"/>
      <path d="${polyPath(castleWinR, true)}" fill="#b8e4ff" stroke="#5b437a" stroke-width="4"/>
      <circle cx="300" cy="248" r="16" fill="#ffd44d" stroke="#8a5a12" stroke-width="4"/>
    `
    },
    {
      id: "cloud",
      title: "ふわふわくもさん",
      subtitle: "おそらを ぷかぷか おさんぽ",
      category: "nature",
      difficulty: difficultyFromCount(cloudDots.length),
      inkColor: "#4a85b8",
      accentColor: "#ffe066",
      spineColor: "#4a85b8",
      closeLoop: true,
      dots: cloudDots,
      svgContent: `
      ${bgCircle("#cfeaff", 0.8)}
      <circle cx="446" cy="148" r="36" fill="#ffe05c" stroke="#e09e18" stroke-width="4.5"/>
      ${decoStar(132, 166, 11, "#ffd454")}
      <path d="${smoothPath(cloudOutline, true)}" fill="#ffffff" stroke="#5b8db8" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="256" cy="296" r="10" fill="#2c3a52"/>
      <circle cx="253" cy="292" r="3.5" fill="#ffffff"/>
      <circle cx="344" cy="296" r="10" fill="#2c3a52"/>
      <circle cx="341" cy="292" r="3.5" fill="#ffffff"/>
      ${blush(232, 322, 14, 7.5)}
      ${blush(368, 322, 14, 7.5)}
      <path d="M 284 324 Q 300 340 316 324" fill="none" stroke="#3c5678" stroke-width="4.5" stroke-linecap="round"/>
    `
    },
    {
      id: "mushroom",
      title: "もりのキノコ",
      subtitle: "あかい かさの かわいい キノコ",
      category: "nature",
      difficulty: difficultyFromCount(mushroomDots.length),
      inkColor: "#c93838",
      accentColor: "#5ea856",
      spineColor: "#c93838",
      closeLoop: true,
      dots: mushroomDots,
      svgContent: `
      ${bgCircle("#e6f5dc", 0.76)}
      <ellipse cx="300" cy="476" rx="190" ry="26" fill="#9cd47d" opacity="0.62"/>
      <path d="${smoothPath(mushStem, true)}" fill="#fff5e0" stroke="#8c6844" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(mushCap, true)}" fill="#eb4242" stroke="#851c1c" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="224" cy="224" r="24" fill="#fffaf0"/>
      <circle cx="346" cy="196" r="28" fill="#fffaf0"/>
      <circle cx="408" cy="264" r="18" fill="#fffaf0"/>
      <circle cx="176" cy="272" r="16" fill="#fffaf0"/>
      <circle cx="272" cy="396" r="7" fill="#3a2c22"/>
      <circle cx="328" cy="396" r="7" fill="#3a2c22"/>
      ${blush(254, 416, 10, 5.5)}
      ${blush(346, 416, 10, 5.5)}
      <path d="M 288 416 Q 300 428 312 416" fill="none" stroke="#3a2c22" stroke-width="3.8" stroke-linecap="round"/>
    `
    },
    {
      id: "rainbow",
      title: "あめあがりのにじ",
      subtitle: "なないろの はしが かかったよ",
      category: "nature",
      difficulty: difficultyFromCount(rainbowDots.length),
      inkColor: "#d45a7a",
      accentColor: "#58b4e6",
      spineColor: "#d45a7a",
      closeLoop: false,
      dots: rainbowDots,
      svgContent: `
      ${bgCircle("#dff4ff", 0.78)}
      <path d="${smoothPath(rainSun, true)}" fill="#ffe05c" stroke="#e09e18" stroke-width="4.5"/>
      <path d="${smoothPath(rainArchOut, false)}" fill="none" stroke="#ff6b7a" stroke-width="30" stroke-linecap="round"/>
      <path d="${smoothPath(rainArchMid, false)}" fill="none" stroke="#ffd452" stroke-width="28" stroke-linecap="round"/>
      <path d="${smoothPath(rainArchIn, false)}" fill="none" stroke="#62c4f5" stroke-width="26" stroke-linecap="round"/>
      <path d="${smoothPath(rainCloudL, true)}" fill="#ffffff" stroke="#6c96bd" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(rainCloudR, true)}" fill="#ffffff" stroke="#6c96bd" stroke-width="5" stroke-linejoin="round"/>
    `
    },
    {
      id: "saturn",
      title: "わっかのどせい",
      subtitle: "うちゅうに うかぶ ふしぎな ほし",
      category: "nature",
      difficulty: difficultyFromCount(saturnDots.length),
      inkColor: "#4c469e",
      accentColor: "#ffd452",
      spineColor: "#4c469e",
      closeLoop: true,
      dots: saturnDots,
      svgContent: `
      <defs>
        <radialGradient id="saturnGrad" cx="38%" cy="34%" r="68%">
          <stop offset="0%" stop-color="#ffe89e"/>
          <stop offset="65%" stop-color="#f5a852"/>
          <stop offset="100%" stop-color="#c96b38"/>
        </radialGradient>
      </defs>
      ${bgCircle("#dce2ff", 0.78)}
      <path d="${polyPath(saturnStarL, true)}" fill="#ffd44d" stroke="#b37812" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="${polyPath(saturnStarR, true)}" fill="#ffd44d" stroke="#b37812" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="${smoothPath(saturnRingBack, false)}" fill="none" stroke="#e6b852" stroke-width="18" stroke-linecap="round"/>
      <path d="${smoothPath(saturnRingBackR, false)}" fill="none" stroke="#e6b852" stroke-width="18" stroke-linecap="round"/>
      <path d="${smoothPath(saturnBody, true)}" fill="url(#saturnGrad)" stroke="#7a3e1b" stroke-width="5.5"/>
      <path d="${smoothPath(saturnBand1, false)}" fill="none" stroke="#fff0c4" stroke-width="10" stroke-linecap="round" opacity="0.72"/>
      <path d="${smoothPath(saturnBand2, false)}" fill="none" stroke="#d97a3c" stroke-width="10" stroke-linecap="round" opacity="0.65"/>
      <path d="${smoothPath(saturnRingFront, false)}" fill="none" stroke="#ffe078" stroke-width="20" stroke-linecap="round"/>
      <path d="${smoothPath(saturnRingFront, false)}" fill="none" stroke="#9e6416" stroke-width="4" stroke-linecap="round"/>
    `
    },
    {
      id: "sakura_tree",
      title: "まんかいサクラのき",
      subtitle: "はるの かぜに はなびら ひらひら",
      category: "nature",
      difficulty: difficultyFromCount(sakuraTreeDots.length),
      inkColor: "#c94c78",
      accentColor: "#ffb0cc",
      spineColor: "#c94c78",
      closeLoop: true,
      dots: sakuraTreeDots,
      svgContent: `
      ${bgCircle("#edf7ff", 0.76)}
      <path d="${smoothPath(sakuraHill, false)} L 508 524 L 92 524 Z" fill="#a8de8a" stroke="#5ea856" stroke-width="4"/>
      <path d="${smoothPath(sakuraTrunk, true)}" fill="#8c5a36" stroke="#4f2f18" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sakuraCanopy, true)}" fill="#ffb8d0" stroke="#a83b64" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sakuraPuff1, true)}" fill="#ffd4e4" stroke="#d96b94" stroke-width="3.5"/>
      <path d="${smoothPath(sakuraPuff2, true)}" fill="#ffd4e4" stroke="#d96b94" stroke-width="3.5"/>
      <path d="${smoothPath(sakuraPuff3, true)}" fill="#ffe8f0" stroke="#d96b94" stroke-width="3.5"/>
      <ellipse cx="124" cy="376" rx="10" ry="6" transform="rotate(-24 124 376)" fill="#ff9ec2"/>
      <ellipse cx="156" cy="416" rx="10" ry="6" transform="rotate(18 156 416)" fill="#ff9ec2"/>
      <ellipse cx="118" cy="446" rx="9" ry="5.5" transform="rotate(-14 118 446)" fill="#ffb8d0"/>
      <ellipse cx="468" cy="366" rx="10" ry="6" transform="rotate(24 468 366)" fill="#ff9ec2"/>
      <ellipse cx="434" cy="404" rx="10" ry="6" transform="rotate(-20 434 404)" fill="#ff9ec2"/>
      <ellipse cx="472" cy="444" rx="9" ry="5.5" transform="rotate(14 472 444)" fill="#ffb8d0"/>
    `
    },
    {
      id: "snowman",
      title: "ふゆのゆきだるま",
      subtitle: "バケツぼうしの にっこり ゆきだるま",
      category: "nature",
      difficulty: difficultyFromCount(snowmanDots.length),
      inkColor: "#366ea8",
      accentColor: "#eb4d5c",
      spineColor: "#366ea8",
      closeLoop: true,
      dots: snowmanDots,
      svgContent: `
      ${bgCircle("#dceeff", 0.8)}
      <path d="${smoothPath(snowGround, false)} L 508 524 L 92 524 Z" fill="#ffffff" stroke="#85b8de" stroke-width="4"/>
      <path d="${polyPath(snowArmL, false)}" fill="none" stroke="#7d4f2b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(snowArmR, false)}" fill="none" stroke="#7d4f2b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(snowBot, true)}" fill="#ffffff" stroke="#5b88b5" stroke-width="5.5"/>
      <path d="${smoothPath(snowTop, true)}" fill="#ffffff" stroke="#5b88b5" stroke-width="5.5"/>
      <path d="${smoothPath(snowScarf, true)}" fill="#eb4d5c" stroke="#851c27" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M 332 318 L 358 378 L 326 382 L 310 326 Z" fill="#eb4d5c" stroke="#851c27" stroke-width="4" stroke-linejoin="round"/>
      <path d="${polyPath(snowHat, true)}" fill="#4c85d6" stroke="#22447a" stroke-width="5" stroke-linejoin="round"/>
      <line x1="220" y1="168" x2="380" y2="168" stroke="#22447a" stroke-width="9" stroke-linecap="round"/>
      <path d="${polyPath(snowNose, true)}" fill="#ff8a2e" stroke="#9e480b" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="272" cy="212" r="7" fill="#262c3b"/>
      <circle cx="328" cy="212" r="7" fill="#262c3b"/>
      ${blush(254, 240, 11, 6)}
      ${blush(346, 240, 11, 6)}
      <circle cx="300" cy="366" r="9" fill="#3a445c"/>
      <circle cx="300" cy="404" r="9" fill="#3a445c"/>
      <circle cx="300" cy="442" r="9" fill="#3a445c"/>
    `
    }
  ];

  // src/puzzles/natureExtra.ts
  var acornCap = [
    [164, 244],
    [212, 168],
    [284, 148],
    [300, 108],
    [316, 148],
    [388, 168],
    [436, 244],
    [300, 260]
  ];
  var acornNut = [
    [192, 256],
    [184, 344],
    [228, 424],
    [300, 474],
    [372, 424],
    [416, 344],
    [408, 256]
  ];
  var acornLeaf = [
    [336, 134],
    [412, 112],
    [446, 152],
    [384, 168]
  ];
  var acornDots = combineStrokes([
    { pts: acornCap, closeLoop: true, labelOffset: 22, partName: "ドングリのぼうし" },
    { pts: acornNut, closeLoop: false, labelOffset: 21, partName: "ころころのみ" },
    { pts: acornLeaf, closeLoop: true, labelOffset: 18, partName: "あきのはっぱ" }
  ]);
  var sunRays = radialPts(300, 300, 16, (i) => i % 2 === 0 ? 206 : 148);
  var sunFace = circlePts(300, 300, 104, 104, 8, -90);
  var sunDots = combineStrokes([
    { pts: sunRays, closeLoop: true, labelOffset: 22, partName: "きらきらひかり" },
    { pts: sunFace, closeLoop: true, labelOffset: 18, partName: "にこにこかお" }
  ]);
  var mgPetal = radialPts(300, 244, 10, (i) => i % 2 === 0 ? 132 : 108);
  var mgStar = radialPts(300, 244, 10, (i) => i % 2 === 0 ? 58 : 26);
  var mgStem = [
    [300, 356],
    [292, 424],
    [308, 496]
  ];
  var mgLeafL = [
    [292, 412],
    [208, 366],
    [144, 404],
    [184, 466],
    [264, 444]
  ];
  var mgLeafR = [
    [308, 424],
    [396, 378],
    [456, 416],
    [416, 474],
    [336, 452]
  ];
  var mgVineL = quadPts([212, 364], [156, 314], [184, 276], 3);
  var mgBud = [
    [412, 356],
    [468, 304],
    [484, 344]
  ];
  var morningGloryDots = combineStrokes([
    { pts: mgPetal, closeLoop: true, labelOffset: 22, partName: "おおきなはなびら" },
    { pts: mgStar, closeLoop: true, labelOffset: 17, partName: "まんなかのほしもよう" },
    { pts: mgStem, closeLoop: false, labelOffset: 18, partName: "くき" },
    { pts: mgLeafL, closeLoop: true, labelOffset: 19, partName: "ひだりのはっぱ" },
    { pts: mgLeafR, closeLoop: true, labelOffset: 19, partName: "みぎのはっぱ" },
    { pts: mgVineL, closeLoop: false, labelOffset: 17, partName: "くるくるつる" },
    { pts: mgBud, closeLoop: true, labelOffset: 17, partName: "ちいさなつぼみ" }
  ]);
  var fujiMount = [
    [84, 434],
    [174, 336],
    [248, 206],
    [352, 206],
    [426, 336],
    [516, 434]
  ];
  var fujiSnow = [
    [218, 266],
    [262, 286],
    [300, 262],
    [338, 286],
    [382, 266]
  ];
  var fujiSun = arcPts(300, 204, 72, 72, 180, 360, 7);
  var fujiCloudL = [
    [92, 244],
    [124, 214],
    [168, 214],
    [192, 244],
    [142, 256]
  ];
  var fujiCloudR = [
    [408, 236],
    [440, 206],
    [484, 206],
    [508, 236],
    [458, 248]
  ];
  var fujiLake = [
    [104, 456],
    [204, 444],
    [300, 464],
    [396, 444],
    [496, 456]
  ];
  var fujiTreeL = [
    [136, 368],
    [174, 424],
    [98, 424]
  ];
  var fujiTreeR = [
    [464, 368],
    [502, 424],
    [426, 424]
  ];
  var fujiRay1 = [
    [300, 114],
    [300, 82]
  ];
  var fujiRay2 = [
    [226, 134],
    [202, 112]
  ];
  var fujiRay3 = [
    [374, 134],
    [398, 112]
  ];
  var mtFujiDots = combineStrokes([
    { pts: fujiMount, closeLoop: true, labelOffset: 22, partName: "ふじさんのやま" },
    { pts: fujiSnow, closeLoop: false, labelOffset: 17, partName: "まっしろなゆき" },
    { pts: fujiSun, closeLoop: false, labelOffset: 19, partName: "あさひのおひさま" },
    { pts: fujiCloudL, closeLoop: true, labelOffset: 17, partName: "ひだりのくも" },
    { pts: fujiCloudR, closeLoop: true, labelOffset: 17, partName: "みぎのくも" },
    { pts: fujiLake, closeLoop: false, labelOffset: 18, partName: "みずうみのなみ" },
    { pts: fujiTreeL, closeLoop: true, labelOffset: 17, partName: "ひだりのもみのき" },
    { pts: fujiTreeR, closeLoop: true, labelOffset: 17, partName: "みぎのもみのき" },
    { pts: fujiRay1, closeLoop: false, labelOffset: 16, partName: "おひさまのひかり" },
    { pts: fujiRay2, closeLoop: false, labelOffset: 16, partName: "ひだりのひかり" },
    { pts: fujiRay3, closeLoop: false, labelOffset: 16, partName: "みぎのひかり" }
  ]);
  var metStar = radialPts(212, 224, 10, (i) => i % 2 === 0 ? 96 : 44);
  var metTailTop = quadPts([288, 178], [392, 148], [504, 158], 5);
  var metTailMid = quadPts([304, 218], [412, 198], [512, 218], 5);
  var metTailBot = quadPts([288, 266], [392, 252], [486, 286], 5);
  var metHillL = [
    [84, 488],
    [164, 412],
    [276, 434],
    [364, 488]
  ];
  var metHillR = [
    [264, 488],
    [384, 396],
    [468, 412],
    [516, 488]
  ];
  var metMini1 = radialPts(136, 356, 8, (i) => i % 2 === 0 ? 28 : 12);
  var metMini2 = radialPts(444, 344, 8, (i) => i % 2 === 0 ? 26 : 11);
  var meteorNightDots = combineStrokes([
    { pts: metStar, closeLoop: true, labelOffset: 22, partName: "おおきなながれぼし" },
    { pts: metTailTop, closeLoop: false, labelOffset: 18, partName: "うえのほしくず" },
    { pts: metTailMid, closeLoop: false, labelOffset: 18, partName: "まんなかのほしくず" },
    { pts: metTailBot, closeLoop: false, labelOffset: 18, partName: "したのほしくず" },
    { pts: metHillL, closeLoop: false, labelOffset: 19, partName: "ひだりのおか" },
    { pts: metHillR, closeLoop: false, labelOffset: 19, partName: "みぎのおか" },
    { pts: metMini1, closeLoop: true, labelOffset: 16, partName: "ちいさなほし" },
    { pts: metMini2, closeLoop: true, labelOffset: 16, partName: "きらきらぼし" }
  ]);
  var NATURE_PUZZLES_EXTRA = [
    {
      id: "acorn",
      title: "ころころドングリ",
      subtitle: "あきの もりで みつけた ぼうしつき ドングリ",
      category: "nature",
      difficulty: difficultyFromCount(acornDots.length),
      inkColor: "#8c4e1c",
      accentColor: "#e3963e",
      spineColor: "#8c4e1c",
      closeLoop: true,
      dots: acornDots,
      svgContent: `
      <defs>
        <linearGradient id="acornGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e39a52"/>
          <stop offset="100%" stop-color="#a85e24"/>
        </linearGradient>
      </defs>
      ${bgCircle("#fff2db", 0.76)}
      <path d="${smoothPath(acornLeaf, true)}" fill="#75c258" stroke="#2e6e24" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(acornNut, true)}" fill="url(#acornGrad)" stroke="#5c2f0e" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(acornCap, true)}" fill="#854a22" stroke="#47240d" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 204 204 L 244 244 M 256 176 L 316 244 M 326 176 L 384 244" stroke="#5c2f0e" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M 396 204 L 356 244 M 344 176 L 284 244 M 274 176 L 216 244" stroke="#5c2f0e" stroke-width="3.5" stroke-linecap="round"/>
      ${cuteEye(264, 336, 9.5)}
      ${cuteEye(336, 336, 9.5)}
      ${blush(242, 362, 12, 7)}
      ${blush(358, 362, 12, 7)}
      <path d="M 284 366 Q 300 380 316 366" fill="none" stroke="#5c2f0e" stroke-width="4" stroke-linecap="round"/>
    `
    },
    {
      id: "sun",
      title: "にこにこおひさま",
      subtitle: "ぽかぽか あたたかい げんきな おひさま",
      category: "nature",
      difficulty: difficultyFromCount(sunDots.length),
      inkColor: "#d97218",
      accentColor: "#ffd83b",
      spineColor: "#d97218",
      closeLoop: true,
      dots: sunDots,
      svgContent: `
      <defs>
        <radialGradient id="sunFaceGrad" cx="42%" cy="38%" r="65%">
          <stop offset="0%" stop-color="#fff48f"/>
          <stop offset="100%" stop-color="#ffb82e"/>
        </radialGradient>
      </defs>
      ${bgCircle("#dff4ff", 0.78)}
      <path d="${smoothPath(sunRays, true)}" fill="#ff9a2e" stroke="#a64d0c" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(sunFace, true)}" fill="url(#sunFaceGrad)" stroke="#a64d0c" stroke-width="5.5"/>
      ${cuteEye(262, 286, 11)}
      ${cuteEye(338, 286, 11)}
      ${blush(236, 318, 16, 9)}
      ${blush(364, 318, 16, 9)}
      <path d="M 272 324 Q 300 352 328 324" fill="none" stroke="#8c3b08" stroke-width="5" stroke-linecap="round"/>
    `
    },
    {
      id: "morning_glory",
      title: "なつのアサガオ",
      subtitle: "あさに ぱっと さく すずしい おはな",
      category: "nature",
      difficulty: difficultyFromCount(morningGloryDots.length),
      inkColor: "#5c42b8",
      accentColor: "#9c75f5",
      spineColor: "#5c42b8",
      closeLoop: true,
      dots: morningGloryDots,
      svgContent: `
      <defs>
        <radialGradient id="mgGrad" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#c4a6ff"/>
          <stop offset="100%" stop-color="#6848d6"/>
        </radialGradient>
      </defs>
      ${bgCircle("#eaf5ff", 0.78)}
      <path d="${smoothPath(mgStem, false)}" fill="none" stroke="#489e48" stroke-width="11" stroke-linecap="round"/>
      <path d="${smoothPath(mgVineL, false)}" fill="none" stroke="#58b858" stroke-width="6" stroke-linecap="round"/>
      <path d="${smoothPath(mgLeafL, true)}" fill="#64c25e" stroke="#286e2a" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(mgLeafR, true)}" fill="#64c25e" stroke="#286e2a" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(mgBud, true)}" fill="#9475e8" stroke="#452b8c" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(mgPetal, true)}" fill="url(#mgGrad)" stroke="#3e2685" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(mgStar, true)}" fill="#ffffff" stroke="#8568d6" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="300" cy="244" r="14" fill="#ffe052" stroke="#9e6c0b" stroke-width="3.5"/>
    `
    },
    {
      id: "mt_fuji",
      title: "あさやけのふじさん",
      subtitle: "まっしろな ゆきぼうしの おおきな おやま",
      category: "nature",
      difficulty: difficultyFromCount(mtFujiDots.length),
      inkColor: "#2c5ca8",
      accentColor: "#ff705c",
      spineColor: "#2c5ca8",
      closeLoop: true,
      dots: mtFujiDots,
      svgContent: `
      <defs>
        <linearGradient id="fujiGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#689ce8"/>
          <stop offset="100%" stop-color="#3662b5"/>
        </linearGradient>
      </defs>
      ${bgCircle("#ffe8dc", 0.78)}
      <path d="${polyPath(fujiRay1, false)}" stroke="#ff9a38" stroke-width="7" stroke-linecap="round"/>
      <path d="${polyPath(fujiRay2, false)}" stroke="#ff9a38" stroke-width="7" stroke-linecap="round"/>
      <path d="${polyPath(fujiRay3, false)}" stroke="#ff9a38" stroke-width="7" stroke-linecap="round"/>
      <path d="${smoothPath(fujiSun, false)} Z" fill="#ff7052" stroke="#b5331c" stroke-width="5"/>
      <path d="${smoothPath(fujiMount, true)}" fill="url(#fujiGrad)" stroke="#1e3c78" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 248 206 L 352 206 L 382 266 L 338 286 L 300 262 L 262 286 L 218 266 Z" fill="#ffffff" stroke="#5b7ea8" stroke-width="4" stroke-linejoin="round"/>
      <path d="${smoothPath(fujiCloudL, true)}" fill="#ffffff" stroke="#8fa8c4" stroke-width="4"/>
      <path d="${smoothPath(fujiCloudR, true)}" fill="#ffffff" stroke="#8fa8c4" stroke-width="4"/>
      <path d="${polyPath(fujiTreeL, true)}" fill="#489e52" stroke="#1e5c26" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(fujiTreeR, true)}" fill="#489e52" stroke="#1e5c26" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(fujiLake, false)} L 496 520 L 104 520 Z" fill="#7ec8f5" stroke="#2c6ea8" stroke-width="4.5" stroke-linejoin="round"/>
    `
    },
    {
      id: "meteor_night",
      title: "ながれぼしのよる",
      subtitle: "ねがいごとを かなえる きらきら ながれぼし",
      category: "nature",
      difficulty: difficultyFromCount(meteorNightDots.length),
      inkColor: "#3a3885",
      accentColor: "#ffd84d",
      spineColor: "#3a3885",
      closeLoop: true,
      dots: meteorNightDots,
      svgContent: `
      ${bgCircle("#2e3366", 0.88)}
      <path d="${smoothPath(metTailTop, false)}" fill="none" stroke="#ffe478" stroke-width="11" stroke-linecap="round"/>
      <path d="${smoothPath(metTailMid, false)}" fill="none" stroke="#ff9ec2" stroke-width="11" stroke-linecap="round"/>
      <path d="${smoothPath(metTailBot, false)}" fill="none" stroke="#78d8ff" stroke-width="11" stroke-linecap="round"/>
      <path d="${polyPath(metStar, true)}" fill="#ffe04d" stroke="#b57a0b" stroke-width="5.5" stroke-linejoin="round"/>
      ${cuteEye(192, 218, 8)}
      ${cuteEye(232, 218, 8)}
      ${blush(178, 238, 10, 5.5)}
      ${blush(246, 238, 10, 5.5)}
      <path d="M 200 240 Q 212 252 224 240" fill="none" stroke="#8c5408" stroke-width="3.8" stroke-linecap="round"/>
      <path d="${polyPath(metMini1, true)}" fill="#fff29e" stroke="#b58414" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="${polyPath(metMini2, true)}" fill="#fff29e" stroke="#b58414" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="${smoothPath(metHillL, false)} Z" fill="#46588c" stroke="#242e52" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(metHillR, false)} Z" fill="#546aa6" stroke="#242e52" stroke-width="5" stroke-linejoin="round"/>
    `
    }
  ];

  // src/puzzles/seaBugs.ts
  var whaleBody = [
    [124, 344],
    // snout front
    [136, 272],
    // forehead
    [208, 224],
    // crown
    [306, 220],
    // back top
    [392, 256],
    // back slope
    [448, 304],
    // tail peduncle top
    [488, 246],
    // upper fluke tip
    [526, 266],
    // upper fluke outer
    [486, 326],
    // fluke notch
    [528, 376],
    // lower fluke outer
    [482, 396],
    // lower fluke tip
    [432, 356],
    // tail peduncle bottom
    [348, 398],
    // lower belly right
    [234, 404],
    // lower belly mid
    [154, 384]
    // chin
  ];
  var whaleBelly = quadPts([154, 372], [248, 340], [344, 388], 4);
  var whaleFin = [
    [272, 360],
    [254, 434],
    [302, 424],
    [314, 368]
  ];
  var whaleSpoutL = quadPts([260, 212], [244, 146], [202, 138], 3);
  var whaleSpoutR = quadPts([278, 212], [296, 142], [340, 136], 3);
  var whaleSmile = quadPts([132, 348], [168, 362], [204, 340], 3);
  var whaleDots = combineStrokes([
    { pts: whaleBody, closeLoop: true, labelOffset: 22, partName: "からだ" },
    { pts: whaleBelly, closeLoop: false, labelOffset: 18, partName: "おなかのライン" },
    { pts: whaleFin, closeLoop: true, labelOffset: 18, partName: "むなびれ" },
    { pts: whaleSmile, closeLoop: false, labelOffset: 18, partName: "にっこりくち" },
    { pts: whaleSpoutL, closeLoop: false, labelOffset: 18, partName: "ひだりのしおふき" },
    { pts: whaleSpoutR, closeLoop: false, labelOffset: 18, partName: "みぎのしおふき" }
  ]);
  var ladybugShell = [
    [300, 198],
    [392, 224],
    [432, 304],
    [410, 396],
    [346, 444],
    [254, 444],
    [190, 396],
    [168, 304],
    [208, 224]
  ];
  var ladybugHead = [
    [234, 212],
    [252, 152],
    [300, 134],
    [348, 152],
    [366, 212]
  ];
  var ladybugSplit = [
    [300, 204],
    [300, 322],
    [300, 442]
  ];
  var ladybugAntL = quadPts([266, 146], [234, 108], [198, 114], 3);
  var ladybugAntR = quadPts([334, 146], [366, 108], [402, 114], 3);
  var ladybugSpotL = circlePts(234, 316, 26, 26, 4, -45);
  var ladybugSpotR = circlePts(366, 316, 26, 26, 4, -45);
  var ladybugDots = combineStrokes([
    { pts: ladybugShell, closeLoop: true, labelOffset: 22, partName: "あかいはね" },
    { pts: ladybugHead, closeLoop: false, labelOffset: 20, partName: "あたま" },
    { pts: ladybugSplit, closeLoop: false, labelOffset: 18, partName: "まんなかのせん" },
    { pts: ladybugAntL, closeLoop: false, labelOffset: 18, partName: "ひだりのしょっかく" },
    { pts: ladybugAntR, closeLoop: false, labelOffset: 18, partName: "みぎのしょっかく" },
    { pts: ladybugSpotL, closeLoop: true, labelOffset: 17, partName: "ひだりのもよう" },
    { pts: ladybugSpotR, closeLoop: true, labelOffset: 17, partName: "みぎのもよう" }
  ]);
  var bflyBody = [
    [300, 186],
    [316, 232],
    [314, 318],
    [300, 424],
    [286, 318],
    [284, 232]
  ];
  var bflyUpperL = [
    [284, 238],
    [218, 152],
    [124, 148],
    [98, 224],
    [148, 294],
    [282, 292]
  ];
  var bflyUpperR = [
    [316, 238],
    [382, 152],
    [476, 148],
    [502, 224],
    [452, 294],
    [318, 292]
  ];
  var bflyLowerL = [
    [282, 304],
    [158, 318],
    [136, 404],
    [196, 456],
    [258, 412],
    [286, 356]
  ];
  var bflyLowerR = [
    [318, 304],
    [442, 318],
    [464, 404],
    [404, 456],
    [342, 412],
    [314, 356]
  ];
  var bflySpotL = circlePts(186, 224, 30, 26, 4, -45);
  var bflySpotR = circlePts(414, 224, 30, 26, 4, -45);
  var bflyAnts = [
    [244, 126],
    [276, 152],
    [292, 188],
    [308, 188],
    [324, 152],
    [356, 126]
  ];
  var butterflyDots = combineStrokes([
    { pts: bflyBody, closeLoop: true, labelOffset: 19, partName: "からだ" },
    { pts: bflyUpperL, closeLoop: false, labelOffset: 22, partName: "ひだりのうえはね" },
    { pts: bflyUpperR, closeLoop: false, labelOffset: 22, partName: "みぎのうえはね" },
    { pts: bflyLowerL, closeLoop: false, labelOffset: 22, partName: "ひだりのしたはね" },
    { pts: bflyLowerR, closeLoop: false, labelOffset: 22, partName: "みぎのしたはね" },
    { pts: bflySpotL, closeLoop: true, labelOffset: 17, partName: "ひだりのはねもよう" },
    { pts: bflySpotR, closeLoop: true, labelOffset: 17, partName: "みぎのはねもよう" },
    { pts: bflyAnts, closeLoop: false, labelOffset: 18, partName: "しょっかく" }
  ]);
  var turtleShell = [
    [292, 188],
    [378, 206],
    [434, 268],
    [444, 344],
    [390, 396],
    [298, 408],
    [208, 394],
    [158, 340],
    [172, 262],
    [222, 206]
  ];
  var turtleHead = [
    [168, 294],
    [104, 274],
    [82, 314],
    [104, 356],
    [162, 346]
  ];
  var turtleFlipperFront = [
    [218, 388],
    [172, 466],
    [228, 492],
    [276, 444],
    [278, 402]
  ];
  var turtleFlipperBack = [
    [386, 392],
    [428, 464],
    [474, 448],
    [456, 392],
    [430, 368]
  ];
  var turtleTopFlipper = [
    [234, 204],
    [196, 134],
    [254, 126],
    [294, 186]
  ];
  var turtleHexCenter = circlePts(300, 298, 56, 48, 6, 0);
  var turtleSpokes = [
    [222, 246],
    [244, 298],
    [228, 356]
  ];
  var turtleSpokesR = [
    [378, 246],
    [356, 298],
    [374, 356]
  ];
  var turtleBubbles = [
    [120, 224],
    [144, 178],
    [118, 132]
  ];
  var turtleDots = combineStrokes([
    { pts: turtleShell, closeLoop: true, labelOffset: 22, partName: "こうら" },
    { pts: turtleHead, closeLoop: false, labelOffset: 20, partName: "あたま" },
    { pts: turtleFlipperFront, closeLoop: false, labelOffset: 20, partName: "まえのひれ" },
    { pts: turtleFlipperBack, closeLoop: false, labelOffset: 20, partName: "うしろのひれ" },
    { pts: turtleTopFlipper, closeLoop: false, labelOffset: 19, partName: "むこうのひれ" },
    { pts: turtleHexCenter, closeLoop: true, labelOffset: 17, partName: "こうらのもよう" },
    { pts: turtleSpokes, closeLoop: false, labelOffset: 17, partName: "ひだりのうろこ" },
    { pts: turtleSpokesR, closeLoop: false, labelOffset: 17, partName: "みぎのうろこ" },
    { pts: turtleBubbles, closeLoop: false, labelOffset: 18, partName: "ぷくぷくあわ" }
  ]);
  var goldfishOutline = [
    [104, 304],
    [146, 244],
    [234, 212],
    [272, 152],
    [346, 174],
    [356, 236],
    [416, 266],
    [496, 184],
    [514, 256],
    [468, 304],
    [514, 356],
    [492, 424],
    [412, 344],
    [346, 386],
    [244, 396],
    [156, 366]
  ];
  var goldfishDots = combineStrokes([
    { pts: goldfishOutline, closeLoop: true, labelOffset: 22, partName: "キンギョのシルエット" }
  ]);
  var starfishOutline = [
    [300, 102],
    [344, 216],
    [468, 224],
    [376, 306],
    [412, 428],
    [300, 366],
    [188, 428],
    [224, 306],
    [132, 224],
    [256, 216]
  ];
  var starfishBubbles = [
    [478, 148],
    [504, 112],
    [124, 152],
    [96, 118]
  ];
  var starfishDots = combineStrokes([
    { pts: starfishOutline, closeLoop: true, labelOffset: 22, partName: "ヒトデのからだ" },
    { pts: starfishBubbles, closeLoop: false, labelOffset: 18, partName: "ぷくぷくあわ" }
  ]);
  var octoHead = [
    [196, 286],
    [188, 206],
    [234, 136],
    [300, 114],
    [366, 136],
    [412, 206],
    [404, 286]
  ];
  var octoLeg1 = [
    [196, 294],
    [124, 336],
    [98, 412],
    [148, 434],
    [212, 366]
  ];
  var octoLeg2 = [
    [234, 344],
    [208, 444],
    [256, 488],
    [284, 412]
  ];
  var octoLeg3 = [
    [316, 412],
    [344, 488],
    [392, 444],
    [366, 344]
  ];
  var octoLeg4 = [
    [388, 366],
    [452, 434],
    [502, 412],
    [476, 336],
    [404, 294]
  ];
  var octoMouth = circlePts(300, 276, 22, 18, 4, -45);
  var octoBand = quadPts([202, 174], [300, 154], [398, 174], 4);
  var octopusDots = combineStrokes([
    { pts: octoHead, closeLoop: false, labelOffset: 22, partName: "まるいあたま" },
    { pts: octoLeg1, closeLoop: false, labelOffset: 20, partName: "ひだりのあし" },
    { pts: octoLeg2, closeLoop: false, labelOffset: 19, partName: "まんなかひだりのあし" },
    { pts: octoLeg3, closeLoop: false, labelOffset: 19, partName: "まんなかみぎのあし" },
    { pts: octoLeg4, closeLoop: false, labelOffset: 20, partName: "みぎのあし" },
    { pts: octoMouth, closeLoop: true, labelOffset: 16, partName: "ちゅーのおくち" },
    { pts: octoBand, closeLoop: false, labelOffset: 18, partName: "はちまき" }
  ]);
  var crabShell = [
    [300, 224],
    [398, 248],
    [434, 326],
    [396, 404],
    [300, 424],
    [204, 404],
    [166, 326],
    [202, 248]
  ];
  var crabClawL = [
    [184, 256],
    [118, 214],
    [102, 146],
    [148, 174],
    [172, 134],
    [196, 198]
  ];
  var crabClawR = [
    [416, 256],
    [482, 214],
    [498, 146],
    [452, 174],
    [428, 134],
    [404, 198]
  ];
  var crabLegsL = [
    [162, 344],
    [104, 376],
    [174, 396],
    [116, 444]
  ];
  var crabLegsR = [
    [438, 344],
    [496, 376],
    [426, 396],
    [484, 444]
  ];
  var crabEyeL = [
    [254, 224],
    [244, 168]
  ];
  var crabEyeR = [
    [346, 224],
    [356, 168]
  ];
  var crabSmile = quadPts([258, 344], [300, 374], [342, 344], 3);
  var crabDots = combineStrokes([
    { pts: crabShell, closeLoop: true, labelOffset: 21, partName: "まっかなこうら" },
    { pts: crabClawL, closeLoop: false, labelOffset: 20, partName: "ひだりのハサミ" },
    { pts: crabClawR, closeLoop: false, labelOffset: 20, partName: "みぎのハサミ" },
    { pts: crabLegsL, closeLoop: false, labelOffset: 19, partName: "ひだりのあし" },
    { pts: crabLegsR, closeLoop: false, labelOffset: 19, partName: "みぎのあし" },
    { pts: crabEyeL, closeLoop: false, labelOffset: 17, partName: "ひだりのおめめ" },
    { pts: crabEyeR, closeLoop: false, labelOffset: 17, partName: "みぎのおめめ" },
    { pts: crabSmile, closeLoop: false, labelOffset: 16, partName: "にっこりくち" }
  ]);
  var dolpBody = [
    [104, 286],
    [148, 256],
    [178, 198],
    [254, 152],
    [346, 158],
    [424, 214],
    [462, 304],
    [514, 316],
    [496, 366],
    [446, 356],
    [434, 412],
    [392, 378],
    [392, 304],
    [346, 248],
    [264, 242],
    [196, 282],
    [136, 304]
  ];
  var dolpDorsal = [
    [292, 152],
    [346, 98],
    [358, 162]
  ];
  var dolpFin = [
    [256, 246],
    [234, 316],
    [288, 294],
    [304, 248]
  ];
  var dolpBelly = quadPts([188, 274], [286, 212], [388, 284], 5);
  var dolpWave1 = [
    [84, 444],
    [156, 418],
    [228, 448],
    [300, 418],
    [372, 448],
    [444, 418],
    [516, 444]
  ];
  var dolpWave2 = [
    [124, 492],
    [212, 474],
    [300, 496],
    [388, 474],
    [476, 492]
  ];
  var dolpDrops = [
    [196, 126],
    [234, 98],
    [434, 156],
    [468, 194]
  ];
  var dolphinDots = combineStrokes([
    { pts: dolpBody, count: 20, smooth: true, closeLoop: true, labelOffset: 22, partName: "イルカのからだ" },
    { pts: dolpDorsal, closeLoop: false, labelOffset: 19, partName: "せびれ" },
    { pts: dolpFin, closeLoop: false, labelOffset: 18, partName: "むなびれ" },
    { pts: dolpBelly, closeLoop: false, labelOffset: 16, partName: "おなかのライン" },
    { pts: dolpWave1, closeLoop: false, labelOffset: 19, partName: "おおきななみ" },
    { pts: dolpWave2, closeLoop: false, labelOffset: 18, partName: "キラキラなみ" },
    { pts: dolpDrops, closeLoop: false, labelOffset: 18, partName: "みずしぶき" }
  ]);
  var beetleShell = [
    [226, 268],
    [374, 268],
    [404, 344],
    [382, 434],
    [300, 476],
    [218, 434],
    [196, 344]
  ];
  var beetleThorax = [
    [234, 264],
    [244, 196],
    [300, 178],
    [356, 196],
    [366, 264]
  ];
  var beetleHorn = [
    [284, 182],
    [276, 126],
    [236, 94],
    [264, 82],
    [300, 112],
    [336, 82],
    [364, 94],
    [324, 126],
    [316, 182]
  ];
  var beetleSplit = [
    [300, 272],
    [300, 340],
    [300, 408],
    [300, 472]
  ];
  var beetleLegL1 = [
    [234, 232],
    [152, 198],
    [118, 152]
  ];
  var beetleLegR1 = [
    [366, 232],
    [448, 198],
    [482, 152]
  ];
  var beetleLegL2 = [
    [198, 326],
    [124, 316],
    [98, 356]
  ];
  var beetleLegR2 = [
    [402, 326],
    [476, 316],
    [502, 356]
  ];
  var beetleLegL3 = [
    [214, 412],
    [148, 444],
    [132, 492]
  ];
  var beetleLegR3 = [
    [386, 412],
    [452, 444],
    [468, 492]
  ];
  var beetleDots = combineStrokes([
    { pts: beetleShell, count: 12, smooth: true, closeLoop: true, labelOffset: 21, partName: "かたいはね" },
    { pts: beetleThorax, count: 6, smooth: true, closeLoop: false, labelOffset: 19, partName: "むねとあたま" },
    { pts: beetleHorn, closeLoop: false, labelOffset: 19, partName: "かっこいいツノ" },
    { pts: beetleSplit, closeLoop: false, labelOffset: 17, partName: "まんなかのせん" },
    { pts: beetleLegL1, closeLoop: false, labelOffset: 18, partName: "ひだりまえあし" },
    { pts: beetleLegR1, closeLoop: false, labelOffset: 18, partName: "みぎまえあし" },
    { pts: beetleLegL2, closeLoop: false, labelOffset: 18, partName: "ひだりなかあし" },
    { pts: beetleLegR2, closeLoop: false, labelOffset: 18, partName: "みぎなかあし" },
    { pts: beetleLegL3, closeLoop: false, labelOffset: 18, partName: "ひだりうしろあし" },
    { pts: beetleLegR3, closeLoop: false, labelOffset: 18, partName: "みぎうしろあし" }
  ]);
  var SEA_BUG_PUZZLES = [
    {
      id: "whale",
      title: "ほしぞらのクジラ",
      subtitle: "うみと ほしぞらを およぐ やさしいクジラ",
      category: "sea_bugs",
      difficulty: difficultyFromCount(whaleDots.length),
      inkColor: "#2a5f9e",
      accentColor: "#58b4e6",
      spineColor: "#2c5c8f",
      closeLoop: true,
      dots: whaleDots,
      svgContent: `
      <defs>
        <linearGradient id="whaleBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#dff2ff"/>
          <stop offset="100%" stop-color="#bde0fa"/>
        </linearGradient>
        <linearGradient id="whaleGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#69b8eb"/>
          <stop offset="55%" stop-color="#3a86c9"/>
          <stop offset="100%" stop-color="#275c96"/>
        </linearGradient>
      </defs>
      ${bgCircle("url(#whaleBg)", 0.72)}
      ${decoStar(112, 168, 12, "#ffd454")}
      ${decoStar(470, 154, 14, "#ffd454")}
      ${decoStar(422, 198, 8, "#ffe794")}
      <path d="M 80 444 Q 150 422 220 444 T 360 444 T 520 444" fill="none" stroke="#7ec0eb" stroke-width="6" stroke-linecap="round" opacity="0.65"/>
      <path d="${smoothPath(whaleSpoutL, false)}" fill="none" stroke="#62c4f5" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(whaleSpoutR, false)}" fill="none" stroke="#62c4f5" stroke-width="8" stroke-linecap="round"/>
      <circle cx="192" cy="134" r="7" fill="#8fd8ff"/>
      <circle cx="350" cy="132" r="7" fill="#8fd8ff"/>
      <path d="${smoothPath(whaleBody, true)}" fill="url(#whaleGrad)" stroke="#1e4473" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(whaleBelly, false)} L 348 398 Q 242 408 154 384 Z" fill="#e9f6ff" opacity="0.92"/>
      <path d="${smoothPath(whaleBelly, false)}" fill="none" stroke="#2c5c8f" stroke-width="4" stroke-linecap="round"/>
      <line x1="204" y1="364" x2="196" y2="394" stroke="#9fc9e8" stroke-width="3" stroke-linecap="round"/>
      <line x1="242" y1="360" x2="236" y2="398" stroke="#9fc9e8" stroke-width="3" stroke-linecap="round"/>
      <line x1="280" y1="364" x2="276" y2="398" stroke="#9fc9e8" stroke-width="3" stroke-linecap="round"/>
      <path d="${smoothPath(whaleFin, true)}" fill="#3275b5" stroke="#1e4473" stroke-width="5" stroke-linejoin="round"/>
      ${cuteEye(192, 304, 10)}
      ${blush(212, 326, 13, 7)}
      <path d="${smoothPath(whaleSmile, false)}" fill="none" stroke="#1e4473" stroke-width="4.5" stroke-linecap="round"/>
    `
    },
    {
      id: "ladybug",
      title: "てんとうむしのおさんぽ",
      subtitle: "みずたまもようの あかいはね",
      category: "sea_bugs",
      difficulty: difficultyFromCount(ladybugDots.length),
      inkColor: "#b83232",
      accentColor: "#5ea856",
      spineColor: "#b53a3a",
      closeLoop: true,
      dots: ladybugDots,
      svgContent: `
      <defs>
        <radialGradient id="ladyRed" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#ff6b6b"/>
          <stop offset="65%" stop-color="#e33636"/>
          <stop offset="100%" stop-color="#b52020"/>
        </radialGradient>
      </defs>
      ${bgCircle("#e6f7dc", 0.72)}
      <ellipse cx="300" cy="454" rx="180" ry="44" fill="#9cd47d" opacity="0.55"/>
      <path d="M 164 274 L 128 248 M 156 332 L 116 332 M 176 388 L 138 416" stroke="#2c2436" stroke-width="6" stroke-linecap="round"/>
      <path d="M 436 274 L 472 248 M 444 332 L 484 332 M 424 388 L 462 416" stroke="#2c2436" stroke-width="6" stroke-linecap="round"/>
      <path d="${smoothPath(ladybugAntL, false)}" fill="none" stroke="#2c2436" stroke-width="5" stroke-linecap="round"/>
      <path d="${smoothPath(ladybugAntR, false)}" fill="none" stroke="#2c2436" stroke-width="5" stroke-linecap="round"/>
      <circle cx="198" cy="114" r="7" fill="#2c2436"/>
      <circle cx="402" cy="114" r="7" fill="#2c2436"/>
      <path d="${smoothPath(ladybugHead, false)} Z" fill="#32283d" stroke="#201929" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(ladybugShell, true)}" fill="url(#ladyRed)" stroke="#5c1515" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(ladybugSplit, false)}" fill="none" stroke="#2c2436" stroke-width="5.5" stroke-linecap="round"/>
      <path d="${smoothPath(ladybugSpotL, true)}" fill="#2c2436"/>
      <path d="${smoothPath(ladybugSpotR, true)}" fill="#2c2436"/>
      <circle cx="246" cy="388" r="17" fill="#2c2436"/>
      <circle cx="354" cy="388" r="17" fill="#2c2436"/>
      <circle cx="256" cy="248" r="14" fill="#2c2436"/>
      <circle cx="344" cy="248" r="14" fill="#2c2436"/>
      <circle cx="272" cy="176" r="8" fill="#ffffff"/>
      <circle cx="328" cy="176" r="8" fill="#ffffff"/>
      <circle cx="274" cy="176" r="4" fill="#201929"/>
      <circle cx="326" cy="176" r="4" fill="#201929"/>
      ${blush(256, 194, 9, 5)}
      ${blush(344, 194, 9, 5)}
      <path d="M 288 190 Q 300 202 312 190" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
    `
    },
    {
      id: "butterfly",
      title: "にじいろアゲハチョウ",
      subtitle: "おはなばたけを ひらひら まいあがる",
      category: "sea_bugs",
      difficulty: difficultyFromCount(butterflyDots.length),
      inkColor: "#7b43a8",
      accentColor: "#f29bc4",
      spineColor: "#7c459e",
      closeLoop: true,
      dots: butterflyDots,
      svgContent: `
      <defs>
        <linearGradient id="bflyWingTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffd56b"/>
          <stop offset="50%" stop-color="#ff8fb1"/>
          <stop offset="100%" stop-color="#a178e8"/>
        </linearGradient>
        <linearGradient id="bflyWingBot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#7cd4f5"/>
          <stop offset="100%" stop-color="#b58cf2"/>
        </linearGradient>
      </defs>
      ${bgCircle("#f5eaff", 0.7)}
      ${decoStar(118, 126, 10, "#ffd454")}
      ${decoStar(486, 134, 11, "#ffd454")}
      ${decoStar(482, 444, 9, "#ff9ec2")}
      <path d="${smoothPath(bflyUpperL, true)}" fill="url(#bflyWingTop)" stroke="#5b2d82" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(bflyUpperR, true)}" fill="url(#bflyWingTop)" stroke="#5b2d82" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(bflyLowerL, true)}" fill="url(#bflyWingBot)" stroke="#5b2d82" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(bflyLowerR, true)}" fill="url(#bflyWingBot)" stroke="#5b2d82" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(bflySpotL, true)}" fill="#fff5b8" stroke="#5b2d82" stroke-width="4"/>
      <path d="${smoothPath(bflySpotR, true)}" fill="#fff5b8" stroke="#5b2d82" stroke-width="4"/>
      <circle cx="186" cy="224" r="12" fill="#ff7aa8"/>
      <circle cx="414" cy="224" r="12" fill="#ff7aa8"/>
      <circle cx="204" cy="382" r="20" fill="#fff5b8" opacity="0.88"/>
      <circle cx="396" cy="382" r="20" fill="#fff5b8" opacity="0.88"/>
      <path d="${smoothPath(bflyAnts.slice(0, 3), false)}" fill="none" stroke="#47285e" stroke-width="4.5" stroke-linecap="round"/>
      <path d="${smoothPath(bflyAnts.slice(3, 6), false)}" fill="none" stroke="#47285e" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="244" cy="126" r="6" fill="#ffd454" stroke="#47285e" stroke-width="3"/>
      <circle cx="356" cy="126" r="6" fill="#ffd454" stroke="#47285e" stroke-width="3"/>
      <path d="${smoothPath(bflyBody, true)}" fill="#52336b" stroke="#321d45" stroke-width="5"/>
      <circle cx="293" cy="204" r="3.5" fill="#ffffff"/>
      <circle cx="307" cy="204" r="3.5" fill="#ffffff"/>
    `
    },
    {
      id: "turtle",
      title: "さんごのウミガメ",
      subtitle: "あおい うみを ゆったり たびする カメさん",
      category: "sea_bugs",
      difficulty: difficultyFromCount(turtleDots.length),
      inkColor: "#1f7a68",
      accentColor: "#66ccaa",
      spineColor: "#257363",
      closeLoop: true,
      dots: turtleDots,
      svgContent: `
      <defs>
        <radialGradient id="turtleShellGrad" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#76d69a"/>
          <stop offset="65%" stop-color="#359c6c"/>
          <stop offset="100%" stop-color="#1e6b4c"/>
        </radialGradient>
      </defs>
      ${bgCircle("#daf6f5", 0.72)}
      <path d="${smoothPath(turtleTopFlipper, true)}" fill="#5eb883" stroke="#1b5943" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(turtleFlipperBack, true)}" fill="#5eb883" stroke="#1b5943" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(turtleHead, true)}" fill="#7cd49c" stroke="#1b5943" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(turtleShell, true)}" fill="url(#turtleShellGrad)" stroke="#174d3a" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(turtleHexCenter, true)}" fill="#98e6ad" stroke="#1b5943" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(turtleSpokes, false)}" fill="none" stroke="#1b5943" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(turtleSpokesR, false)}" fill="none" stroke="#1b5943" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="300" y1="250" x2="296" y2="190" stroke="#1b5943" stroke-width="3.5"/>
      <line x1="300" y1="346" x2="298" y2="406" stroke="#1b5943" stroke-width="3.5"/>
      <path d="${smoothPath(turtleFlipperFront, true)}" fill="#7cd49c" stroke="#1b5943" stroke-width="5" stroke-linejoin="round"/>
      ${cuteEye(118, 308, 8.5)}
      ${blush(130, 330, 10, 6)}
      <path d="M 96 336 Q 116 346 134 336" fill="none" stroke="#1b5943" stroke-width="3.8" stroke-linecap="round"/>
      <circle cx="120" cy="224" r="11" fill="#ffffff" stroke="#58b8d9" stroke-width="3.5" opacity="0.85"/>
      <circle cx="144" cy="178" r="14" fill="#ffffff" stroke="#58b8d9" stroke-width="3.5" opacity="0.85"/>
      <circle cx="118" cy="132" r="9" fill="#ffffff" stroke="#58b8d9" stroke-width="3.5" opacity="0.85"/>
    `
    },
    {
      id: "goldfish",
      title: "ひらひらキンギョ",
      subtitle: "おまつりの きれいな キンギョさん",
      category: "sea_bugs",
      difficulty: difficultyFromCount(goldfishDots.length),
      inkColor: "#d44235",
      accentColor: "#ff9452",
      spineColor: "#d44235",
      closeLoop: true,
      dots: goldfishDots,
      svgContent: `
      <defs>
        <linearGradient id="goldfishGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ff8552"/>
          <stop offset="60%" stop-color="#f04a3a"/>
          <stop offset="100%" stop-color="#ffaa70"/>
        </linearGradient>
      </defs>
      ${bgCircle("#dff6ff", 0.76)}
      <circle cx="116" cy="216" r="10" fill="#ffffff" stroke="#62bce3" stroke-width="3"/>
      <circle cx="136" cy="174" r="14" fill="#ffffff" stroke="#62bce3" stroke-width="3"/>
      <path d="${smoothPath(goldfishOutline, true)}" fill="url(#goldfishGrad)" stroke="#8c2319" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 248 256 Q 268 304 248 352 M 292 248 Q 312 304 292 360" fill="none" stroke="#ffd2a6" stroke-width="4.5" stroke-linecap="round"/>
      ${cuteEye(184, 286, 11)}
      ${blush(206, 316, 12, 6.5)}
      <path d="M 124 322 Q 144 334 162 322" fill="none" stroke="#8c2319" stroke-width="4" stroke-linecap="round"/>
    `
    },
    {
      id: "starfish",
      title: "うみのヒトデ",
      subtitle: "すなはまで みつけた おほしさま",
      category: "sea_bugs",
      difficulty: difficultyFromCount(starfishDots.length),
      inkColor: "#d96b38",
      accentColor: "#ffb852",
      spineColor: "#d96b38",
      closeLoop: true,
      dots: starfishDots,
      svgContent: `
      <defs>
        <radialGradient id="starfishGrad" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#ffba6b"/>
          <stop offset="100%" stop-color="#eb6d3d"/>
        </radialGradient>
      </defs>
      ${bgCircle("#dcf5ff", 0.76)}
      <ellipse cx="300" cy="466" rx="188" ry="32" fill="#f7e3b2" opacity="0.72"/>
      <circle cx="478" cy="148" r="12" fill="#ffffff" stroke="#5cbbe3" stroke-width="3.5"/>
      <circle cx="504" cy="112" r="9" fill="#ffffff" stroke="#5cbbe3" stroke-width="3"/>
      <circle cx="124" cy="152" r="11" fill="#ffffff" stroke="#5cbbe3" stroke-width="3.5"/>
      <circle cx="96" cy="118" r="8" fill="#ffffff" stroke="#5cbbe3" stroke-width="3"/>
      <path d="${smoothPath(starfishOutline, true)}" fill="url(#starfishGrad)" stroke="#943919" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="300" cy="162" r="8" fill="#ffe29e"/>
      <circle cx="404" cy="248" r="8" fill="#ffe29e"/>
      <circle cx="366" cy="368" r="8" fill="#ffe29e"/>
      <circle cx="234" cy="368" r="8" fill="#ffe29e"/>
      <circle cx="196" cy="248" r="8" fill="#ffe29e"/>
      ${cuteEye(272, 272, 9.5)}
      ${cuteEye(328, 272, 9.5)}
      ${blush(254, 294, 11, 6)}
      ${blush(346, 294, 11, 6)}
      <path d="M 284 300 Q 300 314 316 300" fill="none" stroke="#7d2e12" stroke-width="4" stroke-linecap="round"/>
    `
    },
    {
      id: "octopus",
      title: "くねくねタコさん",
      subtitle: "あしが ゆらゆら うみの にんきもの",
      category: "sea_bugs",
      difficulty: difficultyFromCount(octopusDots.length),
      inkColor: "#c93a54",
      accentColor: "#ff8599",
      spineColor: "#c93a54",
      closeLoop: true,
      dots: octopusDots,
      svgContent: `
      <defs>
        <radialGradient id="octoGrad" cx="42%" cy="34%" r="68%">
          <stop offset="0%" stop-color="#ff8a9b"/>
          <stop offset="100%" stop-color="#e33e59"/>
        </radialGradient>
      </defs>
      ${bgCircle("#dff5ff", 0.76)}
      <path d="${smoothPath(octoLeg1, true)}" fill="url(#octoGrad)" stroke="#851c31" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(octoLeg2, true)}" fill="url(#octoGrad)" stroke="#851c31" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(octoLeg3, true)}" fill="url(#octoGrad)" stroke="#851c31" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(octoLeg4, true)}" fill="url(#octoGrad)" stroke="#851c31" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(octoHead, true)}" fill="url(#octoGrad)" stroke="#851c31" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(octoBand, false)}" fill="none" stroke="#fffaf0" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(octoBand, false)}" fill="none" stroke="#3666b5" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 10"/>
      ${cuteEye(254, 232, 10.5)}
      ${cuteEye(346, 232, 10.5)}
      ${blush(234, 258, 12, 6.5)}
      ${blush(366, 258, 12, 6.5)}
      <path d="${smoothPath(octoMouth, true)}" fill="#ffbfd0" stroke="#851c31" stroke-width="4.5"/>
    `
    },
    {
      id: "crab",
      title: "ちょきちょきカニさん",
      subtitle: "おおきな ハサミで よこあるき",
      category: "sea_bugs",
      difficulty: difficultyFromCount(crabDots.length),
      inkColor: "#c9382e",
      accentColor: "#ff7d5c",
      spineColor: "#c9382e",
      closeLoop: true,
      dots: crabDots,
      svgContent: `
      ${bgCircle("#e3f6ff", 0.76)}
      <ellipse cx="300" cy="466" rx="200" ry="30" fill="#f7e2b2" opacity="0.72"/>
      <path d="${polyPath(crabLegsL, false)}" fill="none" stroke="#b52d24" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(crabLegsR, false)}" fill="none" stroke="#b52d24" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(crabClawL, true)}" fill="#f04a3a" stroke="#7d1c15" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(crabClawR, true)}" fill="#f04a3a" stroke="#7d1c15" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(crabEyeL, false)}" stroke="#7d1c15" stroke-width="8" stroke-linecap="round"/>
      <path d="${polyPath(crabEyeR, false)}" stroke="#7d1c15" stroke-width="8" stroke-linecap="round"/>
      <circle cx="244" cy="168" r="22" fill="#ffffff" stroke="#7d1c15" stroke-width="4.5"/>
      <circle cx="356" cy="168" r="22" fill="#ffffff" stroke="#7d1c15" stroke-width="4.5"/>
      ${cuteEye(244, 168, 10)}
      ${cuteEye(356, 168, 10)}
      <path d="${smoothPath(crabShell, true)}" fill="#f04a3a" stroke="#7d1c15" stroke-width="5.5" stroke-linejoin="round"/>
      ${blush(232, 326, 14, 8)}
      ${blush(368, 326, 14, 8)}
      <path d="${smoothPath(crabSmile, false)}" fill="none" stroke="#7d1c15" stroke-width="4.5" stroke-linecap="round"/>
    `
    },
    {
      id: "dolphin",
      title: "ジャンプするイルカ",
      subtitle: "なみを とびこえる げんきな イルカ",
      category: "sea_bugs",
      difficulty: difficultyFromCount(dolphinDots.length),
      inkColor: "#2473b8",
      accentColor: "#75d4ff",
      spineColor: "#2473b8",
      closeLoop: true,
      dots: dolphinDots,
      svgContent: `
      <defs>
        <linearGradient id="dolpGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#80d0ff"/>
          <stop offset="100%" stop-color="#3582c9"/>
        </linearGradient>
      </defs>
      ${bgCircle("#dff4ff", 0.78)}
      ${decoStar(124, 146, 11, "#ffd454")}
      <circle cx="196" cy="126" r="7" fill="#75d4ff"/>
      <circle cx="234" cy="98" r="9" fill="#75d4ff"/>
      <circle cx="434" cy="156" r="8" fill="#75d4ff"/>
      <circle cx="468" cy="194" r="7" fill="#75d4ff"/>
      <path d="${smoothPath(dolpDorsal, true)}" fill="#3582c9" stroke="#1b4d80" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(dolpBody, true)}" fill="url(#dolpGrad)" stroke="#1b4d80" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(dolpBelly, false)} L 392 304 Q 292 252 196 282 Z" fill="#eaf8ff"/>
      <path d="${smoothPath(dolpFin, true)}" fill="#3582c9" stroke="#1b4d80" stroke-width="5" stroke-linejoin="round"/>
      ${cuteEye(192, 232, 9)}
      ${blush(212, 250, 11, 6)}
      <path d="${smoothPath(dolpWave1, false)}" fill="none" stroke="#42a5db" stroke-width="9" stroke-linecap="round"/>
      <path d="${smoothPath(dolpWave2, false)}" fill="none" stroke="#7ec8ed" stroke-width="6" stroke-linecap="round"/>
    `
    },
    {
      id: "beetle",
      title: "もりのカブトムシ",
      subtitle: "りっぱな ツノの つよい むしさん",
      category: "sea_bugs",
      difficulty: difficultyFromCount(beetleDots.length),
      inkColor: "#6b3a1e",
      accentColor: "#5ca84c",
      spineColor: "#6b3a1e",
      closeLoop: true,
      dots: beetleDots,
      svgContent: `
      <defs>
        <linearGradient id="beetleGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#9e5a34"/>
          <stop offset="100%" stop-color="#542812"/>
        </linearGradient>
      </defs>
      ${bgCircle("#e6f5dc", 0.74)}
      <path d="${polyPath(beetleLegL1, false)}" fill="none" stroke="#3d1e0d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(beetleLegR1, false)}" fill="none" stroke="#3d1e0d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(beetleLegL2, false)}" fill="none" stroke="#3d1e0d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(beetleLegR2, false)}" fill="none" stroke="#3d1e0d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(beetleLegL3, false)}" fill="none" stroke="#3d1e0d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(beetleLegR3, false)}" fill="none" stroke="#3d1e0d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(beetleHorn, true)}" fill="#4a2410" stroke="#291207" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(beetleThorax, true)}" fill="#6e381c" stroke="#291207" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(beetleShell, true)}" fill="url(#beetleGrad)" stroke="#291207" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(beetleSplit, false)}" stroke="#291207" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="256" cy="346" rx="16" ry="44" fill="#ffffff" opacity="0.22"/>
      <circle cx="268" cy="216" r="7" fill="#ffffff"/>
      <circle cx="332" cy="216" r="7" fill="#ffffff"/>
      <circle cx="268" cy="216" r="3.5" fill="#1a0d05"/>
      <circle cx="332" cy="216" r="3.5" fill="#1a0d05"/>
    `
    }
  ];

  // src/puzzles/seaBugsExtra.ts
  var jellyDome = [
    [164, 296],
    [174, 206],
    [234, 148],
    [300, 136],
    [366, 148],
    [426, 206],
    [436, 296],
    [376, 316],
    [300, 296],
    [224, 316]
  ];
  var jellyTent1 = quadPts([212, 326], [184, 412], [224, 488], 4);
  var jellyTent2 = quadPts([300, 316], [326, 404], [292, 496], 4);
  var jellyTent3 = quadPts([388, 326], [416, 412], [376, 488], 4);
  var jellyfishDots = combineStrokes([
    { pts: jellyDome, closeLoop: true, labelOffset: 22, partName: "ふわふわかさ" },
    { pts: jellyTent1, closeLoop: false, labelOffset: 19, partName: "ひだりのあし" },
    { pts: jellyTent2, closeLoop: false, labelOffset: 19, partName: "まんなかのあし" },
    { pts: jellyTent3, closeLoop: false, labelOffset: 19, partName: "みぎのあし" }
  ]);
  var snailBody = [
    [104, 424],
    [156, 376],
    [212, 366],
    [364, 366],
    [426, 316],
    [468, 324],
    [484, 378],
    [448, 434],
    [164, 434]
  ];
  var snailShell = circlePts(276, 286, 108, 102, 10, -90);
  var snailAnt1 = [
    [448, 316],
    [468, 256]
  ];
  var snailAnt2 = [
    [474, 328],
    [508, 278]
  ];
  var snailDots = combineStrokes([
    { pts: snailBody, closeLoop: true, labelOffset: 22, partName: "カタツムリのからだ" },
    { pts: snailShell, closeLoop: true, labelOffset: 21, partName: "うずまきのから" },
    { pts: snailAnt1, closeLoop: false, labelOffset: 17, partName: "ひだりのつの" },
    { pts: snailAnt2, closeLoop: false, labelOffset: 17, partName: "みぎのつの" }
  ]);
  var beeBody = circlePts(308, 336, 128, 86, 10, -90);
  var beeWingL = [
    [272, 254],
    [216, 168],
    [274, 134],
    [314, 196]
  ];
  var beeWingR = [
    [324, 254],
    [354, 152],
    [424, 156],
    [408, 244]
  ];
  var beeStripe1 = [
    [284, 256],
    [276, 336],
    [284, 416]
  ];
  var beeStripe2 = [
    [346, 258],
    [340, 336],
    [346, 414]
  ];
  var beeAntL = quadPts([212, 276], [176, 224], [148, 236], 3);
  var beeAntR = quadPts([236, 260], [208, 204], [184, 212], 3);
  var beeSting = [
    [434, 320],
    [486, 336],
    [434, 352]
  ];
  var beeFlower = circlePts(144, 464, 38, 38, 6, -90);
  var beeDots = combineStrokes([
    { pts: beeBody, closeLoop: true, labelOffset: 22, partName: "ミツバチのからだ" },
    { pts: beeWingL, closeLoop: true, labelOffset: 19, partName: "ひだりのはね" },
    { pts: beeWingR, closeLoop: true, labelOffset: 19, partName: "みぎのはね" },
    { pts: beeStripe1, closeLoop: false, labelOffset: 16, partName: "しましま1" },
    { pts: beeStripe2, closeLoop: false, labelOffset: 16, partName: "しましま2" },
    { pts: beeAntL, closeLoop: false, labelOffset: 17, partName: "ひだりのしょっかく" },
    { pts: beeAntR, closeLoop: false, labelOffset: 17, partName: "みぎのしょっかく" },
    { pts: beeSting, closeLoop: false, labelOffset: 17, partName: "ちいさなしっぽ" },
    { pts: beeFlower, closeLoop: true, labelOffset: 17, partName: "あまいおはな" }
  ]);
  var shBody = [
    [208, 178],
    [144, 198],
    [144, 226],
    [216, 234],
    [244, 274],
    [212, 344],
    [224, 412],
    [276, 456],
    [336, 468],
    [364, 424],
    [326, 396],
    [292, 412],
    [316, 356],
    [344, 286],
    [324, 212],
    [284, 152]
  ];
  var shCrown = [
    [256, 152],
    [274, 108],
    [308, 144],
    [344, 126],
    [332, 176]
  ];
  var shFin = [
    [340, 266],
    [412, 248],
    [424, 304],
    [396, 344],
    [334, 326]
  ];
  var shBelly = [
    [234, 294],
    [274, 304],
    [226, 344],
    [276, 356],
    [236, 396]
  ];
  var shBubble1 = circlePts(148, 128, 22, 22, 4, -45);
  var shBubble2 = circlePts(112, 174, 16, 16, 4, -45);
  var shWeedL = quadPts([124, 504], [104, 424], [142, 356], 4);
  var shWeedR = quadPts([456, 504], [486, 416], [444, 336], 4);
  var shCoral = [
    [396, 504],
    [412, 444],
    [448, 464],
    [478, 424]
  ];
  var seahorseDots = combineStrokes([
    { pts: shBody, closeLoop: true, labelOffset: 22, partName: "タツノオトシゴのからだ" },
    { pts: shCrown, closeLoop: false, labelOffset: 18, partName: "あたまのかんむり" },
    { pts: shFin, closeLoop: true, labelOffset: 19, partName: "せなかのひれ" },
    { pts: shBelly, closeLoop: false, labelOffset: 16, partName: "おなかのもよう" },
    { pts: shBubble1, closeLoop: true, labelOffset: 16, partName: "ぷくぷくあわ" },
    { pts: shBubble2, closeLoop: true, labelOffset: 16, partName: "ちいさなあわ" },
    { pts: shWeedL, closeLoop: false, labelOffset: 18, partName: "ひだりのかいそう" },
    { pts: shWeedR, closeLoop: false, labelOffset: 18, partName: "みぎのかいそう" },
    { pts: shCoral, closeLoop: false, labelOffset: 18, partName: "さんご" }
  ]);
  var stagShell = [
    [216, 294],
    [384, 294],
    [404, 386],
    [364, 476],
    [300, 496],
    [236, 476],
    [196, 386]
  ];
  var stagThorax = [
    [226, 292],
    [212, 226],
    [388, 226],
    [374, 292]
  ];
  var stagHead = [
    [238, 224],
    [248, 174],
    [352, 174],
    [362, 224]
  ];
  var stagJawL = [
    [260, 174],
    [208, 126],
    [224, 84],
    [284, 104],
    [264, 134],
    [288, 172]
  ];
  var stagJawR = [
    [340, 174],
    [392, 126],
    [376, 84],
    [316, 104],
    [336, 134],
    [312, 172]
  ];
  var stagSplit = [
    [300, 296],
    [300, 494]
  ];
  var stagLegL1 = [
    [214, 256],
    [148, 226],
    [114, 184]
  ];
  var stagLegR1 = [
    [386, 256],
    [452, 226],
    [486, 184]
  ];
  var stagLegL2 = [
    [200, 344],
    [124, 356],
    [96, 396]
  ];
  var stagLegR2 = [
    [400, 344],
    [476, 356],
    [504, 396]
  ];
  var stagLegL3 = [
    [216, 434],
    [148, 464],
    [124, 504]
  ];
  var stagLegR3 = [
    [384, 434],
    [452, 464],
    [476, 504]
  ];
  var stagBeetleDots = combineStrokes([
    { pts: stagShell, closeLoop: true, labelOffset: 22, partName: "つやつやはね" },
    { pts: stagThorax, closeLoop: false, labelOffset: 18, partName: "むね" },
    { pts: stagHead, closeLoop: false, labelOffset: 17, partName: "あたま" },
    { pts: stagJawL, closeLoop: true, labelOffset: 18, partName: "ひだりのハサミ" },
    { pts: stagJawR, closeLoop: true, labelOffset: 18, partName: "みぎのハサミ" },
    { pts: stagSplit, closeLoop: false, labelOffset: 16, partName: "はねのせん" },
    { pts: stagLegL1, closeLoop: false, labelOffset: 17, partName: "ひだりまえあし" },
    { pts: stagLegR1, closeLoop: false, labelOffset: 17, partName: "みぎまえあし" },
    { pts: stagLegL2, closeLoop: false, labelOffset: 17, partName: "ひだりなかあし" },
    { pts: stagLegR2, closeLoop: false, labelOffset: 17, partName: "みぎなかあし" },
    { pts: stagLegL3, closeLoop: false, labelOffset: 17, partName: "ひだりうしろあし" },
    { pts: stagLegR3, closeLoop: false, labelOffset: 17, partName: "みぎうしろあし" }
  ]);
  var SEA_BUG_PUZZLES_EXTRA = [
    {
      id: "jellyfish",
      title: "ゆらゆらクラゲ",
      subtitle: "うみの なかを ふわふわ およぐ クラゲ",
      category: "sea_bugs",
      difficulty: difficultyFromCount(jellyfishDots.length),
      inkColor: "#7a52c9",
      accentColor: "#ff9ec8",
      spineColor: "#7a52c9",
      closeLoop: true,
      dots: jellyfishDots,
      svgContent: `
      <defs>
        <radialGradient id="jellyGrad" cx="42%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#ffd4ec"/>
          <stop offset="100%" stop-color="#b88cf5"/>
        </radialGradient>
      </defs>
      ${bgCircle("#dff4ff", 0.78)}
      <circle cx="132" cy="184" r="12" fill="#ffffff" stroke="#5cbbe3" stroke-width="3.5"/>
      <circle cx="474" cy="168" r="10" fill="#ffffff" stroke="#5cbbe3" stroke-width="3"/>
      <path d="${smoothPath(jellyTent1, false)}" fill="none" stroke="#c99cf5" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(jellyTent2, false)}" fill="none" stroke="#ff9ec8" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(jellyTent3, false)}" fill="none" stroke="#c99cf5" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(jellyDome, true)}" fill="url(#jellyGrad)" stroke="#5c369e" stroke-width="5.5" stroke-linejoin="round"/>
      <ellipse cx="244" cy="188" rx="22" ry="12" transform="rotate(-24 244 188)" fill="#ffffff" opacity="0.6"/>
      ${cuteEye(262, 240, 9.5)}
      ${cuteEye(338, 240, 9.5)}
      ${blush(238, 266, 12, 7)}
      ${blush(362, 266, 12, 7)}
      <path d="M 284 268 Q 300 282 316 268" fill="none" stroke="#5c369e" stroke-width="4" stroke-linecap="round"/>
    `
    },
    {
      id: "snail",
      title: "のんびりカタツムリ",
      subtitle: "あめの ひも げんきに おさんぽ カタツムリ",
      category: "sea_bugs",
      difficulty: difficultyFromCount(snailDots.length),
      inkColor: "#3e8c54",
      accentColor: "#f5b852",
      spineColor: "#3e8c54",
      closeLoop: true,
      dots: snailDots,
      svgContent: `
      ${bgCircle("#e6f7e6", 0.78)}
      <ellipse cx="300" cy="456" rx="200" ry="26" fill="#8ce07c" opacity="0.62"/>
      <path d="${polyPath(snailAnt1, false)}" stroke="#6e9e4c" stroke-width="8" stroke-linecap="round"/>
      <path d="${polyPath(snailAnt2, false)}" stroke="#6e9e4c" stroke-width="8" stroke-linecap="round"/>
      <circle cx="468" cy="252" r="14" fill="#ffffff" stroke="#366e2c" stroke-width="4"/>
      <circle cx="508" cy="274" r="14" fill="#ffffff" stroke="#366e2c" stroke-width="4"/>
      <circle cx="468" cy="252" r="6" fill="#261d30"/>
      <circle cx="508" cy="274" r="6" fill="#261d30"/>
      <path d="${smoothPath(snailBody, true)}" fill="#c4eb8c" stroke="#366e2c" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(snailShell, true)}" fill="#f2a65a" stroke="#854414" stroke-width="5.5"/>
      <path d="M 276 286 m -54 0 a 54 54 0 1 1 108 0 a 36 36 0 1 1 -72 0 a 18 18 0 1 1 36 0" fill="none" stroke="#854414" stroke-width="6" stroke-linecap="round"/>
      ${blush(442, 386, 12, 7)}
      <path d="M 442 404 Q 460 416 474 402" fill="none" stroke="#366e2c" stroke-width="4" stroke-linecap="round"/>
    `
    },
    {
      id: "bee",
      title: "ぶんぶんミツバチ",
      subtitle: "おはなの みつを あつめる 働きもの",
      category: "sea_bugs",
      difficulty: difficultyFromCount(beeDots.length),
      inkColor: "#c98412",
      accentColor: "#ffe04d",
      spineColor: "#c98412",
      closeLoop: true,
      dots: beeDots,
      svgContent: `
      ${bgCircle("#fff7dc", 0.78)}
      <path d="${smoothPath(beeFlower, true)}" fill="#ff9ec2" stroke="#9e335c" stroke-width="4.5"/>
      <circle cx="144" cy="464" r="14" fill="#ffe052"/>
      <path d="${smoothPath(beeAntL, false)}" fill="none" stroke="#362b24" stroke-width="6" stroke-linecap="round"/>
      <path d="${smoothPath(beeAntR, false)}" fill="none" stroke="#362b24" stroke-width="6" stroke-linecap="round"/>
      <circle cx="148" cy="236" r="8" fill="#362b24"/>
      <circle cx="184" cy="212" r="8" fill="#362b24"/>
      <path d="${smoothPath(beeWingL, true)}" fill="#d9f4ff" stroke="#5c9ec9" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(beeWingR, true)}" fill="#d9f4ff" stroke="#5c9ec9" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(beeSting, true)}" fill="#362b24" stroke="#1e1714" stroke-width="4" stroke-linejoin="round"/>
      <path d="${smoothPath(beeBody, true)}" fill="#ffe04d" stroke="#59400e" stroke-width="5.5"/>
      <path d="${smoothPath(beeStripe1, false)}" fill="none" stroke="#362b24" stroke-width="24" stroke-linecap="round"/>
      <path d="${smoothPath(beeStripe2, false)}" fill="none" stroke="#362b24" stroke-width="24" stroke-linecap="round"/>
      ${cuteEye(226, 326, 9.5)}
      ${blush(236, 356, 12, 7)}
      <path d="M 198 358 Q 214 372 232 360" fill="none" stroke="#59400e" stroke-width="4" stroke-linecap="round"/>
    `
    },
    {
      id: "seahorse",
      title: "くるんとタツノオトシゴ",
      subtitle: "さんごの うみで ゆらゆら タツノオトシゴ",
      category: "sea_bugs",
      difficulty: difficultyFromCount(seahorseDots.length),
      inkColor: "#e36b38",
      accentColor: "#ffba52",
      spineColor: "#e36b38",
      closeLoop: true,
      dots: seahorseDots,
      svgContent: `
      <defs>
        <linearGradient id="seahorseGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffc46b"/>
          <stop offset="100%" stop-color="#f27a44"/>
        </linearGradient>
      </defs>
      ${bgCircle("#d9f4ff", 0.8)}
      <path d="${smoothPath(shWeedL, false)}" fill="none" stroke="#48b878" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(shWeedR, false)}" fill="none" stroke="#48b878" stroke-width="14" stroke-linecap="round"/>
      <path d="${smoothPath(shCoral, false)}" fill="none" stroke="#ff8599" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(shBubble1, true)}" fill="#ffffff" stroke="#5cbbe3" stroke-width="4"/>
      <path d="${smoothPath(shBubble2, true)}" fill="#ffffff" stroke="#5cbbe3" stroke-width="3.5"/>
      <path d="${smoothPath(shCrown, true)}" fill="#ffd852" stroke="#9e5214" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(shFin, true)}" fill="#ffe078" stroke="#9e5214" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(shBody, true)}" fill="url(#seahorseGrad)" stroke="#9e4219" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(shBelly, false)}" fill="none" stroke="#fff2cc" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      ${cuteEye(242, 198, 9.5)}
      ${blush(254, 222, 11, 6)}
    `
    },
    {
      id: "stag_beetle",
      title: "かっこいいクワガタ",
      subtitle: "おおきな ハサミが じまんの もりの ヒーロー",
      category: "sea_bugs",
      difficulty: difficultyFromCount(stagBeetleDots.length),
      inkColor: "#363247",
      accentColor: "#75b858",
      spineColor: "#363247",
      closeLoop: true,
      dots: stagBeetleDots,
      svgContent: `
      <defs>
        <linearGradient id="stagGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#595270"/>
          <stop offset="100%" stop-color="#282436"/>
        </linearGradient>
      </defs>
      ${bgCircle("#e6f5dc", 0.76)}
      <path d="${polyPath(stagLegL1, false)}" fill="none" stroke="#242030" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(stagLegR1, false)}" fill="none" stroke="#242030" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(stagLegL2, false)}" fill="none" stroke="#242030" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(stagLegR2, false)}" fill="none" stroke="#242030" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(stagLegL3, false)}" fill="none" stroke="#242030" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${polyPath(stagLegR3, false)}" fill="none" stroke="#242030" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${smoothPath(stagJawL, true)}" fill="#3e3852" stroke="#181521" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(stagJawR, true)}" fill="#3e3852" stroke="#181521" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(stagHead, true)}" fill="#4a4361" stroke="#181521" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(stagThorax, true)}" fill="#423c57" stroke="#181521" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(stagShell, true)}" fill="url(#stagGrad)" stroke="#181521" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(stagSplit, false)}" stroke="#181521" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="256" cy="366" rx="16" ry="44" fill="#ffffff" opacity="0.22"/>
      <circle cx="264" cy="202" r="7" fill="#ffffff"/>
      <circle cx="336" cy="202" r="7" fill="#ffffff"/>
      <circle cx="264" cy="202" r="3.5" fill="#181521"/>
      <circle cx="336" cy="202" r="3.5" fill="#181521"/>
    `
    }
  ];

  // src/puzzles/vehicles.ts
  var carBody = [
    [104, 376],
    [108, 304],
    [184, 286],
    [234, 206],
    [376, 206],
    [432, 286],
    [496, 304],
    [498, 376]
  ];
  var carWinL = [
    [244, 224],
    [298, 224],
    [298, 282],
    [208, 282]
  ];
  var carWinR = [
    [318, 224],
    [368, 224],
    [408, 282],
    [318, 282]
  ];
  var carWheelL = circlePts(196, 384, 46, 46, 6, -90);
  var carWheelR = circlePts(408, 384, 46, 46, 6, -90);
  var carLamp = [
    [468, 314],
    [492, 326],
    [468, 342]
  ];
  var carDots = combineStrokes([
    { pts: carBody, closeLoop: true, labelOffset: 22, partName: "くるまのボディ" },
    { pts: carWinL, closeLoop: true, labelOffset: 17, partName: "うしろのまど" },
    { pts: carWinR, closeLoop: true, labelOffset: 17, partName: "まえのまど" },
    { pts: carWheelL, closeLoop: true, labelOffset: 18, partName: "うしろのタイヤ" },
    { pts: carWheelR, closeLoop: true, labelOffset: 18, partName: "まえのタイヤ" },
    { pts: carLamp, closeLoop: false, labelOffset: 17, partName: "ヘッドライト" }
  ]);
  var rocketBody = [
    [300, 88],
    [358, 178],
    [364, 304],
    [346, 396],
    [254, 396],
    [236, 304],
    [242, 178]
  ];
  var rocketFinL = [
    [236, 314],
    [164, 386],
    [178, 434],
    [250, 392]
  ];
  var rocketFinR = [
    [364, 314],
    [436, 386],
    [422, 434],
    [350, 392]
  ];
  var rocketWindow = circlePts(300, 256, 38, 38, 6, -90);
  var rocketStripe = [
    [246, 184],
    [300, 196],
    [354, 184]
  ];
  var rocketFlame = [
    [266, 404],
    [252, 466],
    [300, 514],
    [348, 466],
    [334, 404]
  ];
  var rocketDots = combineStrokes([
    { pts: rocketBody, closeLoop: true, labelOffset: 22, partName: "ロケットのほんたい" },
    { pts: rocketFinL, closeLoop: false, labelOffset: 20, partName: "ひだりのつばさ" },
    { pts: rocketFinR, closeLoop: false, labelOffset: 20, partName: "みぎのつばさ" },
    { pts: rocketWindow, closeLoop: true, labelOffset: 17, partName: "まるいまど" },
    { pts: rocketStripe, closeLoop: false, labelOffset: 17, partName: "せんたんのライン" },
    { pts: rocketFlame, closeLoop: false, labelOffset: 19, partName: "ゴーッとほのお" }
  ]);
  var trainBody = [
    [118, 388],
    [118, 266],
    [288, 266],
    [288, 178],
    [448, 178],
    [448, 388]
  ];
  var trainChimney = [
    [152, 264],
    [136, 176],
    [212, 176],
    [196, 264]
  ];
  var trainCabWin = [
    [324, 212],
    [412, 212],
    [412, 286],
    [324, 286]
  ];
  var trainCowcatcher = [
    [118, 336],
    [72, 396],
    [118, 396]
  ];
  var trainWheelF = circlePts(174, 412, 42, 42, 6, -90);
  var trainWheelM = circlePts(290, 412, 42, 42, 6, -90);
  var trainWheelB = circlePts(406, 404, 50, 50, 6, -90);
  var trainSteam = [
    [184, 150],
    [218, 114],
    [282, 118],
    [346, 98],
    [412, 118]
  ];
  var trainDots = combineStrokes([
    { pts: trainBody, closeLoop: true, labelOffset: 22, partName: "きかんしゃのからだ" },
    { pts: trainChimney, closeLoop: false, labelOffset: 20, partName: "えんとつ" },
    { pts: trainCabWin, closeLoop: true, labelOffset: 17, partName: "うんてんせきのまど" },
    { pts: trainCowcatcher, closeLoop: false, labelOffset: 18, partName: "まえのバンパー" },
    { pts: trainWheelF, closeLoop: true, labelOffset: 17, partName: "まえのしゃりん" },
    { pts: trainWheelM, closeLoop: true, labelOffset: 17, partName: "まんなかのしゃりん" },
    { pts: trainWheelB, closeLoop: true, labelOffset: 18, partName: "おおきなしゃりん" },
    { pts: trainSteam, closeLoop: false, labelOffset: 18, partName: "もくもくけむり" }
  ]);
  var boatHull = [
    [104, 362],
    [496, 362],
    [456, 446],
    [148, 446]
  ];
  var boatMainSail = [
    [308, 108],
    [456, 336],
    [308, 336]
  ];
  var boatJibSail = [
    [284, 142],
    [284, 336],
    [142, 336]
  ];
  var boatFlag = [
    [300, 108],
    [244, 88],
    [244, 128]
  ];
  var boatPort1 = circlePts(208, 404, 20, 20, 4, -45);
  var boatPort2 = circlePts(300, 404, 20, 20, 4, -45);
  var boatPort3 = circlePts(392, 404, 20, 20, 4, -45);
  var boatWaves = [
    [78, 474],
    [152, 456],
    [226, 478],
    [300, 456],
    [374, 478],
    [448, 456],
    [522, 474]
  ];
  var boatSun = quadPts([434, 134], [472, 112], [496, 152], 3);
  var sailboatDots = combineStrokes([
    { pts: boatHull, closeLoop: true, labelOffset: 22, partName: "ふねのからだ" },
    { pts: boatMainSail, closeLoop: true, labelOffset: 21, partName: "おおきなほ" },
    { pts: boatJibSail, closeLoop: true, labelOffset: 21, partName: "まえのほ" },
    { pts: boatFlag, closeLoop: true, labelOffset: 18, partName: "てっぺんのはた" },
    { pts: boatPort1, closeLoop: true, labelOffset: 16, partName: "ひだりのまるまど" },
    { pts: boatPort2, closeLoop: true, labelOffset: 16, partName: "まんなかのまるまど" },
    { pts: boatPort3, closeLoop: true, labelOffset: 16, partName: "みぎのまるまど" },
    { pts: boatWaves, closeLoop: false, labelOffset: 19, partName: "きらきらなみ" },
    { pts: boatSun, closeLoop: false, labelOffset: 18, partName: "おひさま" }
  ]);
  var balloonDome = [
    [300, 96],
    [386, 124],
    [434, 198],
    [424, 286],
    [364, 366],
    [336, 392],
    [264, 392],
    [236, 366],
    [176, 286],
    [166, 198],
    [214, 124]
  ];
  var balloonBasket = [
    [258, 424],
    [342, 424],
    [332, 492],
    [268, 492]
  ];
  var hotAirBalloonDots = combineStrokes([
    { pts: balloonDome, closeLoop: true, labelOffset: 22, partName: "ききゅうのふうせん" },
    { pts: balloonBasket, closeLoop: true, labelOffset: 19, partName: "のりごこちカゴ" }
  ]);
  var subOutline = [
    [112, 336],
    [148, 286],
    [244, 272],
    [254, 206],
    [292, 206],
    [292, 152],
    [344, 152],
    [344, 206],
    [364, 272],
    [448, 294],
    [496, 266],
    [496, 396],
    [448, 368],
    [366, 398],
    [212, 398],
    [144, 382]
  ];
  var submarineDots = combineStrokes([
    { pts: subOutline, closeLoop: true, labelOffset: 22, partName: "せんすいかんのからだ" }
  ]);
  var planeBody = [
    [92, 298],
    [156, 266],
    [366, 266],
    [434, 282],
    [498, 282],
    [468, 326],
    [366, 344],
    [156, 344]
  ];
  var planeWingTop = [
    [244, 264],
    [316, 152],
    [366, 152],
    [336, 264]
  ];
  var planeWingBot = [
    [244, 346],
    [316, 456],
    [366, 456],
    [336, 346]
  ];
  var planeTail = [
    [416, 278],
    [468, 198],
    [504, 198],
    [476, 282]
  ];
  var planeWin1 = circlePts(224, 304, 18, 18, 4, -45);
  var planeWin2 = circlePts(292, 304, 18, 18, 4, -45);
  var planeWin3 = circlePts(360, 304, 18, 18, 4, -45);
  var airplaneDots = combineStrokes([
    { pts: planeBody, closeLoop: true, labelOffset: 22, partName: "ひこうきのからだ" },
    { pts: planeWingTop, closeLoop: false, labelOffset: 20, partName: "うえのつばさ" },
    { pts: planeWingBot, closeLoop: false, labelOffset: 20, partName: "したのつばさ" },
    { pts: planeTail, closeLoop: false, labelOffset: 19, partName: "うしろのつばさ" },
    { pts: planeWin1, closeLoop: true, labelOffset: 16, partName: "まえのまど" },
    { pts: planeWin2, closeLoop: true, labelOffset: 16, partName: "まんなかのまど" },
    { pts: planeWin3, closeLoop: true, labelOffset: 16, partName: "うしろのまど" }
  ]);
  var busBody = [
    [98, 386],
    [98, 224],
    [136, 184],
    [472, 184],
    [502, 224],
    [502, 386]
  ];
  var busWin1 = [
    [126, 214],
    [212, 214],
    [212, 294],
    [126, 294]
  ];
  var busWin2 = [
    [234, 214],
    [336, 214],
    [336, 294],
    [234, 294]
  ];
  var busWin3 = [
    [358, 214],
    [468, 214],
    [468, 294],
    [358, 294]
  ];
  var busWheelL = circlePts(196, 396, 44, 44, 6, -90);
  var busWheelR = circlePts(408, 396, 44, 44, 6, -90);
  var busSign = [
    [236, 184],
    [248, 148],
    [352, 148],
    [364, 184]
  ];
  var busStripe = [
    [104, 336],
    [300, 336],
    [496, 336]
  ];
  var busDots = combineStrokes([
    { pts: busBody, closeLoop: true, labelOffset: 22, partName: "バスのボディ" },
    { pts: busSign, closeLoop: false, labelOffset: 19, partName: "やねのマーク" },
    { pts: busWin1, closeLoop: true, labelOffset: 16, partName: "まえのまど" },
    { pts: busWin2, closeLoop: true, labelOffset: 16, partName: "まんなかのまど" },
    { pts: busWin3, closeLoop: true, labelOffset: 16, partName: "うしろのまど" },
    { pts: busStripe, closeLoop: false, labelOffset: 16, partName: "ラインもよう" },
    { pts: busWheelL, closeLoop: true, labelOffset: 18, partName: "まえのタイヤ" },
    { pts: busWheelR, closeLoop: true, labelOffset: 18, partName: "うしろのタイヤ" }
  ]);
  var fireBody = [
    [96, 386],
    [96, 266],
    [146, 206],
    [254, 206],
    [254, 266],
    [504, 266],
    [504, 386]
  ];
  var fireCabWin = [
    [148, 226],
    [232, 226],
    [232, 294],
    [124, 294]
  ];
  var fireLadder = [
    [264, 246],
    [454, 118],
    [478, 152],
    [288, 278]
  ];
  var fireRungs = [
    [324, 206],
    [348, 238],
    [392, 160],
    [416, 192]
  ];
  var fireSiren = [
    [174, 206],
    [184, 172],
    [218, 172],
    [228, 206]
  ];
  var fireReel = circlePts(368, 326, 32, 32, 6, -90);
  var fireWheelL = circlePts(188, 396, 44, 44, 6, -90);
  var fireWheelR = circlePts(416, 396, 44, 44, 6, -90);
  var fireWater = quadPts([482, 118], [528, 96], [542, 146], 3);
  var firetruckDots = combineStrokes([
    { pts: fireBody, count: 12, closeLoop: true, labelOffset: 22, partName: "しょうぼうしゃのボディ" },
    { pts: fireCabWin, closeLoop: true, labelOffset: 17, partName: "うんてんせきのまど" },
    { pts: fireSiren, closeLoop: false, labelOffset: 18, partName: "あかいサイレン" },
    { pts: fireLadder, closeLoop: true, labelOffset: 19, partName: "ながいはしご" },
    { pts: fireRungs, closeLoop: false, labelOffset: 16, partName: "はしごのステップ" },
    { pts: fireReel, closeLoop: true, labelOffset: 16, partName: "ホースリール" },
    { pts: fireWheelL, closeLoop: true, labelOffset: 18, partName: "まえのタイヤ" },
    { pts: fireWheelR, closeLoop: true, labelOffset: 18, partName: "うしろのタイヤ" },
    { pts: fireWater, closeLoop: false, labelOffset: 17, partName: "みずしぶき" }
  ]);
  var shinkBody = [
    [78, 356],
    [124, 286],
    [208, 224],
    [304, 212],
    [514, 212],
    [514, 376],
    [92, 376]
  ];
  var shinkCockpit = [
    [172, 266],
    [234, 228],
    [276, 228],
    [264, 266]
  ];
  var shinkStripe = [
    [104, 326],
    [244, 326],
    [384, 326],
    [508, 326]
  ];
  var shinkWin1 = [
    [304, 244],
    [356, 244],
    [356, 292],
    [304, 292]
  ];
  var shinkWin2 = [
    [378, 244],
    [430, 244],
    [430, 292],
    [378, 292]
  ];
  var shinkWin3 = [
    [452, 244],
    [498, 244],
    [498, 292],
    [452, 292]
  ];
  var shinkWheelL = circlePts(224, 392, 24, 24, 4, -45);
  var shinkWheelR = circlePts(424, 392, 24, 24, 4, -45);
  var shinkTrack = [
    [72, 424],
    [212, 424],
    [368, 424],
    [528, 424]
  ];
  var shinkSpeed = [
    [146, 152],
    [264, 152],
    [384, 152]
  ];
  var shinkansenDots = combineStrokes([
    { pts: shinkBody, count: 14, closeLoop: true, labelOffset: 22, partName: "しんかんせんのからだ" },
    { pts: shinkCockpit, closeLoop: true, labelOffset: 17, partName: "うんてんせき" },
    { pts: shinkStripe, closeLoop: false, labelOffset: 16, partName: "あおいライン" },
    { pts: shinkWin1, closeLoop: true, labelOffset: 16, partName: "ひとつめのまど" },
    { pts: shinkWin2, closeLoop: true, labelOffset: 16, partName: "ふたつめのまど" },
    { pts: shinkWin3, closeLoop: true, labelOffset: 16, partName: "みっつめのまど" },
    { pts: shinkWheelL, closeLoop: true, labelOffset: 16, partName: "まえのしゃりん" },
    { pts: shinkWheelR, closeLoop: true, labelOffset: 16, partName: "うしろのしゃりん" },
    { pts: shinkTrack, closeLoop: false, labelOffset: 19, partName: "まっすぐせんろ" },
    { pts: shinkSpeed, closeLoop: false, labelOffset: 18, partName: "びゅーんとかぜ" }
  ]);
  var VEHICLE_PUZZLES = [
    {
      id: "car",
      title: "あかいドライブカー",
      subtitle: "みんなで どこへ おでかけしよう",
      category: "vehicles",
      difficulty: difficultyFromCount(carDots.length),
      inkColor: "#c93838",
      accentColor: "#f5c242",
      spineColor: "#bd3a3a",
      closeLoop: true,
      dots: carDots,
      svgContent: `
      <defs>
        <linearGradient id="carRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ff6b6b"/>
          <stop offset="100%" stop-color="#d63232"/>
        </linearGradient>
      </defs>
      ${bgCircle("#e8f4ff", 0.7)}
      <line x1="68" y1="432" x2="532" y2="432" stroke="#8a96a8" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(carBody, true)}" fill="url(#carRed)" stroke="#7a1b1b" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(carWinL, true)}" fill="#d4f1ff" stroke="#3c6687" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(carWinR, true)}" fill="#d4f1ff" stroke="#3c6687" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(carLamp, true)}" fill="#ffe47a" stroke="#b87e12" stroke-width="3.5"/>
      <line x1="274" y1="312" x2="306" y2="312" stroke="#7a1b1b" stroke-width="5" stroke-linecap="round"/>
      <path d="${smoothPath(carWheelL, true)}" fill="#353847" stroke="#1e202b" stroke-width="5"/>
      <circle cx="196" cy="384" r="22" fill="#e6ecf5" stroke="#5c6478" stroke-width="4"/>
      <circle cx="196" cy="384" r="7" fill="#5c6478"/>
      <path d="${smoothPath(carWheelR, true)}" fill="#353847" stroke="#1e202b" stroke-width="5"/>
      <circle cx="408" cy="384" r="22" fill="#e6ecf5" stroke="#5c6478" stroke-width="4"/>
      <circle cx="408" cy="384" r="7" fill="#5c6478"/>
    `
    },
    {
      id: "rocket",
      title: "ほしぞらロケット",
      subtitle: "ぐんぐん とびだせ うちゅうのたび",
      category: "vehicles",
      difficulty: difficultyFromCount(rocketDots.length),
      inkColor: "#3658a8",
      accentColor: "#ff7b47",
      spineColor: "#35539e",
      closeLoop: true,
      dots: rocketDots,
      svgContent: `
      <defs>
        <linearGradient id="rocketFlameGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffef78"/>
          <stop offset="55%" stop-color="#ff8c38"/>
          <stop offset="100%" stop-color="#e33d2b"/>
        </linearGradient>
      </defs>
      ${bgCircle("#dce6ff", 0.72)}
      ${decoStar(124, 158, 14, "#ffd454")}
      ${decoStar(474, 184, 12, "#ffd454")}
      ${decoStar(464, 316, 9, "#ffae52")}
      ${decoStar(132, 286, 9, "#7ac6ff")}
      <path d="${smoothPath(rocketFlame, true)}" fill="url(#rocketFlameGrad)" stroke="#b3341b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(rocketFinL, true)}" fill="#e84d4d" stroke="#7d1f26" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(rocketFinR, true)}" fill="#e84d4d" stroke="#7d1f26" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(rocketBody, true)}" fill="#fffaf2" stroke="#2d3c66" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 300 88 Q 340 134 354 184 Q 300 198 246 184 Q 260 134 300 88 Z" fill="#e84d4d" stroke="#7d1f26" stroke-width="4.5"/>
      <path d="${smoothPath(rocketStripe, false)}" fill="none" stroke="#7d1f26" stroke-width="4.5"/>
      <path d="${smoothPath(rocketWindow, true)}" fill="#8ad8ff" stroke="#3658a8" stroke-width="7"/>
      <circle cx="288" cy="244" r="10" fill="#ffffff" opacity="0.72"/>
    `
    },
    {
      id: "train",
      title: "ぽっぽきかんしゃ",
      subtitle: "しゅっぽっぽ けむりを はいて はしるよ",
      category: "vehicles",
      difficulty: difficultyFromCount(trainDots.length),
      inkColor: "#2d4e85",
      accentColor: "#e85b48",
      spineColor: "#2d4e85",
      closeLoop: true,
      dots: trainDots,
      svgContent: `
      ${bgCircle("#e3f0ff", 0.7)}
      <line x1="60" y1="458" x2="540" y2="458" stroke="#6c7a8c" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(trainSteam, false)}" fill="none" stroke="#ffffff" stroke-width="26" stroke-linecap="round"/>
      <path d="${smoothPath(trainSteam, false)}" fill="none" stroke="#a6bdd6" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 10"/>
      <path d="${polyPath(trainCowcatcher, true)}" fill="#e85b48" stroke="#7a251b" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(trainChimney, true)}" fill="#3d4961" stroke="#202736" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(trainBody, true)}" fill="#3c6eb5" stroke="#1f3a66" stroke-width="5.5" stroke-linejoin="round"/>
      <rect x="274" y="164" width="188" height="18" rx="6" fill="#e85b48" stroke="#7a251b" stroke-width="4"/>
      <path d="${polyPath(trainCabWin, true)}" fill="#fff2b8" stroke="#1f3a66" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="122" y="344" width="322" height="18" fill="#f5c242"/>
      <path d="${smoothPath(trainWheelF, true)}" fill="#e85b48" stroke="#242b3b" stroke-width="7"/>
      <circle cx="174" cy="412" r="14" fill="#fff2b8"/>
      <path d="${smoothPath(trainWheelM, true)}" fill="#e85b48" stroke="#242b3b" stroke-width="7"/>
      <circle cx="290" cy="412" r="14" fill="#fff2b8"/>
      <path d="${smoothPath(trainWheelB, true)}" fill="#e85b48" stroke="#242b3b" stroke-width="7"/>
      <circle cx="406" cy="404" r="18" fill="#fff2b8"/>
      <line x1="174" y1="412" x2="406" y2="404" stroke="#f5c242" stroke-width="8" stroke-linecap="round"/>
    `
    },
    {
      id: "sailboat",
      title: "うみべのヨット",
      subtitle: "かぜを うけて すいすい すすむよ",
      category: "vehicles",
      difficulty: difficultyFromCount(sailboatDots.length),
      inkColor: "#25699e",
      accentColor: "#f27949",
      spineColor: "#25699e",
      closeLoop: true,
      dots: sailboatDots,
      svgContent: `
      <defs>
        <linearGradient id="boatSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d8f0ff"/>
          <stop offset="100%" stop-color="#f7fbff"/>
        </linearGradient>
      </defs>
      ${bgCircle("url(#boatSky)", 0.78)}
      <circle cx="472" cy="144" r="32" fill="#ffe066" stroke="#e6a81e" stroke-width="4"/>
      <line x1="296" y1="98" x2="296" y2="362" stroke="#6e4a2b" stroke-width="9" stroke-linecap="round"/>
      <path d="${polyPath(boatFlag, true)}" fill="#ff6b6b" stroke="#9c2525" stroke-width="4" stroke-linejoin="round"/>
      <path d="${polyPath(boatMainSail, true)}" fill="#fffaf0" stroke="#25699e" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(boatJibSail, true)}" fill="#ffdf80" stroke="#b87812" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(boatHull, true)}" fill="#e86842" stroke="#7d2b16" stroke-width="5.5" stroke-linejoin="round"/>
      <line x1="118" y1="382" x2="482" y2="382" stroke="#fffaf0" stroke-width="7"/>
      <path d="${smoothPath(boatPort1, true)}" fill="#b8e6ff" stroke="#25699e" stroke-width="4"/>
      <path d="${smoothPath(boatPort2, true)}" fill="#b8e6ff" stroke="#25699e" stroke-width="4"/>
      <path d="${smoothPath(boatPort3, true)}" fill="#b8e6ff" stroke="#25699e" stroke-width="4"/>
      <path d="${smoothPath(boatWaves, false)}" fill="none" stroke="#42a5db" stroke-width="8" stroke-linecap="round"/>
      <path d="M 118 504 Q 210 486 300 504 T 482 504" fill="none" stroke="#7ec8ed" stroke-width="5" stroke-linecap="round"/>
    `
    },
    {
      id: "hot_air_balloon",
      title: "ふわふわききゅう",
      subtitle: "おそらを ゆっくり さんぽする ききゅう",
      category: "vehicles",
      difficulty: difficultyFromCount(hotAirBalloonDots.length),
      inkColor: "#c94970",
      accentColor: "#ffd452",
      spineColor: "#c94970",
      closeLoop: true,
      dots: hotAirBalloonDots,
      svgContent: `
      ${bgCircle("#dff2ff", 0.76)}
      ${decoStar(124, 152, 11, "#ffd454")}
      ${decoStar(476, 166, 10, "#ffd454")}
      <line x1="274" y1="392" x2="274" y2="424" stroke="#8a5a2b" stroke-width="4.5"/>
      <line x1="326" y1="392" x2="326" y2="424" stroke="#8a5a2b" stroke-width="4.5"/>
      <path d="${smoothPath(balloonDome, true)}" fill="#ff7d9e" stroke="#852646" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 300 96 Q 238 224 274 392 L 326 392 Q 362 224 300 96 Z" fill="#ffe066" stroke="#852646" stroke-width="4"/>
      <path d="M 170 236 Q 300 264 430 236" fill="none" stroke="#75c8ff" stroke-width="14"/>
      <path d="${polyPath(balloonBasket, true)}" fill="#cf9254" stroke="#6e441c" stroke-width="5" stroke-linejoin="round"/>
      <line x1="264" y1="458" x2="336" y2="458" stroke="#8a5a2b" stroke-width="4"/>
    `
    },
    {
      id: "submarine",
      title: "もぐるせんすいかん",
      subtitle: "うみの そこを たんけんしよう",
      category: "vehicles",
      difficulty: difficultyFromCount(submarineDots.length),
      inkColor: "#c47d12",
      accentColor: "#ffe052",
      spineColor: "#c47d12",
      closeLoop: true,
      dots: submarineDots,
      svgContent: `
      ${bgCircle("#d4f0ff", 0.78)}
      <circle cx="136" cy="212" r="11" fill="#ffffff" stroke="#5cb8e3" stroke-width="3.5"/>
      <circle cx="164" cy="166" r="14" fill="#ffffff" stroke="#5cb8e3" stroke-width="3.5"/>
      <circle cx="468" cy="186" r="10" fill="#ffffff" stroke="#5cb8e3" stroke-width="3"/>
      <path d="${smoothPath(subOutline, true)}" fill="#ffd442" stroke="#8a540b" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="224" cy="336" r="24" fill="#b8ebff" stroke="#36669e" stroke-width="5"/>
      <circle cx="304" cy="336" r="24" fill="#b8ebff" stroke="#36669e" stroke-width="5"/>
      <circle cx="384" cy="336" r="24" fill="#b8ebff" stroke="#36669e" stroke-width="5"/>
      <rect x="254" y="246" width="110" height="16" rx="5" fill="#eb5b44"/>
    `
    },
    {
      id: "airplane",
      title: "そらとぶひこうき",
      subtitle: "くもの うえを びゅーんと とぶよ",
      category: "vehicles",
      difficulty: difficultyFromCount(airplaneDots.length),
      inkColor: "#2c6eb5",
      accentColor: "#ff7066",
      spineColor: "#2c6eb5",
      closeLoop: true,
      dots: airplaneDots,
      svgContent: `
      ${bgCircle("#dff2ff", 0.76)}
      <path d="${polyPath(planeWingTop, true)}" fill="#5ca8eb" stroke="#234d80" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(planeWingBot, true)}" fill="#5ca8eb" stroke="#234d80" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(planeTail, true)}" fill="#ff6b66" stroke="#852222" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(planeBody, true)}" fill="#ffffff" stroke="#234d80" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 118 286 Q 146 270 176 286 L 176 306 L 118 306 Z" fill="#8ad8ff" stroke="#234d80" stroke-width="4"/>
      <path d="${smoothPath(planeWin1, true)}" fill="#9ce0ff" stroke="#234d80" stroke-width="4"/>
      <path d="${smoothPath(planeWin2, true)}" fill="#9ce0ff" stroke="#234d80" stroke-width="4"/>
      <path d="${smoothPath(planeWin3, true)}" fill="#9ce0ff" stroke="#234d80" stroke-width="4"/>
    `
    },
    {
      id: "bus",
      title: "みんなのバス",
      subtitle: "みんなで のろうよ ニコニコバス",
      category: "vehicles",
      difficulty: difficultyFromCount(busDots.length),
      inkColor: "#d48216",
      accentColor: "#ffe052",
      spineColor: "#d48216",
      closeLoop: true,
      dots: busDots,
      svgContent: `
      ${bgCircle("#e8f7e8", 0.74)}
      <line x1="68" y1="444" x2="532" y2="444" stroke="#8a96a8" stroke-width="8" stroke-linecap="round"/>
      <path d="${polyPath(busSign, true)}" fill="#ff8f42" stroke="#8a4412" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(busBody, true)}" fill="#ffda52" stroke="#8a540b" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(busStripe, false)}" stroke="#ff7a42" stroke-width="16" stroke-linecap="round"/>
      <path d="${polyPath(busWin1, true)}" fill="#d4f2ff" stroke="#3c6687" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(busWin2, true)}" fill="#d4f2ff" stroke="#3c6687" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(busWin3, true)}" fill="#d4f2ff" stroke="#3c6687" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(busWheelL, true)}" fill="#353847" stroke="#1e202b" stroke-width="5"/>
      <circle cx="196" cy="396" r="18" fill="#e6ecf5"/>
      <path d="${smoothPath(busWheelR, true)}" fill="#353847" stroke="#1e202b" stroke-width="5"/>
      <circle cx="408" cy="396" r="18" fill="#e6ecf5"/>
    `
    },
    {
      id: "firetruck",
      title: "はしごしょうぼうしゃ",
      subtitle: "ウーウー かじを けしに いくよ",
      category: "vehicles",
      difficulty: difficultyFromCount(firetruckDots.length),
      inkColor: "#c92e2e",
      accentColor: "#ffd44d",
      spineColor: "#c92e2e",
      closeLoop: true,
      dots: firetruckDots,
      svgContent: `
      ${bgCircle("#ffecec", 0.74)}
      <line x1="64" y1="444" x2="536" y2="444" stroke="#8a96a8" stroke-width="8" stroke-linecap="round"/>
      <path d="${smoothPath(fireWater, false)}" fill="none" stroke="#62c4f5" stroke-width="8" stroke-linecap="round"/>
      <path d="${polyPath(fireLadder, true)}" fill="#f2f6fc" stroke="#475569" stroke-width="5" stroke-linejoin="round"/>
      <line x1="324" y1="206" x2="348" y2="238" stroke="#475569" stroke-width="5"/>
      <line x1="392" y1="160" x2="416" y2="192" stroke="#475569" stroke-width="5"/>
      <path d="${polyPath(fireSiren, true)}" fill="#ffe042" stroke="#9e620b" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(fireBody, true)}" fill="#eb3b3b" stroke="#7a1616" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(fireCabWin, true)}" fill="#d4f1ff" stroke="#3c6687" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(fireReel, true)}" fill="#ffd452" stroke="#8a540b" stroke-width="5"/>
      <circle cx="368" cy="326" r="12" fill="#eb3b3b"/>
      <path d="${smoothPath(fireWheelL, true)}" fill="#353847" stroke="#1e202b" stroke-width="5"/>
      <circle cx="188" cy="396" r="18" fill="#e6ecf5"/>
      <path d="${smoothPath(fireWheelR, true)}" fill="#353847" stroke="#1e202b" stroke-width="5"/>
      <circle cx="416" cy="396" r="18" fill="#e6ecf5"/>
    `
    },
    {
      id: "shinkansen",
      title: "はやいしんかんせん",
      subtitle: "ピカピカ ながれぼしみたいに はしるよ",
      category: "vehicles",
      difficulty: difficultyFromCount(shinkansenDots.length),
      inkColor: "#2463a8",
      accentColor: "#5cb8ff",
      spineColor: "#2463a8",
      closeLoop: true,
      dots: shinkansenDots,
      svgContent: `
      ${bgCircle("#e3f2ff", 0.76)}
      <path d="${polyPath(shinkSpeed, false)}" stroke="#7ec8ff" stroke-width="6" stroke-linecap="round" stroke-dasharray="28 18"/>
      <path d="${polyPath(shinkTrack, false)}" stroke="#6c7a8c" stroke-width="10" stroke-linecap="round"/>
      <path d="${smoothPath(shinkWheelL, true)}" fill="#353847" stroke="#1e202b" stroke-width="4"/>
      <path d="${smoothPath(shinkWheelR, true)}" fill="#353847" stroke="#1e202b" stroke-width="4"/>
      <path d="${smoothPath(shinkBody, true)}" fill="#ffffff" stroke="#1e4473" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(shinkStripe, false)}" stroke="#2d7dd2" stroke-width="16" stroke-linecap="round"/>
      <path d="${polyPath(shinkCockpit, true)}" fill="#354e75" stroke="#1e3454" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(shinkWin1, true)}" fill="#b8e6ff" stroke="#1e4473" stroke-width="4"/>
      <path d="${polyPath(shinkWin2, true)}" fill="#b8e6ff" stroke="#1e4473" stroke-width="4"/>
      <path d="${polyPath(shinkWin3, true)}" fill="#b8e6ff" stroke="#1e4473" stroke-width="4"/>
    `
    }
  ];

  // src/puzzles/vehiclesExtra.ts
  var ufoSaucer = [
    [104, 316],
    [184, 272],
    [300, 260],
    [416, 272],
    [496, 316],
    [428, 368],
    [300, 384],
    [172, 368]
  ];
  var ufoDome = arcPts(300, 268, 108, 92, 180, 360, 7);
  var ufoBeam = [
    [234, 388],
    [184, 492],
    [416, 492],
    [366, 388]
  ];
  var ufoDots = combineStrokes([
    { pts: ufoSaucer, closeLoop: true, labelOffset: 22, partName: "UFOのえんばん" },
    { pts: ufoDome, closeLoop: false, labelOffset: 20, partName: "ガラスのドーム" },
    { pts: ufoBeam, closeLoop: false, labelOffset: 19, partName: "ぴかぴかビーム" }
  ]);
  var heliBody = [
    [124, 326],
    [148, 256],
    [242, 224],
    [346, 236],
    [374, 296],
    [346, 362],
    [216, 372],
    [144, 362]
  ];
  var heliWindow = [
    [156, 306],
    [174, 256],
    [252, 244],
    [252, 312]
  ];
  var heliTail = [
    [366, 282],
    [476, 264],
    [496, 226],
    [512, 278],
    [478, 304],
    [366, 324]
  ];
  var heliRotor = [
    [104, 174],
    [264, 174],
    [424, 174]
  ];
  var heliMast = [
    [264, 174],
    [264, 224]
  ];
  var heliSkid = [
    [146, 416],
    [212, 424],
    [326, 424],
    [386, 412]
  ];
  var heliTailRotor = circlePts(496, 268, 24, 24, 4, -45);
  var helicopterDots = combineStrokes([
    { pts: heliBody, closeLoop: true, labelOffset: 22, partName: "ヘリのからだ" },
    { pts: heliWindow, closeLoop: true, labelOffset: 17, partName: "まえのまど" },
    { pts: heliTail, closeLoop: false, labelOffset: 20, partName: "うしろのしっぽ" },
    { pts: heliRotor, closeLoop: false, labelOffset: 19, partName: "おおきなプロペラ" },
    { pts: heliMast, closeLoop: false, labelOffset: 16, partName: "プロペラのじく" },
    { pts: heliSkid, closeLoop: false, labelOffset: 19, partName: "ちゃくりくのあし" },
    { pts: heliTailRotor, closeLoop: true, labelOffset: 16, partName: "うしろのプロペラ" }
  ]);
  var polBody = [
    [98, 384],
    [102, 308],
    [184, 292],
    [234, 212],
    [374, 212],
    [426, 292],
    [502, 308],
    [502, 384]
  ];
  var polSiren = [
    [272, 210],
    [280, 168],
    [324, 168],
    [332, 210]
  ];
  var polWinL = [
    [244, 228],
    [298, 228],
    [298, 286],
    [208, 286]
  ];
  var polWinR = [
    [316, 228],
    [368, 228],
    [404, 286],
    [316, 286]
  ];
  var polWheelL = circlePts(192, 392, 46, 46, 6, -90);
  var polWheelR = circlePts(412, 392, 46, 46, 6, -90);
  var polStripe = [
    [104, 344],
    [300, 344],
    [496, 344]
  ];
  var polFlash = [
    [248, 152],
    [302, 128],
    [356, 152]
  ];
  var policeCarDots = combineStrokes([
    { pts: polBody, closeLoop: true, labelOffset: 22, partName: "パトカーのボディ" },
    { pts: polSiren, closeLoop: false, labelOffset: 18, partName: "あかいサイレン" },
    { pts: polWinL, closeLoop: true, labelOffset: 17, partName: "うしろのまど" },
    { pts: polWinR, closeLoop: true, labelOffset: 17, partName: "まえのまど" },
    { pts: polWheelL, closeLoop: true, labelOffset: 18, partName: "うしろのタイヤ" },
    { pts: polWheelR, closeLoop: true, labelOffset: 18, partName: "まえのタイヤ" },
    { pts: polStripe, closeLoop: false, labelOffset: 17, partName: "しろくろライン" },
    { pts: polFlash, closeLoop: false, labelOffset: 18, partName: "ぴかぴかひかり" }
  ]);
  var excCab = [
    [124, 356],
    [124, 266],
    [192, 266],
    [212, 186],
    [316, 186],
    [334, 266],
    [334, 356]
  ];
  var excWin = [
    [226, 206],
    [302, 206],
    [314, 278],
    [212, 278]
  ];
  var excBoom1 = [
    [332, 276],
    [412, 152],
    [446, 174],
    [356, 306]
  ];
  var excBoom2 = [
    [418, 176],
    [478, 286],
    [448, 302],
    [398, 204]
  ];
  var excBucket = [
    [468, 294],
    [522, 336],
    [504, 404],
    [444, 412],
    [428, 356]
  ];
  var excTrack = [
    [124, 376],
    [336, 376],
    [364, 414],
    [336, 452],
    [124, 452],
    [96, 414]
  ];
  var excWheel1 = circlePts(148, 414, 24, 24, 4, -45);
  var excWheel2 = circlePts(230, 414, 24, 24, 4, -45);
  var excWheel3 = circlePts(312, 414, 24, 24, 4, -45);
  var excavatorDots = combineStrokes([
    { pts: excCab, closeLoop: true, labelOffset: 22, partName: "うんてんせき" },
    { pts: excWin, closeLoop: true, labelOffset: 17, partName: "まど" },
    { pts: excBoom1, closeLoop: true, labelOffset: 18, partName: "ながいアーム" },
    { pts: excBoom2, closeLoop: true, labelOffset: 18, partName: "うでのさき" },
    { pts: excBucket, closeLoop: true, labelOffset: 19, partName: "おおきなバケット" },
    { pts: excTrack, closeLoop: true, labelOffset: 20, partName: "キャタピラ" },
    { pts: excWheel1, closeLoop: true, labelOffset: 16, partName: "ひだりのしゃりん" },
    { pts: excWheel2, closeLoop: true, labelOffset: 16, partName: "まんなかのしゃりん" },
    { pts: excWheel3, closeLoop: true, labelOffset: 16, partName: "みぎのしゃりん" }
  ]);
  var shipHull = [
    [96, 354],
    [144, 360],
    [196, 366],
    [404, 366],
    [456, 346],
    [504, 326],
    [468, 444],
    [300, 448],
    [144, 444]
  ];
  var shipMast = [
    [300, 362],
    [300, 244],
    [300, 126]
  ];
  var shipMainSail = [
    [216, 178],
    [386, 178],
    [414, 260],
    [386, 336],
    [216, 336],
    [244, 260]
  ];
  var shipTopSail = [
    [242, 128],
    [358, 128],
    [374, 168],
    [226, 168]
  ];
  var shipFlag = [
    [300, 126],
    [376, 98],
    [356, 114],
    [376, 128]
  ];
  var shipPort1 = circlePts(208, 404, 20, 20, 4, -45);
  var shipPort2 = circlePts(300, 404, 20, 20, 4, -45);
  var shipPort3 = circlePts(392, 404, 20, 20, 4, -45);
  var shipWaves = [
    [78, 474],
    [152, 456],
    [226, 478],
    [300, 456],
    [374, 478],
    [448, 456],
    [522, 474]
  ];
  var shipSun = quadPts([112, 162], [142, 126], [178, 152], 3);
  var pirateShipDots = combineStrokes([
    { pts: shipHull, closeLoop: true, labelOffset: 22, partName: "おおきなふね" },
    { pts: shipMast, closeLoop: false, labelOffset: 17, partName: "マストのはしら" },
    { pts: shipMainSail, closeLoop: true, labelOffset: 19, partName: "おおきなほ" },
    { pts: shipTopSail, closeLoop: true, labelOffset: 17, partName: "うえのほ" },
    { pts: shipFlag, closeLoop: true, labelOffset: 17, partName: "ぼうけんのはた" },
    { pts: shipPort1, closeLoop: true, labelOffset: 16, partName: "ひだりのまるまど" },
    { pts: shipPort2, closeLoop: true, labelOffset: 16, partName: "まんなかのまるまど" },
    { pts: shipPort3, closeLoop: true, labelOffset: 16, partName: "みぎのまるまど" },
    { pts: shipWaves, closeLoop: false, labelOffset: 19, partName: "うみのなみ" },
    { pts: shipSun, closeLoop: false, labelOffset: 17, partName: "かもめ" }
  ]);
  var VEHICLE_PUZZLES_EXTRA = [
    {
      id: "ufo",
      title: "ぴかぴかUFO",
      subtitle: "ほしぞらを びゅーんと とぶ うちゅうせん",
      category: "vehicles",
      difficulty: difficultyFromCount(ufoDots.length),
      inkColor: "#5c46a8",
      accentColor: "#75e6d4",
      spineColor: "#5c46a8",
      closeLoop: true,
      dots: ufoDots,
      svgContent: `
      <defs>
        <linearGradient id="ufoGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c4b5fd"/>
          <stop offset="100%" stop-color="#7c5cd6"/>
        </linearGradient>
      </defs>
      ${bgCircle("#e8e4ff", 0.78)}
      ${decoStar(124, 156, 13, "#ffd454")}
      ${decoStar(474, 168, 12, "#ffd454")}
      ${decoStar(456, 444, 10, "#ff9ec2")}
      <path d="${polyPath(ufoBeam, true)}" fill="#fff29e" opacity="0.58"/>
      <path d="${smoothPath(ufoDome, false)} Z" fill="#b8f2ff" stroke="#3c5e85" stroke-width="5"/>
      <ellipse cx="268" cy="216" rx="22" ry="12" transform="rotate(-24 268 216)" fill="#ffffff" opacity="0.65"/>
      <path d="${smoothPath(ufoSaucer, true)}" fill="url(#ufoGrad)" stroke="#3b2675" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="192" cy="322" r="14" fill="#ffe052" stroke="#8a5a0b" stroke-width="3.5"/>
      <circle cx="300" cy="336" r="15" fill="#75f0c8" stroke="#1f755c" stroke-width="3.5"/>
      <circle cx="408" cy="322" r="14" fill="#ff85a8" stroke="#8a2448" stroke-width="3.5"/>
    `
    },
    {
      id: "helicopter",
      title: "くるくるヘリコプター",
      subtitle: "プロペラ まわして おそらを パトロール",
      category: "vehicles",
      difficulty: difficultyFromCount(helicopterDots.length),
      inkColor: "#2d7d6e",
      accentColor: "#ffd452",
      spineColor: "#2d7d6e",
      closeLoop: true,
      dots: helicopterDots,
      svgContent: `
      ${bgCircle("#dff5ff", 0.78)}
      <path d="${polyPath(heliSkid, false)}" fill="none" stroke="#475569" stroke-width="11" stroke-linecap="round"/>
      <line x1="212" y1="368" x2="212" y2="424" stroke="#475569" stroke-width="9" stroke-linecap="round"/>
      <line x1="316" y1="364" x2="316" y2="424" stroke="#475569" stroke-width="9" stroke-linecap="round"/>
      <path d="${polyPath(heliMast, false)}" stroke="#475569" stroke-width="12" stroke-linecap="round"/>
      <path d="${polyPath(heliRotor, false)}" stroke="#2e3a4d" stroke-width="12" stroke-linecap="round"/>
      <circle cx="264" cy="174" r="12" fill="#ffd452" stroke="#8a560b" stroke-width="4"/>
      <path d="${polyPath(heliTail, true)}" fill="#44b89d" stroke="#1d5c4e" stroke-width="5" stroke-linejoin="round"/>
      <path d="${smoothPath(heliTailRotor, true)}" fill="#ffd452" stroke="#8a560b" stroke-width="4"/>
      <path d="${smoothPath(heliBody, true)}" fill="#44b89d" stroke="#1d5c4e" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(heliWindow, true)}" fill="#c9f2ff" stroke="#1d5c4e" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="272" y="294" width="66" height="22" rx="8" fill="#ffd452" stroke="#8a560b" stroke-width="3.5"/>
    `
    },
    {
      id: "police_car",
      title: "まもるよパトカー",
      subtitle: "サイレン ぴかぴか まちの ヒーロー",
      category: "vehicles",
      difficulty: difficultyFromCount(policeCarDots.length),
      inkColor: "#2c3a59",
      accentColor: "#eb4444",
      spineColor: "#2c3a59",
      closeLoop: true,
      dots: policeCarDots,
      svgContent: `
      ${bgCircle("#e6f0ff", 0.78)}
      <path d="${polyPath(polFlash, false)}" fill="none" stroke="#ffd452" stroke-width="7" stroke-linecap="round" stroke-dasharray="12 10"/>
      <path d="${polyPath(polSiren, true)}" fill="#eb3b3b" stroke="#7a1616" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(polBody, true)}" fill="#ffffff" stroke="#1e2638" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 100 344 L 500 344 L 500 384 L 100 384 Z" fill="#2c3345"/>
      <path d="${polyPath(polWinL, true)}" fill="#c4ebff" stroke="#1e2638" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(polWinR, true)}" fill="#c4ebff" stroke="#1e2638" stroke-width="4.5" stroke-linejoin="round"/>
      ${decoStar(300, 318, 16, "#ffd452")}
      <path d="${smoothPath(polWheelL, true)}" fill="#262a36" stroke="#14171f" stroke-width="5"/>
      <circle cx="192" cy="392" r="20" fill="#e6ecf5"/>
      <path d="${smoothPath(polWheelR, true)}" fill="#262a36" stroke="#14171f" stroke-width="5"/>
      <circle cx="412" cy="392" r="20" fill="#e6ecf5"/>
    `
    },
    {
      id: "excavator",
      title: "ちからもちショベルカー",
      subtitle: "ザクザク つちを ほる はたらく くるま",
      category: "vehicles",
      difficulty: difficultyFromCount(excavatorDots.length),
      inkColor: "#b87a0e",
      accentColor: "#ffd43b",
      spineColor: "#b87a0e",
      closeLoop: true,
      dots: excavatorDots,
      svgContent: `
      ${bgCircle("#fff5d6", 0.76)}
      <ellipse cx="300" cy="466" rx="200" ry="24" fill="#d4b48c" opacity="0.65"/>
      <path d="${polyPath(excBoom1, true)}" fill="#ffca28" stroke="#7d4f0a" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(excBoom2, true)}" fill="#ffb820" stroke="#7d4f0a" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(excBucket, true)}" fill="#5c6878" stroke="#2c3340" stroke-width="5" stroke-linejoin="round"/>
      <path d="${polyPath(excCab, true)}" fill="#ffd43b" stroke="#7d4f0a" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${polyPath(excWin, true)}" fill="#c4ebff" stroke="#365c7d" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${polyPath(excTrack, true)}" fill="#3e4554" stroke="#1e222b" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(excWheel1, true)}" fill="#ffd43b" stroke="#1e222b" stroke-width="4.5"/>
      <path d="${smoothPath(excWheel2, true)}" fill="#ffd43b" stroke="#1e222b" stroke-width="4.5"/>
      <path d="${smoothPath(excWheel3, true)}" fill="#ffd43b" stroke="#1e222b" stroke-width="4.5"/>
    `
    },
    {
      id: "pirate_ship",
      title: "ぼうけんのほせん",
      subtitle: "たからじまへ しゅっぱつ！ おおきな ほせん",
      category: "vehicles",
      difficulty: difficultyFromCount(pirateShipDots.length),
      inkColor: "#7a4424",
      accentColor: "#eb4d5c",
      spineColor: "#7a4424",
      closeLoop: true,
      dots: pirateShipDots,
      svgContent: `
      ${bgCircle("#dff4ff", 0.78)}
      <path d="${smoothPath(shipSun, false)}" fill="none" stroke="#36628a" stroke-width="4.5" stroke-linecap="round"/>
      <path d="${polyPath(shipMast, false)}" stroke="#6e3e1c" stroke-width="12" stroke-linecap="round"/>
      <path d="${polyPath(shipFlag, true)}" fill="#eb4444" stroke="#7a1b1b" stroke-width="4" stroke-linejoin="round"/>
      <path d="${smoothPath(shipTopSail, true)}" fill="#fffaf0" stroke="#8c6d4f" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${smoothPath(shipMainSail, true)}" fill="#fffaf0" stroke="#8c6d4f" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 236 244 L 404 244 L 398 280 L 236 280 Z" fill="#eb4444" opacity="0.88"/>
      <path d="${polyPath(shipHull, true)}" fill="#a65c2e" stroke="#592c12" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="${smoothPath(shipPort1, true)}" fill="#ffd452" stroke="#592c12" stroke-width="4"/>
      <path d="${smoothPath(shipPort2, true)}" fill="#ffd452" stroke="#592c12" stroke-width="4"/>
      <path d="${smoothPath(shipPort3, true)}" fill="#ffd452" stroke="#592c12" stroke-width="4"/>
      <path d="${smoothPath(shipWaves, false)} L 522 528 L 78 528 Z" fill="#68c2f5" stroke="#2d7ab8" stroke-width="4.5" stroke-linejoin="round"/>
    `
    }
  ];

  // src/puzzles.ts
  var ALL_RAW = [
    ...SEA_BUG_PUZZLES,
    ...SEA_BUG_PUZZLES_EXTRA,
    ...ANIMAL_PUZZLES,
    ...ANIMAL_PUZZLES_EXTRA,
    ...VEHICLE_PUZZLES,
    ...VEHICLE_PUZZLES_EXTRA,
    ...FOOD_PUZZLES,
    ...FOOD_PUZZLES_EXTRA,
    ...NATURE_PUZZLES,
    ...NATURE_PUZZLES_EXTRA,
    ...EVERYDAY_PUZZLES,
    ...EVERYDAY_PUZZLES_EXTRA
  ];
  var DIFF_ORDER = { easy: 0, medium: 1, hard: 2 };
  var PUZZLES = [...ALL_RAW].sort((a, b) => {
    if (a.id === "whale") return -1;
    if (b.id === "whale") return 1;
    const diffCmp = DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty];
    if (diffCmp !== 0) return diffCmp;
    return a.dots.length - b.dots.length;
  });

  // src/printSheet.ts
  function computeLabelPos(dots, index, radius) {
    const dot = dots[index];
    if (typeof dot.lx === "number" && typeof dot.ly === "number") {
      return { x: dot.x + dot.lx, y: dot.y + dot.ly };
    }
    const dx = dot.x - 300;
    const dy = dot.y - 300;
    const len = Math.hypot(dx, dy) || 1;
    return {
      x: dot.x + dx / len * radius,
      y: dot.y + dy / len * radius
    };
  }
  function buildStarPolygonPoints(cx, cy, outerR, innerR) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = i * Math.PI / 5 - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }
  function buildPrintWorksheetSvg(puzzle, mode, svgClass = "print-svg") {
    const count = puzzle.dots.length;
    const strokes = getStrokes(puzzle.dots, puzzle.closeLoop);
    const isMultiStroke = strokes.length > 1;
    const strokeStarts = new Set(strokes.map((s) => s.start));
    const disconnectedEnds = /* @__PURE__ */ new Set();
    if (isMultiStroke) {
      for (let s = 0; s < strokes.length - 1; s++) {
        disconnectedEnds.add(strokes[s].end);
      }
    }
    const fontSize = count >= 48 ? 13.5 : count >= 34 ? 15 : 16.5;
    const dotRadius = count >= 48 ? 3.8 : 4.4;
    const startRadius = count >= 48 ? 6.2 : 7;
    const stopHalf = count >= 48 ? 4.8 : 5.4;
    const strokeW = 4.4;
    const dotsMarkup = puzzle.dots.map((dot, idx) => {
      const rawLabel = getDotLabel(idx, mode);
      const pos = computeLabelPos(puzzle.dots, idx, 21);
      const isStart = strokeStarts.has(idx);
      const isRestart = isStart && idx > 0;
      const isStop = disconnectedEnds.has(idx);
      let markerSvg = "";
      let displayLabel = rawLabel;
      if (isStop) {
        const outerHalf = stopHalf + 3.4;
        markerSvg = `
          <rect x="${(dot.x - outerHalf).toFixed(1)}" y="${(dot.y - outerHalf).toFixed(1)}"
            width="${(outerHalf * 2).toFixed(1)}" height="${(outerHalf * 2).toFixed(1)}" rx="2.4"
            fill="#ffffff" stroke="#111111" stroke-width="1.8" />
          <rect x="${(dot.x - stopHalf).toFixed(1)}" y="${(dot.y - stopHalf).toFixed(1)}"
            width="${(stopHalf * 2).toFixed(1)}" height="${(stopHalf * 2).toFixed(1)}" rx="1.2"
            fill="#111111" />
        `;
        displayLabel = `${rawLabel}■`;
      } else if (isStart) {
        const ringR = startRadius + 3.8;
        const starPts = buildStarPolygonPoints(dot.x, dot.y, startRadius, startRadius * 0.46);
        markerSvg = `
          <circle cx="${dot.x}" cy="${dot.y}" r="${ringR.toFixed(1)}"
            fill="#ffffff" stroke="#111111" stroke-width="1.6" stroke-dasharray="3.2 2.2" />
          <polygon points="${starPts}" fill="#111111" />
        `;
        if (isRestart || isMultiStroke) {
          displayLabel = `★${rawLabel}`;
        }
      } else {
        markerSvg = `<circle cx="${dot.x}" cy="${dot.y}" r="${dotRadius}" fill="#111111" />`;
      }
      return `
        <g>
          ${markerSvg}
          <text x="${pos.x.toFixed(1)}" y="${pos.y.toFixed(1)}"
            text-anchor="middle" dominant-baseline="central"
            font-size="${fontSize}" font-weight="700"
            fill="#111111" stroke="#ffffff" stroke-width="${strokeW}" paint-order="stroke"
            font-family="'Varela Round', 'Hiragino Maru Gothic ProN', 'Yu Gothic', sans-serif">${displayLabel}</text>
        </g>
      `;
    }).join("");
    const startGuide = puzzle.dots.length >= 2 && !puzzle.dots[1].newStroke ? `<line x1="${puzzle.dots[0].x}" y1="${puzzle.dots[0].y}" x2="${puzzle.dots[1].x}" y2="${puzzle.dots[1].y}" stroke="#777777" stroke-width="1.8" stroke-dasharray="5 5" />` : "";
    return `
    <svg viewBox="0 0 600 600" class="${svgClass}" xmlns="http://www.w3.org/2000/svg">
      <rect x="14" y="14" width="572" height="572" rx="18" fill="#ffffff" stroke="#222222" stroke-width="2" />
      <rect x="22" y="22" width="556" height="556" rx="13" fill="none" stroke="#888888" stroke-width="1" stroke-dasharray="4 4" />
      ${startGuide}
      ${dotsMarkup}
    </svg>
  `;
  }
  function renderPrintSheet(container, puzzle, mode) {
    const rangeText = getModeRangeText(mode, puzzle.dots.length);
    const diffLabel = DIFFICULTY_META[puzzle.difficulty].label;
    const count = puzzle.dots.length;
    const strokes = getStrokes(puzzle.dots, puzzle.closeLoop);
    const isMultiStroke = strokes.length > 1;
    const stopIconSvg = `
    <svg class="print-legend-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3" fill="#ffffff" stroke="#111111" stroke-width="2.2" />
      <rect x="7" y="7" width="10" height="10" rx="1.5" fill="#111111" />
    </svg>
  `;
    const startIconSvg = `
    <svg class="print-legend-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#ffffff" stroke="#111111" stroke-width="1.8" stroke-dasharray="3.2 2.2" />
      <polygon points="${buildStarPolygonPoints(12, 12, 6.4, 3)}" fill="#111111" />
    </svg>
  `;
    const legendMarkup = isMultiStroke ? `
      <div class="print-legend">
        <span class="print-legend-item">${stopIconSvg}<span><strong>■ つき</strong>：ここで おわり（つぎの ばんごうとは つながないよ！）</span></span>
        <span class="print-legend-item">${startIconSvg}<span><strong>★ つき</strong>：べつの ところから さいスタート！（ぜんぶで ${strokes.length} パーツ）</span></span>
      </div>
    ` : "";
    container.innerHTML = `
    <div class="print-page${isMultiStroke ? " has-legend" : ""}">
      <div class="print-header">
        <div class="print-title-block">
          <div class="print-brand">つながる！点つなぎパズル（${diffLabel}・${count}てん）</div>
          <h1 class="print-puzzle-title">${escapeHtml(puzzle.title)}</h1>
          <div class="print-meta">モード：${rangeText}　／　じゅんばんに せんを つないでみよう！</div>
        </div>
        <div class="print-name-box">なまえ：______________________</div>
      </div>
      ${legendMarkup}
      <div class="print-frame">
        ${buildPrintWorksheetSvg(puzzle, mode, "print-svg")}
      </div>
      <div class="print-footer">
        スタートの点（${getDotLabel(0, mode)}）から ${getDotLabel(puzzle.dots.length - 1, mode)} までつなぐと、なにがあらわれるかな？
      </div>
    </div>
  `;
  }
  function triggerPuzzlePrint(container, puzzle, mode) {
    renderPrintSheet(container, puzzle, mode);
    window.print();
  }

  // src/main.ts
  var SAVE_KEY = "tentsunagi_save_v1";
  var FX_LOCAL_STORAGE_KEY = "tentsunagi_fx_style_v1";
  var DEFAULT_FX_MARK = "star";
  var DEFAULT_FX_COLOR_THEME = "rainbow";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completedIds: [],
    modePreference: "numbers",
    lastPuzzleId: PUZZLES[0].id,
    fxMark: DEFAULT_FX_MARK,
    fxColorTheme: DEFAULT_FX_COLOR_THEME
  };
  var DotToDotGame = class {
    constructor() {
      __publicField(this, "audio", new StorybookAudio());
      __publicField(this, "saveData", { ...DEFAULT_SAVE, completedIds: [] });
      __publicField(this, "customRecords", []);
      __publicField(this, "customPuzzles", []);
      __publicField(this, "screen", "title");
      __publicField(this, "createReturnScreen", "title");
      __publicField(this, "pendingDeleteId", null);
      __publicField(this, "currentPuzzle", PUZZLES[0]);
      __publicField(this, "activeMode", "numbers");
      __publicField(this, "fxMark", DEFAULT_FX_MARK);
      __publicField(this, "fxColorTheme", DEFAULT_FX_COLOR_THEME);
      __publicField(this, "paused", false);
      __publicField(this, "userHasInteracted", false);
      // Bookshelf filters
      __publicField(this, "filterCategory", "all");
      __publicField(this, "filterDifficulty", "all");
      // Quick Print Picker modal state
      __publicField(this, "printModalOpen", false);
      __publicField(this, "printModalPuzzle", PUZZLES[0]);
      __publicField(this, "printModalCategory", "all");
      // FX Style Picker modal state
      __publicField(this, "fxModalOpen", false);
      __publicField(this, "puzzleCanvas");
      __publicField(this, "createEditor");
      __publicField(this, "celebrationFx");
      __publicField(this, "coloring");
      __publicField(this, "bgStarsLayer");
      // DOM references
      __publicField(this, "screenTitle", document.getElementById("screen-title"));
      __publicField(this, "screenBookshelf", document.getElementById("screen-bookshelf"));
      __publicField(this, "screenPlaying", document.getElementById("screen-playing"));
      __publicField(this, "screenCreate", document.getElementById("screen-create"));
      __publicField(this, "storybookPage", document.getElementById("storybook-page"));
      __publicField(this, "pageFlipOverlay", document.getElementById("page-flip-overlay"));
      __publicField(this, "screenTransitionVeil", document.getElementById("screen-transition-veil"));
      __publicField(this, "celebrationCanvasEl", document.getElementById("celebration-canvas"));
      __publicField(this, "svgLayer", document.getElementById("puzzle-svg-layer"));
      __publicField(this, "canvasEl", document.getElementById("puzzle-canvas"));
      __publicField(this, "createCanvasEl", document.getElementById("create-canvas"));
      __publicField(this, "printSheet", document.getElementById("print-sheet"));
      __publicField(this, "printModal", document.getElementById("print-modal"));
      __publicField(this, "fxModal", document.getElementById("fx-modal"));
      __publicField(this, "fxModalCard", document.querySelector("#fx-modal .fx-modal-card"));
      __publicField(this, "printPreviewBox", document.getElementById("print-preview-box"));
      __publicField(this, "printPreviewName", document.getElementById("print-preview-name"));
      __publicField(this, "printPreviewMeta", document.getElementById("print-preview-meta"));
      __publicField(this, "printCatSelect", document.getElementById("print-cat-select"));
      __publicField(this, "printPuzzleList", document.getElementById("print-puzzle-list"));
      __publicField(this, "titleProgressBadge", document.getElementById("title-progress-badge"));
      __publicField(this, "titleDiffGrid", document.getElementById("title-diff-entrances"));
      __publicField(this, "titleThemeGrid", document.getElementById("title-theme-entrances"));
      __publicField(this, "shelfScroll", document.querySelector("#screen-bookshelf .bookshelf-scroll"));
      __publicField(this, "shelfGrid", document.getElementById("bookshelf-grid"));
      __publicField(this, "shelfProgress", document.getElementById("shelf-progress"));
      __publicField(this, "tabCustomBooks", document.getElementById("tab-custom-books"));
      __publicField(this, "filterCountEl", document.getElementById("filter-count"));
      __publicField(this, "puzzleTitleEl", document.getElementById("puzzle-title"));
      __publicField(this, "puzzleProgressEl", document.getElementById("puzzle-progress"));
      __publicField(this, "hintPill", document.getElementById("hint-pill"));
      __publicField(this, "completeBanner", document.getElementById("complete-banner"));
      __publicField(this, "completeTitle", document.getElementById("complete-title"));
      __publicField(this, "coloringToolbar", document.getElementById("coloring-toolbar"));
      __publicField(this, "coloringPaletteEl", document.getElementById("coloring-palette"));
      __publicField(this, "coloringActiveDot", document.getElementById("coloring-active-dot"));
      __publicField(this, "coloringActiveName", document.getElementById("coloring-active-name"));
      __publicField(this, "btnColorUndo", document.getElementById("btn-color-undo"));
      __publicField(this, "btnColorReset", document.getElementById("btn-color-reset"));
      // Create Mode DOM references
      __publicField(this, "createStatusBadge", document.getElementById("create-status-badge"));
      __publicField(this, "createHintPill", document.getElementById("create-hint-pill"));
      __publicField(this, "createTitleInput", document.getElementById("create-title-input"));
      __publicField(this, "btnCreateToolTap", document.getElementById("btn-create-tool-tap"));
      __publicField(this, "btnCreateToolDraw", document.getElementById("btn-create-tool-draw"));
      __publicField(this, "btnCreateNextStroke", document.getElementById("btn-create-next-stroke"));
      __publicField(this, "btnCreateCloseLoop", document.getElementById("btn-create-close-loop"));
      __publicField(this, "createThemeRow", document.getElementById("create-theme-row"));
      __publicField(this, "btnCreateUndo", document.getElementById("btn-create-undo"));
      __publicField(this, "btnCreateClear", document.getElementById("btn-create-clear"));
      __publicField(this, "btnCreateSave", document.getElementById("btn-create-save"));
      __publicField(this, "isCoarsePointer", window.matchMedia?.("(pointer: coarse)").matches ?? false);
      __publicField(this, "lastRafTime", 0);
      __publicField(this, "pageTurnTimeout", null);
      __publicField(this, "screenVeilTimeout", null);
      this.bgStarsLayer = document.getElementById("bg-stars-layer");
      this.initBgStars();
      this.customRecords = loadCustomRecordsSync();
      this.rebuildCustomPuzzles();
      this.celebrationFx = new CelebrationOverlay(this.celebrationCanvasEl);
      this.coloring = new ColoringController(this.svgLayer, {
        onPaint: (colorIndex) => {
          this.userHasInteracted = true;
          this.audio.unlockAndStartBgm();
          this.audio.playPaintDab(colorIndex);
          this.syncGameHandle();
        },
        onHistoryChange: (canUndo, hasEdits) => {
          this.btnColorUndo.disabled = !canUndo;
          this.btnColorReset.disabled = !hasEdits;
          this.syncGameHandle();
        }
      });
      this.initColoringPalette();
      this.puzzleCanvas = new PuzzleCanvas(
        this.canvasEl,
        this.currentPuzzle,
        this.activeMode,
        {
          onFirstInteraction: () => {
            this.userHasInteracted = true;
            this.audio.unlockAndStartBgm();
          },
          onConnect: (connectedIdx, total) => {
            this.audio.playConnect(connectedIdx, total);
            this.updatePuzzleHud();
            this.syncGameHandle();
          },
          onWrongTap: () => {
            this.audio.playWrong();
          },
          onComplete: () => {
            this.handlePuzzleComplete();
          }
        }
      );
      this.createEditor = new CreateEditorController(this.createCanvasEl, {
        onFirstInteraction: () => {
          this.userHasInteracted = true;
          this.audio.unlockAndStartBgm();
        },
        onDotAdded: (totalDots) => {
          this.audio.playConnect(totalDots - 1, Math.max(totalDots, 12));
        },
        onStrokeComplete: () => {
          this.audio.playClick();
        },
        onStateChange: () => {
          this.updateCreateUi();
          this.syncGameHandle();
        },
        onFeedback: (msg) => {
          if (this.createHintPill) {
            this.createHintPill.textContent = msg;
          }
        }
      });
      this.initCreateThemeSwatches();
      this.loadLocalFxStyle();
      this.applyFxStyleToRenderers();
      this.bindUi();
      this.registerWindowGame();
      this.resolveActiveMode();
      this.createEditor.setNumberingMode(this.activeMode);
      this.updateModeButtons();
      this.updateFxStyleUi();
      this.updateMuteButtons();
      this.updateCreateUi();
      this.updateTitleProgress();
      this.renderTitleEntrances();
      this.renderBookshelf();
      this.loadPuzzleIntoStage(this.currentPuzzle, false);
      this.handleResize();
      this.syncGameHandle();
      window.addEventListener("resize", () => this.handleResize());
      this.lastRafTime = performance.now();
      requestAnimationFrame((now) => this.loop(now));
      void this.bootstrap();
    }
    rebuildCustomPuzzles() {
      this.customPuzzles = this.customRecords.map((rec) => buildPuzzleFromCustomRecord(rec));
    }
    getAllPuzzles() {
      return [...this.customPuzzles, ...PUZZLES];
    }
    async bootstrap() {
      const [, loadedCustom] = await Promise.all([
        this.audio.init(),
        loadCustomRecordsAsync(),
        document.fonts?.ready.catch(() => void 0)
      ]);
      if (loadedCustom.length > 0 && this.customRecords.length === 0) {
        this.customRecords = loadedCustom;
        this.rebuildCustomPuzzles();
      } else if (loadedCustom.length > this.customRecords.length) {
        this.customRecords = loadedCustom;
        this.rebuildCustomPuzzles();
      }
      await this.loadPersistentSave();
      this.resolveActiveMode();
      this.createEditor.setNumberingMode(this.activeMode);
      this.applyFxStyleToRenderers();
      this.updateModeButtons();
      this.updateFxStyleUi();
      this.updateMuteButtons();
      this.updateCreateUi();
      this.updateTitleProgress();
      this.renderTitleEntrances();
      this.renderBookshelf();
      if (!this.userHasInteracted) {
        this.loadPuzzleIntoStage(this.currentPuzzle, false);
      }
      this.syncGameHandle();
      registerAutoSave(
        () => ({
          [SAVE_KEY]: this.saveData
        }),
        { intervalMs: 12e3 }
      );
    }
    loadLocalFxStyle() {
      try {
        const raw = window.localStorage?.getItem(FX_LOCAL_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (isValidFxMark(parsed?.mark)) {
          this.fxMark = parsed.mark;
        }
        if (isValidFxColorTheme(parsed?.colorTheme)) {
          this.fxColorTheme = parsed.colorTheme;
        }
        this.saveData.fxMark = this.fxMark;
        this.saveData.fxColorTheme = this.fxColorTheme;
      } catch {
      }
    }
    saveLocalFxStyle() {
      try {
        window.localStorage?.setItem(
          FX_LOCAL_STORAGE_KEY,
          JSON.stringify({ mark: this.fxMark, colorTheme: this.fxColorTheme })
        );
      } catch {
      }
    }
    async loadPersistentSave() {
      try {
        const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
        const allPuzzles = this.getAllPuzzles();
        const validIds = new Set(allPuzzles.map((p) => p.id));
        const completed = Array.isArray(loaded?.completedIds) ? loaded.completedIds.filter((id) => typeof id === "string" && validIds.has(id)) : [];
        const modePref = this.isValidModePreference(loaded?.modePreference) ? loaded.modePreference : DEFAULT_SAVE.modePreference;
        const lastId = typeof loaded?.lastPuzzleId === "string" && validIds.has(loaded.lastPuzzleId) ? loaded.lastPuzzleId : PUZZLES[0].id;
        if (!this.userHasInteracted) {
          if (isValidFxMark(loaded?.fxMark)) {
            this.fxMark = loaded.fxMark;
          }
          if (isValidFxColorTheme(loaded?.fxColorTheme)) {
            this.fxColorTheme = loaded.fxColorTheme;
          }
        }
        this.saveData = {
          schemaVersion: 1,
          completedIds: Array.from(new Set(completed)),
          modePreference: modePref,
          lastPuzzleId: lastId,
          fxMark: this.fxMark,
          fxColorTheme: this.fxColorTheme
        };
        if (!this.userHasInteracted) {
          const found = allPuzzles.find((p) => p.id === this.saveData.lastPuzzleId);
          if (found) {
            this.currentPuzzle = found;
          }
        }
      } catch {
        this.saveData = {
          ...DEFAULT_SAVE,
          completedIds: [],
          fxMark: this.fxMark,
          fxColorTheme: this.fxColorTheme
        };
      }
    }
    isValidModePreference(v) {
      return v === "numbers" || v === "abc" || v === "hiragana" || v === "random";
    }
    persistSave() {
      void saveState(SAVE_KEY, this.saveData).catch(() => void 0);
    }
    updateTitleProgress() {
      if (!this.titleProgressBadge) return;
      const total = this.getAllPuzzles().length;
      this.titleProgressBadge.textContent = `★ ${this.saveData.completedIds.length} / ${total} さつ かんせい`;
    }
    renderTitleEntrances() {
      const doneSet = new Set(this.saveData.completedIds);
      if (this.titleDiffGrid) {
        const diffs = [
          { id: "easy", stars: "★" },
          { id: "medium", stars: "★★" },
          { id: "hard", stars: "★★★" }
        ];
        this.titleDiffGrid.innerHTML = "";
        const frag = document.createDocumentFragment();
        for (const { id, stars } of diffs) {
          const meta = DIFFICULTY_META[id];
          const matching = PUZZLES.filter((p) => p.difficulty === id);
          const doneCount = matching.filter((p) => doneSet.has(p.id)).length;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "diff-entrance-btn";
          btn.dataset.entranceDifficulty = id;
          btn.setAttribute("aria-label", `${meta.label}（${meta.range}）の絵本をえらぶ`);
          btn.innerHTML = `
          <span class="diff-entrance-main">
            <span class="diff-entrance-label">
              <span class="diff-entrance-stars" aria-hidden="true">${stars}</span>
              <span>${meta.label}</span>
            </span>
            <span class="diff-entrance-range">${meta.range}</span>
          </span>
          <span class="diff-entrance-count">${doneCount}/${matching.length} さつ</span>
        `;
          btn.addEventListener("click", () => {
            this.userHasInteracted = true;
            this.audio.unlockAndStartBgm();
            this.audio.playPageTurn();
            this.openBookshelfWithFilter({ category: "all", difficulty: id });
          });
          frag.appendChild(btn);
        }
        this.titleDiffGrid.appendChild(frag);
      }
      if (this.titleThemeGrid) {
        this.titleThemeGrid.innerHTML = "";
        const frag = document.createDocumentFragment();
        for (const cat of CATEGORIES) {
          const matching = PUZZLES.filter((p) => p.category === cat.id);
          const doneCount = matching.filter((p) => doneSet.has(p.id)).length;
          const allDone = matching.length > 0 && doneCount === matching.length;
          const sample = matching[0];
          const coverSvg = sample ? sample.svgContent.replace(/\bid="([^"]+)"/g, `id="cover-${cat.id}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#cover-${cat.id}-$1)`) : "";
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = allDone ? "theme-book-card all-done" : "theme-book-card";
          btn.dataset.entranceCategory = cat.id;
          btn.style.setProperty("--theme-color", cat.color);
          btn.setAttribute("aria-label", `${cat.label}の絵本をえらぶ（${matching.length}さつ）`);
          const titleHtml = cat.label.replace(/・/g, "・<wbr>");
          btn.innerHTML = `
          <span class="theme-book-cover-art" aria-hidden="true">
            <svg viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">${coverSvg}</svg>
            <span class="theme-book-icon">${cat.icon}</span>
          </span>
          <span class="theme-book-title">${titleHtml}</span>
          <span class="theme-book-count">${allDone ? "★ コンプ" : `${doneCount}/${matching.length} さつ`}</span>
        `;
          btn.addEventListener("click", () => {
            this.userHasInteracted = true;
            this.audio.unlockAndStartBgm();
            this.audio.playPageTurn();
            this.openBookshelfWithFilter({ category: cat.id, difficulty: "all" });
          });
          frag.appendChild(btn);
        }
        this.titleThemeGrid.appendChild(frag);
      }
    }
    openBookshelfWithFilter(opts) {
      if (opts?.category !== void 0) {
        this.filterCategory = opts.category;
      }
      if (opts?.difficulty !== void 0) {
        this.filterDifficulty = opts.difficulty;
      }
      this.updateFilterButtons();
      this.renderBookshelf();
      if (this.shelfScroll) {
        this.shelfScroll.scrollTop = 0;
      }
      this.showScreen("bookshelf");
    }
    initBgStars() {
      if (!this.bgStarsLayer) return;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 36; i++) {
        const star = document.createElement("span");
        star.className = "bg-star";
        const size = (2 + Math.random() * 3.4).toFixed(1);
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
        star.style.top = `${(Math.random() * 82).toFixed(2)}%`;
        star.style.setProperty("--twinkle-dur", `${(2.4 + Math.random() * 3).toFixed(2)}s`);
        star.style.setProperty("--twinkle-delay", `${(-Math.random() * 4).toFixed(2)}s`);
        frag.appendChild(star);
      }
      this.bgStarsLayer.innerHTML = "";
      this.bgStarsLayer.appendChild(frag);
    }
    handleResize() {
      this.puzzleCanvas.resize();
      this.createEditor.resize();
      this.celebrationFx.resize();
    }
    bindUi() {
      document.getElementById("btn-start")?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playPageFlipFlutter(3);
        this.openPuzzle(this.currentPuzzle.id, true);
      });
      document.getElementById("btn-title-create")?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playPageTurn();
        this.openCreateMode("title");
      });
      document.getElementById("btn-shelf-create")?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playPageTurn();
        this.openCreateMode("bookshelf");
      });
      document.getElementById("btn-title-shelf")?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playPageTurn();
        this.openBookshelfWithFilter({ category: "all", difficulty: "all" });
      });
      document.getElementById("btn-title-print")?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.openPrintModal("all");
      });
      document.getElementById("btn-shelf-print")?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.openPrintModal(this.filterCategory);
      });
      document.getElementById("btn-shelf-home")?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playPageTurn();
        this.showScreen("title");
      });
      document.getElementById("btn-print-modal-close")?.addEventListener("click", () => {
        this.audio.playClick();
        this.closePrintModal();
      });
      document.getElementById("btn-print-modal-cancel")?.addEventListener("click", () => {
        this.audio.playClick();
        this.closePrintModal();
      });
      this.printModal?.addEventListener("click", (e) => {
        if (e.target === this.printModal) {
          this.audio.playClick();
          this.closePrintModal();
        }
      });
      this.printCatSelect?.addEventListener("change", () => {
        const val = this.printCatSelect.value;
        this.printModalCategory = val || "all";
        this.audio.playClick();
        this.renderPrintModalList();
      });
      document.getElementById("btn-print-random")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        const pool = this.getPrintModalPuzzles();
        if (pool.length === 0) return;
        const candidates = pool.length > 1 ? pool.filter((p) => p.id !== this.printModalPuzzle.id) : pool;
        this.printModalPuzzle = candidates[Math.floor(Math.random() * candidates.length)];
        this.renderPrintModalPreview();
        this.renderPrintModalList(true);
      });
      document.getElementById("btn-modal-print")?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        triggerPuzzlePrint(this.printSheet, this.printModalPuzzle, this.activeMode);
      });
      document.getElementById("btn-back-shelf")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playPageTurn();
        this.renderBookshelf();
        this.showScreen("bookshelf");
      });
      document.getElementById("btn-hint")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.puzzleCanvas.pulseHint();
      });
      document.getElementById("btn-reset")?.addEventListener("click", () => {
        this.closeFxModal();
        this.audio.unlockAndStartBgm();
        this.audio.playPageTurn();
        this.loadPuzzleIntoStage(this.currentPuzzle, true);
      });
      const handlePrint = () => {
        this.closeFxModal();
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        triggerPuzzlePrint(this.printSheet, this.currentPuzzle, this.activeMode);
      };
      document.getElementById("btn-print")?.addEventListener("click", handlePrint);
      document.getElementById("btn-complete-print")?.addEventListener("click", handlePrint);
      document.getElementById("btn-coloring")?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.enterColoringMode();
      });
      document.getElementById("btn-next-puzzle")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playPageFlipFlutter(3);
        const list = this.getFilteredPuzzles();
        const pool = list.length > 0 ? list : PUZZLES;
        const idx = pool.findIndex((p) => p.id === this.currentPuzzle.id);
        const next = pool[(idx + 1) % pool.length];
        this.openPuzzle(next.id, true);
      });
      document.getElementById("btn-replay")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playPageTurn();
        this.loadPuzzleIntoStage(this.currentPuzzle, true);
      });
      document.getElementById("btn-complete-shelf")?.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playPageTurn();
        this.renderBookshelf();
        this.showScreen("bookshelf");
      });
      this.btnColorUndo?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        if (this.coloring.undo()) {
          this.audio.playUndo();
        }
      });
      this.btnColorReset?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        if (this.coloring.resetColors()) {
          this.audio.playUndo();
        }
      });
      document.getElementById("btn-color-done")?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.exitColoringMode(true);
      });
      document.querySelectorAll("[data-category]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cat = btn.dataset.category;
          this.filterCategory = cat || "all";
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.updateFilterButtons();
          this.renderBookshelf();
        });
      });
      document.querySelectorAll("[data-difficulty]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const diff = btn.dataset.difficulty;
          this.filterDifficulty = diff || "all";
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.updateFilterButtons();
          this.renderBookshelf();
        });
      });
      document.querySelectorAll("[data-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const mode = btn.dataset.mode;
          if (!this.isValidModePreference(mode)) return;
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.setModePreference(mode);
        });
      });
      document.querySelectorAll(".btn-mute").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.toggleMute();
          this.updateMuteButtons();
          this.syncGameHandle();
        });
      });
      document.querySelectorAll(".btn-fx-picker").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.userHasInteracted = true;
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.openFxModal();
        });
      });
      document.getElementById("btn-fx-modal-close")?.addEventListener("click", () => {
        this.audio.playClick();
        this.closeFxModal();
      });
      document.getElementById("btn-fx-modal-done")?.addEventListener("click", () => {
        this.audio.playClick();
        this.closeFxModal();
      });
      document.getElementById("btn-fx-preview")?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.triggerFxPreviewBurst();
      });
      this.fxModal?.addEventListener("click", (e) => {
        if (e.target === this.fxModal) {
          this.audio.playClick();
          this.closeFxModal();
        }
      });
      document.querySelectorAll("[data-fx-mark]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const mark = btn.dataset.fxMark;
          if (!isValidFxMark(mark)) return;
          this.userHasInteracted = true;
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.setFxStyle(mark, this.fxColorTheme, true);
        });
      });
      document.querySelectorAll("[data-fx-color]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const theme = btn.dataset.fxColor;
          if (!isValidFxColorTheme(theme)) return;
          this.userHasInteracted = true;
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.setFxStyle(this.fxMark, theme, true);
        });
      });
      document.getElementById("btn-create-back")?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playPageTurn();
        if (this.createReturnScreen === "bookshelf") {
          this.renderBookshelf();
          this.showScreen("bookshelf");
        } else {
          this.showScreen("title");
        }
      });
      this.btnCreateToolTap?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.createEditor.setTool("tap");
      });
      this.btnCreateToolDraw?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.createEditor.setTool("draw");
      });
      this.btnCreateNextStroke?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.createEditor.nextStroke();
      });
      this.btnCreateCloseLoop?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.createEditor.toggleCloseLoop();
      });
      this.btnCreateUndo?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        if (this.createEditor.undo()) {
          this.audio.playUndo();
        }
      });
      this.btnCreateClear?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        if (this.createEditor.getTotalDotCount() > 0) {
          this.createEditor.clear();
          this.audio.playUndo();
        }
      });
      this.btnCreateSave?.addEventListener("click", () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.saveAndPlayCustomPuzzle();
      });
      window.addEventListener("keydown", (e) => {
        if (this.fxModalOpen) {
          if (e.key === "Escape") {
            e.preventDefault();
            this.closeFxModal();
          }
          return;
        }
        if (this.printModalOpen) {
          if (e.key === "Escape") {
            e.preventDefault();
            this.closePrintModal();
          }
          return;
        }
        if (this.screen === "create") {
          const activeTag = document.activeElement?.tagName;
          if (activeTag !== "INPUT" && activeTag !== "TEXTAREA") {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
              e.preventDefault();
              if (this.createEditor.undo()) {
                this.audio.playUndo();
              }
              return;
            }
          }
        }
        if (this.coloring.isActive()) {
          if (e.key === "Escape") {
            e.preventDefault();
            this.exitColoringMode(false);
            return;
          }
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
            e.preventDefault();
            if (this.coloring.undo()) {
              this.audio.playUndo();
            }
            return;
          }
        }
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.audio.playPageFlipFlutter(3);
          this.openPuzzle(this.currentPuzzle.id, true);
        }
      });
    }
    initCreateThemeSwatches() {
      if (!this.createThemeRow) return;
      this.createThemeRow.innerHTML = "";
      const frag = document.createDocumentFragment();
      for (const theme of CUSTOM_BOOK_THEMES) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "create-theme-swatch";
        btn.dataset.createTheme = theme.id;
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-label", `${theme.label}いろ`);
        btn.title = `${theme.label}いろ`;
        btn.style.background = `linear-gradient(135deg, ${theme.inkColor} 0%, ${theme.accentColor} 100%)`;
        btn.addEventListener("click", () => {
          this.userHasInteracted = true;
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.createEditor.setTheme(theme.id);
        });
        frag.appendChild(btn);
      }
      this.createThemeRow.appendChild(frag);
    }
    openCreateMode(returnTo = "title") {
      this.createReturnScreen = returnTo === "bookshelf" ? "bookshelf" : "title";
      this.createEditor.resetFresh();
      this.createEditor.setNumberingMode(this.activeMode);
      if (this.createTitleInput) {
        this.createTitleInput.value = "";
      }
      this.updateCreateUi();
      this.showScreen("create");
    }
    updateCreateUi() {
      const totalDots = this.createEditor.getTotalDotCount();
      const strokeCount = this.createEditor.getActiveStrokeCount();
      const tool = this.createEditor.getTool();
      const themeId = this.createEditor.getThemeId();
      if (this.createStatusBadge) {
        this.createStatusBadge.textContent = `${totalDots} てん・${strokeCount} 線`;
      }
      if (this.btnCreateToolTap && this.btnCreateToolDraw) {
        const isTap = tool === "tap";
        this.btnCreateToolTap.classList.toggle("active", isTap);
        this.btnCreateToolTap.setAttribute("aria-pressed", String(isTap));
        this.btnCreateToolDraw.classList.toggle("active", !isTap);
        this.btnCreateToolDraw.setAttribute("aria-pressed", String(!isTap));
      }
      if (this.btnCreateNextStroke) {
        this.btnCreateNextStroke.disabled = !this.createEditor.canStartNextStroke();
      }
      if (this.btnCreateCloseLoop) {
        const canClose = this.createEditor.canToggleCloseLoop();
        const isClosed = this.createEditor.isTargetStrokeClosed();
        this.btnCreateCloseLoop.disabled = !canClose;
        this.btnCreateCloseLoop.classList.toggle("is-closed", isClosed);
        this.btnCreateCloseLoop.textContent = isClosed ? "➰ ひらく" : "⭕ とじる";
      }
      if (this.btnCreateUndo) {
        this.btnCreateUndo.disabled = !this.createEditor.canUndo();
      }
      if (this.btnCreateClear) {
        this.btnCreateClear.disabled = totalDots === 0;
      }
      if (this.btnCreateSave) {
        this.btnCreateSave.disabled = !this.createEditor.canSave();
      }
      if (this.createThemeRow) {
        this.createThemeRow.querySelectorAll("[data-create-theme]").forEach((btn) => {
          const isSel = btn.dataset.createTheme === themeId;
          btn.classList.toggle("selected", isSel);
          btn.setAttribute("aria-checked", String(isSel));
        });
      }
      if (this.createHintPill) {
        if (totalDots === 0) {
          this.createHintPill.textContent = tool === "tap" ? "✨ タップで点をうつか、「なぞって描く」で自由に線をかいてみよう" : "🖌️ キャンバスをなぞって描くと、じどうで点つなぎになるよ！";
        } else if (!this.createEditor.canSave()) {
          this.createHintPill.textContent = `あと ${Math.max(1, MIN_CREATE_DOTS - this.createEditor.getPlayableDotCount())} てん 打つと「ほぞんしてあそぶ」ができるよ！`;
        } else if (totalDots >= MAX_CREATE_DOTS) {
          this.createHintPill.textContent = `✨ ${MAX_CREATE_DOTS}てん いっぱい！タイトルをつけて「ほぞんしてあそぶ」をおそう`;
        } else {
          this.createHintPill.textContent = "✨ 目やまどを分けたいときは「つぎの線へ」、できたら「ほぞんしてあそぶ」！";
        }
      }
    }
    saveAndPlayCustomPuzzle() {
      const validStrokes = this.createEditor.getValidStrokes();
      const playableDots = validStrokes.reduce((sum, s) => sum + s.pts.length, 0);
      if (validStrokes.length === 0 || playableDots < MIN_CREATE_DOTS) {
        if (this.createHintPill) {
          this.createHintPill.textContent = `てんを ${MIN_CREATE_DOTS}てん いじょう打ってから ほぞんしてね！`;
        }
        this.audio.playWrong();
        return;
      }
      const rawTitle = this.createTitleInput?.value.trim() ?? "";
      const defaultTitle = `わたしの点つなぎ ${this.customRecords.length + 1}`;
      const record = {
        id: createCustomPuzzleId(),
        title: (rawTitle || defaultTitle).slice(0, 24),
        themeId: this.createEditor.getThemeId(),
        strokes: validStrokes,
        createdAt: Date.now()
      };
      this.customRecords = [record, ...this.customRecords];
      saveCustomRecords(this.customRecords);
      this.rebuildCustomPuzzles();
      this.updateTitleProgress();
      this.renderBookshelf();
      this.audio.playComplete();
      this.audio.playPageFlipFlutter(3);
      this.openPuzzle(record.id, true);
    }
    deleteCustomPuzzle(puzzleId) {
      const prevLen = this.customRecords.length;
      this.customRecords = this.customRecords.filter((r) => r.id !== puzzleId);
      if (this.customRecords.length === prevLen) return;
      saveCustomRecords(this.customRecords);
      this.rebuildCustomPuzzles();
      this.saveData.completedIds = this.saveData.completedIds.filter((id) => id !== puzzleId);
      if (this.saveData.lastPuzzleId === puzzleId) {
        this.saveData.lastPuzzleId = PUZZLES[0].id;
      }
      if (this.currentPuzzle.id === puzzleId) {
        this.currentPuzzle = PUZZLES[0];
      }
      this.pendingDeleteId = null;
      this.persistSave();
      this.updateTitleProgress();
      this.renderBookshelf();
      this.syncGameHandle();
    }
    applyFxStyleToRenderers() {
      this.puzzleCanvas.setFxStyle(this.fxMark, this.fxColorTheme);
      this.celebrationFx.setFxStyle(this.fxMark, this.fxColorTheme);
    }
    setFxStyle(mark, colorTheme, showPreview = false) {
      this.fxMark = mark;
      this.fxColorTheme = colorTheme;
      this.saveData.fxMark = mark;
      this.saveData.fxColorTheme = colorTheme;
      this.applyFxStyleToRenderers();
      this.updateFxStyleUi();
      this.saveLocalFxStyle();
      this.persistSave();
      this.syncGameHandle();
      if (showPreview) {
        this.triggerFxPreviewBurst();
      }
    }
    triggerFxPreviewBurst() {
      const rect = this.fxModalCard?.getBoundingClientRect() ?? null;
      this.celebrationFx.triggerPreview(
        rect,
        this.currentPuzzle.accentColor,
        this.currentPuzzle.inkColor
      );
    }
    openFxModal() {
      if (!this.fxModal) return;
      this.fxModalOpen = true;
      const showPuzzleActions = this.screen === "playing" && !this.coloring.isActive();
      this.fxModal.classList.toggle("is-playing-context", showPuzzleActions);
      this.fxModal.classList.add("open");
      this.fxModal.setAttribute("aria-hidden", "false");
      document.querySelectorAll(".btn-fx-picker").forEach((btn) => {
        btn.setAttribute("aria-expanded", "true");
      });
      this.updateModeButtons();
      this.updateFxStyleUi();
    }
    closeFxModal() {
      if (!this.fxModal) return;
      this.fxModalOpen = false;
      this.fxModal.classList.remove("open");
      this.fxModal.setAttribute("aria-hidden", "true");
      document.querySelectorAll(".btn-fx-picker").forEach((btn) => {
        btn.setAttribute("aria-expanded", "false");
      });
    }
    updateFxStyleUi() {
      const markOpt = getFxMarkOption(this.fxMark);
      const colorOpt = getFxColorOption(this.fxColorTheme);
      const themeSwatch = this.fxColorTheme === "theme" ? `linear-gradient(135deg, ${this.currentPuzzle.inkColor} 0%, ${this.currentPuzzle.accentColor} 100%)` : colorOpt.swatch;
      document.querySelectorAll(".btn-fx-picker").forEach((btn) => {
        const dot = btn.querySelector(".fx-btn-dot");
        if (dot) dot.style.background = themeSwatch;
        btn.setAttribute(
          "aria-label",
          `せってい（いまのマーク：${markOpt.label}・${colorOpt.label}）`
        );
      });
      document.querySelectorAll("[data-fx-mark]").forEach((btn) => {
        const isSel = btn.dataset.fxMark === this.fxMark;
        btn.classList.toggle("selected", isSel);
        btn.setAttribute("aria-pressed", String(isSel));
      });
      document.querySelectorAll("[data-fx-color]").forEach((btn) => {
        const isSel = btn.dataset.fxColor === this.fxColorTheme;
        btn.classList.toggle("selected", isSel);
        btn.setAttribute("aria-pressed", String(isSel));
        if (btn.dataset.fxColor === "theme") {
          const swatch = btn.querySelector(".fx-color-swatch");
          if (swatch) {
            swatch.style.background = `linear-gradient(135deg, ${this.currentPuzzle.inkColor} 0%, ${this.currentPuzzle.accentColor} 100%)`;
          }
        }
      });
    }
    updateFilterButtons() {
      document.querySelectorAll("[data-category]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.category === this.filterCategory);
      });
      document.querySelectorAll("[data-difficulty]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.difficulty === this.filterDifficulty);
      });
    }
    getFilteredPuzzles() {
      return this.getAllPuzzles().filter((p) => {
        if (this.filterCategory !== "all" && p.category !== this.filterCategory) return false;
        if (this.filterDifficulty !== "all" && p.difficulty !== this.filterDifficulty) return false;
        return true;
      });
    }
    setModePreference(pref) {
      this.saveData.modePreference = pref;
      this.resolveActiveMode();
      this.puzzleCanvas.setMode(this.activeMode);
      this.createEditor.setNumberingMode(this.activeMode);
      this.updateModeButtons();
      this.updatePuzzleHud();
      if (this.printModalOpen) {
        this.renderPrintModalPreview();
      }
      this.persistSave();
      this.syncGameHandle();
    }
    resolveActiveMode() {
      if (this.saveData.modePreference === "random") {
        this.activeMode = pickRandomMode(this.activeMode);
      } else {
        this.activeMode = this.saveData.modePreference;
      }
    }
    updateModeButtons() {
      const pref = this.saveData.modePreference;
      document.querySelectorAll(".mode-chip").forEach((btn) => {
        btn.classList.toggle("selected", btn.dataset.mode === pref);
      });
      document.querySelectorAll(".hud-mode-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mode === pref);
      });
    }
    updateMuteButtons() {
      const muted = this.audio.isMuted();
      document.querySelectorAll(".btn-mute").forEach((btn) => {
        btn.textContent = muted ? "🔇 おと OFF" : "🔊 おと ON";
        btn.title = muted ? "おとをオンにする" : "おとをオフにする";
        btn.setAttribute("aria-label", muted ? "おと OFF（タップでオンにする）" : "おと ON（タップでオフにする）");
        btn.setAttribute("aria-pressed", String(!muted));
        btn.classList.toggle("is-muted", muted);
      });
    }
    triggerScreenVeil(direction) {
      if (!this.screenTransitionVeil) return;
      if (this.screenVeilTimeout !== null) {
        window.clearTimeout(this.screenVeilTimeout);
        this.screenVeilTimeout = null;
      }
      this.screenTransitionVeil.classList.remove("active", "sweep-forward", "sweep-back");
      void this.screenTransitionVeil.offsetWidth;
      this.screenTransitionVeil.classList.add(
        "active",
        direction === "forward" ? "sweep-forward" : "sweep-back"
      );
      this.screenVeilTimeout = window.setTimeout(() => {
        this.screenTransitionVeil?.classList.remove("active", "sweep-forward", "sweep-back");
        this.screenVeilTimeout = null;
      }, 480);
    }
    showScreen(next, withVeil = true) {
      const prev = this.screen;
      if (prev !== next) {
        this.pendingDeleteId = null;
        if (this.coloring.isActive()) {
          this.exitColoringMode(false);
        }
        this.celebrationFx.clear();
        if (withVeil && this.userHasInteracted) {
          const order = { title: 0, bookshelf: 1, create: 1, playing: 2 };
          this.triggerScreenVeil(order[next] >= order[prev] ? "forward" : "back");
        }
      }
      this.screen = next;
      this.screenTitle.classList.toggle("active", next === "title");
      this.screenBookshelf.classList.toggle("active", next === "bookshelf");
      this.screenPlaying.classList.toggle("active", next === "playing");
      this.screenCreate.classList.toggle("active", next === "create");
      if (next === "playing") {
        requestAnimationFrame(() => {
          this.puzzleCanvas.resize();
          this.celebrationFx.resize();
        });
      } else if (next === "create") {
        requestAnimationFrame(() => {
          this.createEditor.resize();
          this.createEditor.render();
        });
      }
      this.syncGameHandle();
    }
    triggerPageFlipAnimation(kind) {
      if (this.pageTurnTimeout !== null) {
        window.clearTimeout(this.pageTurnTimeout);
        this.pageTurnTimeout = null;
      }
      this.storybookPage.classList.remove("page-turning", "page-celebrating");
      this.pageFlipOverlay.classList.remove("flip-next", "flip-clear");
      void this.pageFlipOverlay.offsetWidth;
      if (kind === "next") {
        this.storybookPage.classList.add("page-turning");
        this.pageFlipOverlay.classList.add("flip-next");
      } else {
        this.storybookPage.classList.add("page-celebrating");
        this.pageFlipOverlay.classList.add("flip-clear");
      }
      this.pageTurnTimeout = window.setTimeout(() => {
        this.storybookPage.classList.remove("page-turning", "page-celebrating");
        this.pageFlipOverlay.classList.remove("flip-next", "flip-clear");
        this.pageTurnTimeout = null;
      }, kind === "clear" ? 1080 : 860);
    }
    initColoringPalette() {
      if (!this.coloringPaletteEl) return;
      this.coloringPaletteEl.innerHTML = "";
      const frag = document.createDocumentFragment();
      STORYBOOK_PALETTE.forEach((swatch, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = swatch.isEraser ? "color-swatch eraser-swatch" : "color-swatch";
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-label", swatch.label);
        btn.setAttribute("title", swatch.label);
        btn.dataset.swatchIndex = String(idx);
        if (swatch.isEraser) {
          btn.textContent = "🤍";
        } else {
          btn.style.backgroundColor = swatch.color;
        }
        btn.addEventListener("click", () => {
          this.userHasInteracted = true;
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.selectColorSwatch(idx);
        });
        frag.appendChild(btn);
      });
      this.coloringPaletteEl.appendChild(frag);
      this.selectColorSwatch(0);
    }
    selectColorSwatch(index) {
      const swatch = STORYBOOK_PALETTE[index] ?? STORYBOOK_PALETTE[0];
      this.coloring.setSelectedIndex(index);
      this.coloringPaletteEl.querySelectorAll(".color-swatch").forEach((btn) => {
        const isSel = Number(btn.dataset.swatchIndex) === index;
        btn.classList.toggle("selected", isSel);
        btn.setAttribute("aria-checked", String(isSel));
      });
      if (this.coloringActiveDot) {
        this.coloringActiveDot.style.backgroundColor = swatch.color;
      }
      if (this.coloringActiveName) {
        this.coloringActiveName.textContent = swatch.label;
      }
      this.syncGameHandle();
    }
    enterColoringMode() {
      if (this.screen !== "playing" || !this.puzzleCanvas.getIsComplete()) {
        return false;
      }
      if (this.coloring.isActive()) {
        return true;
      }
      this.audio.playPageTurn();
      this.coloring.enter();
      this.screenPlaying.classList.add("coloring-mode");
      this.storybookPage.classList.add("coloring-mode");
      this.canvasEl.classList.add("coloring-hidden");
      this.completeBanner.classList.remove("visible");
      this.hintPill.style.display = "none";
      this.coloringToolbar.classList.add("visible");
      this.puzzleProgressEl.textContent = "🎨 ぬりえモード";
      this.syncGameHandle();
      return true;
    }
    exitColoringMode(fromDoneButton) {
      if (!this.coloring.isActive()) return;
      const hadCustom = this.coloring.hasCustomColors();
      this.coloring.exit();
      this.screenPlaying.classList.remove("coloring-mode");
      this.storybookPage.classList.remove("coloring-mode");
      this.coloringToolbar.classList.remove("visible");
      this.canvasEl.classList.toggle("coloring-hidden", hadCustom);
      if (this.puzzleCanvas.getIsComplete()) {
        this.completeBanner.classList.add("visible");
      }
      this.updatePuzzleHud();
      if (fromDoneButton && hadCustom) {
        this.audio.playComplete();
        this.celebrationFx.trigger(
          this.storybookPage.getBoundingClientRect(),
          this.currentPuzzle.accentColor,
          this.currentPuzzle.inkColor
        );
      } else if (fromDoneButton) {
        this.audio.playClick();
      }
      this.syncGameHandle();
    }
    openPuzzle(puzzleId, withPageTurn) {
      const found = this.getAllPuzzles().find((p) => p.id === puzzleId) ?? PUZZLES[0];
      this.currentPuzzle = found;
      this.saveData.lastPuzzleId = found.id;
      if (this.saveData.modePreference === "random") {
        this.activeMode = pickRandomMode(this.activeMode);
      }
      this.persistSave();
      this.showScreen("playing", withPageTurn);
      this.loadPuzzleIntoStage(found, withPageTurn);
    }
    loadPuzzleIntoStage(puzzle, withPageTurn) {
      this.celebrationFx.clear();
      this.coloring.resetForNewPuzzle();
      this.screenPlaying.classList.remove("coloring-mode");
      this.storybookPage.classList.remove("coloring-mode");
      this.canvasEl.classList.remove("coloring-hidden");
      this.coloringToolbar.classList.remove("visible");
      this.svgLayer.classList.remove("revealed");
      this.svgLayer.innerHTML = puzzle.svgContent;
      this.completeBanner.classList.remove("visible");
      this.hintPill.style.display = "";
      this.puzzleCanvas.setPuzzle(puzzle, this.activeMode);
      this.puzzleCanvas.resize();
      this.updateFxStyleUi();
      this.updatePuzzleHud();
      this.syncGameHandle();
      if (withPageTurn) {
        this.triggerPageFlipAnimation("next");
      }
    }
    updatePuzzleHud() {
      const total = this.currentPuzzle.dots.length;
      const connected = this.puzzleCanvas.getConnectedIndex() + 1;
      const isComplete = this.puzzleCanvas.getIsComplete();
      this.puzzleTitleEl.textContent = this.currentPuzzle.title;
      if (this.coloring.isActive()) {
        this.puzzleProgressEl.textContent = "🎨 ぬりえモード";
        return;
      }
      this.puzzleProgressEl.textContent = `${connected} / ${total}`;
      if (isComplete) {
        this.hintPill.style.display = "none";
        return;
      }
      const nextIdx = this.puzzleCanvas.getConnectedIndex() + 1;
      const nextLabel = getDotLabel(nextIdx, this.activeMode);
      const modeTag = this.saveData.modePreference === "random" ? `（${getModeFullLabel(this.activeMode)}）` : "";
      const verb = this.isCoarsePointer ? "タップ" : "クリック";
      if (this.puzzleCanvas.isNextDotNewStroke()) {
        const partName = this.puzzleCanvas.getNextPartName();
        const partText = partName ? `「${partName}」` : "あたらしい線";
        this.hintPill.innerHTML = `✨ ここで線おわり！ つぎは ${partText} <strong>「${nextLabel}」</strong> からスタート${modeTag}`;
      } else {
        const partName = this.puzzleCanvas.getCurrentPartName();
        const partPrefix = partName ? `【${partName}】 ` : "";
        this.hintPill.innerHTML = `${partPrefix}つぎの点 <strong>「${nextLabel}」</strong> を${verb}してつなごう${modeTag}`;
      }
    }
    handlePuzzleComplete() {
      this.audio.playPageFlipFlutter(2);
      this.audio.playComplete();
      this.triggerPageFlipAnimation("clear");
      this.celebrationFx.trigger(
        this.storybookPage.getBoundingClientRect(),
        this.currentPuzzle.accentColor,
        this.currentPuzzle.inkColor
      );
      this.svgLayer.classList.add("revealed");
      this.hintPill.style.display = "none";
      this.completeTitle.textContent = `✨ かんせい！「${this.currentPuzzle.title}」`;
      this.completeBanner.classList.add("visible");
      if (!this.saveData.completedIds.includes(this.currentPuzzle.id)) {
        this.saveData.completedIds.push(this.currentPuzzle.id);
        this.persistSave();
        this.updateTitleProgress();
        this.renderTitleEntrances();
        this.renderBookshelf();
      }
      this.syncGameHandle();
    }
    renderBookshelf() {
      const doneSet = new Set(this.saveData.completedIds);
      const totalCount = this.getAllPuzzles().length;
      this.shelfProgress.textContent = `${doneSet.size} / ${totalCount} かんせい`;
      if (this.tabCustomBooks) {
        this.tabCustomBooks.textContent = this.customPuzzles.length > 0 ? `✏️ じぶんのえほん (${this.customPuzzles.length})` : "✏️ じぶんのえほん";
      }
      const filtered = this.getFilteredPuzzles();
      if (this.filterCountEl) {
        this.filterCountEl.textContent = `${filtered.length} さつ`;
      }
      const catMap = new Map(CATEGORIES.map((c) => [c.id, c]));
      this.shelfGrid.innerHTML = "";
      const frag = document.createDocumentFragment();
      if (this.filterCategory === "custom" && this.customPuzzles.length === 0) {
        const empty = document.createElement("div");
        empty.className = "custom-empty-state";
        empty.innerHTML = `
        <div class="custom-empty-icon" aria-hidden="true">✏️📖</div>
        <h3 class="custom-empty-title">まだ じぶんのえほんが ないよ</h3>
        <p class="custom-empty-desc">
          すきな絵を かいたり 点をうったりして、<br>
          せかいに ひとつだけの 点つなぎパズルを つくってみよう！
        </p>
        <button type="button" class="btn-create" id="btn-empty-create">✏️ あたらしく つくる</button>
      `;
        empty.querySelector("#btn-empty-create")?.addEventListener("click", () => {
          this.userHasInteracted = true;
          this.audio.unlockAndStartBgm();
          this.audio.playPageTurn();
          this.openCreateMode("bookshelf");
        });
        frag.appendChild(empty);
        this.shelfGrid.appendChild(frag);
        return;
      }
      if (this.filterCategory === "custom") {
        const addCard = document.createElement("button");
        addCard.type = "button";
        addCard.className = "book-card-create-new";
        addCard.innerHTML = `
        <span class="book-create-new-icon" aria-hidden="true">＋</span>
        <span class="book-create-new-title">あたらしく つくる</span>
        <span class="book-create-new-sub">オリジナル点つなぎを追加しよう</span>
      `;
        addCard.addEventListener("click", () => {
          this.userHasInteracted = true;
          this.audio.unlockAndStartBgm();
          this.audio.playPageTurn();
          this.openCreateMode("bookshelf");
        });
        frag.appendChild(addCard);
      }
      for (const puzzle of filtered) {
        const isDone = doneSet.has(puzzle.id);
        const isCustom = Boolean(puzzle.isCustom);
        const diff = DIFFICULTY_META[puzzle.difficulty];
        const cat = catMap.get(puzzle.category);
        const strokeCount = getStrokes(puzzle.dots, puzzle.closeLoop).length;
        const safeTitle = escapeHtml(puzzle.title);
        const isConfirmingDelete = this.pendingDeleteId === puzzle.id;
        const card = document.createElement("div");
        card.setAttribute("role", "button");
        card.tabIndex = 0;
        card.className = isDone ? "book-card completed" : "book-card";
        card.style.setProperty("--spine-color", puzzle.spineColor);
        const thumbSvg = puzzle.svgContent.replace(/\bid="([^"]+)"/g, 'id="shelf-$1"').replace(/url\(#([^)]+)\)/g, "url(#shelf-$1)");
        const previewMarkup = isDone ? `<svg viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">${thumbSvg}</svg>` : this.buildMysteryDotPreviewSvg(puzzle);
        const deleteBtnHtml = isCustom ? `<button type="button" class="book-card-delete-btn${isConfirmingDelete ? " confirming" : ""}" aria-label="${safeTitle}をけす" title="このパズルをけす">${isConfirmingDelete ? "ほんとうにけす？" : "🗑 けす"}</button>` : "";
        card.innerHTML = `
        <div class="book-card-art">
          ${previewMarkup}
          <span class="book-diff-badge" style="color:${diff.color};background:${diff.bg}">${diff.label}</span>
          ${isCustom ? '<span class="book-custom-badge">✏️ オリジナル</span>' : ""}
          ${isDone ? '<span class="book-clear-badge">★ かんせい</span>' : ""}
        </div>
        <div class="book-card-title">${safeTitle}</div>
        <div class="book-card-meta">
          <span>${isCustom ? "✏️" : cat ? cat.icon : ""} ${puzzle.dots.length}てん・${strokeCount}線</span>
          <span class="book-card-actions">
            ${deleteBtnHtml}
            <button type="button" class="book-card-print-btn" aria-label="${safeTitle}を印刷する" title="このパズルを印刷する">🖨️ 印刷</button>
          </span>
        </div>
      `;
        const openThisPuzzle = () => {
          this.pendingDeleteId = null;
          this.userHasInteracted = true;
          this.audio.unlockAndStartBgm();
          this.audio.playPageFlipFlutter(3);
          this.openPuzzle(puzzle.id, true);
        };
        card.addEventListener("click", openThisPuzzle);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openThisPuzzle();
          }
        });
        const printBtn = card.querySelector(".book-card-print-btn");
        printBtn?.addEventListener("click", (e) => {
          e.stopPropagation();
          this.userHasInteracted = true;
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          triggerPuzzlePrint(this.printSheet, puzzle, this.activeMode);
        });
        const deleteBtn = card.querySelector(".book-card-delete-btn");
        deleteBtn?.addEventListener("click", (e) => {
          e.stopPropagation();
          this.userHasInteracted = true;
          this.audio.unlockAndStartBgm();
          if (this.pendingDeleteId === puzzle.id) {
            this.audio.playUndo();
            this.deleteCustomPuzzle(puzzle.id);
          } else {
            this.audio.playClick();
            this.pendingDeleteId = puzzle.id;
            this.renderBookshelf();
          }
        });
        frag.appendChild(card);
      }
      this.shelfGrid.appendChild(frag);
    }
    openPrintModal(initialCategory = "all") {
      this.printModalCategory = initialCategory;
      if (this.printCatSelect) {
        this.printCatSelect.value = initialCategory;
      }
      const pool = this.getPrintModalPuzzles();
      if (pool.some((p) => p.id === this.currentPuzzle.id)) {
        this.printModalPuzzle = this.currentPuzzle;
      } else if (pool.length > 0) {
        this.printModalPuzzle = pool[0];
      } else {
        this.printModalPuzzle = PUZZLES[0];
      }
      this.printModalOpen = true;
      this.printModal.classList.add("open");
      this.printModal.setAttribute("aria-hidden", "false");
      this.updateModeButtons();
      this.renderPrintModalPreview();
      this.renderPrintModalList(true);
    }
    closePrintModal() {
      this.printModalOpen = false;
      this.printModal.classList.remove("open");
      this.printModal.setAttribute("aria-hidden", "true");
    }
    getPrintModalPuzzles() {
      const all = this.getAllPuzzles();
      if (this.printModalCategory === "all") {
        return all;
      }
      return all.filter((p) => p.category === this.printModalCategory);
    }
    renderPrintModalPreview() {
      const puzzle = this.printModalPuzzle;
      const diff = DIFFICULTY_META[puzzle.difficulty];
      const rangeText = getModeRangeText(this.activeMode, puzzle.dots.length);
      this.printPreviewBox.innerHTML = buildPrintWorksheetSvg(
        puzzle,
        this.activeMode,
        "print-preview-svg"
      );
      this.printPreviewName.textContent = puzzle.title;
      this.printPreviewMeta.textContent = `${diff.label}・${puzzle.dots.length}てん・${rangeText}`;
    }
    renderPrintModalList(scrollSelectedIntoView = false) {
      const pool = this.getPrintModalPuzzles();
      const catMap = new Map(CATEGORIES.map((c) => [c.id, c]));
      this.printPuzzleList.innerHTML = "";
      const frag = document.createDocumentFragment();
      let selectedBtn = null;
      for (const puzzle of pool) {
        const diff = DIFFICULTY_META[puzzle.difficulty];
        const cat = catMap.get(puzzle.category);
        const isSelected = puzzle.id === this.printModalPuzzle.id;
        const safeTitle = escapeHtml(puzzle.title);
        const item = document.createElement("button");
        item.type = "button";
        item.className = isSelected ? "print-puzzle-item selected" : "print-puzzle-item";
        item.setAttribute("role", "option");
        item.setAttribute("aria-selected", String(isSelected));
        item.innerHTML = `
        <span>${puzzle.isCustom ? "✏️" : cat ? cat.icon : ""} ${safeTitle}</span>
        <span class="print-puzzle-item-meta">${diff.label}・${puzzle.dots.length}てん</span>
      `;
        item.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.printModalPuzzle = puzzle;
          this.renderPrintModalPreview();
          this.renderPrintModalList(false);
        });
        if (isSelected) {
          selectedBtn = item;
        }
        frag.appendChild(item);
      }
      this.printPuzzleList.appendChild(frag);
      if (scrollSelectedIntoView && selectedBtn) {
        selectedBtn.scrollIntoView({ block: "nearest" });
      }
    }
    buildMysteryDotPreviewSvg(puzzle) {
      const strokes = getStrokes(puzzle.dots, puzzle.closeLoop);
      const strokeLines = strokes.map((s, sIdx) => {
        const pts = puzzle.dots.slice(s.start, s.end + 1);
        const pointsStr = pts.map((d) => `${d.x},${d.y}`).join(" ");
        const tag = s.closeLoop && pts.length >= 3 ? "polygon" : "polyline";
        return `<${tag} points="${pointsStr}" fill="none" stroke="${puzzle.inkColor}" stroke-width="${sIdx === 0 ? 5.5 : 4}" stroke-dasharray="9 13" opacity="${sIdx === 0 ? 0.34 : 0.24}" stroke-linecap="round" stroke-linejoin="round"/>`;
      }).join("");
      const dotsCircles = puzzle.dots.map(
        (d, idx) => `<circle cx="${d.x}" cy="${d.y}" r="${idx === 0 ? 11 : d.newStroke ? 8.5 : 6}" fill="${idx === 0 ? "#f5b841" : puzzle.inkColor}" opacity="${idx === 0 ? 1 : 0.72}" />`
      ).join("");
      return `
      <svg viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="600" height="600" fill="#fbf5e8"/>
        ${strokeLines}
        ${dotsCircles}
      </svg>
    `;
    }
    stepSimulation(dt) {
      this.puzzleCanvas.update(dt);
      if (this.screen === "playing") {
        this.puzzleCanvas.render();
      }
      if (this.screen === "create") {
        this.createEditor.update(dt);
        this.createEditor.render();
      }
      this.celebrationFx.update(dt);
      this.celebrationFx.render();
    }
    loop(now) {
      const dt = Math.min(0.05, Math.max(1e-3, (now - this.lastRafTime) / 1e3));
      this.lastRafTime = now;
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      requestAnimationFrame((t) => this.loop(t));
    }
    buildStateSnapshot() {
      return {
        screen: this.screen,
        score: this.saveData.completedIds.length * 100 + this.puzzleCanvas.getConnectedIndex() * 10,
        completedCount: this.saveData.completedIds.length,
        totalPuzzles: this.getAllPuzzles().length,
        customPuzzleCount: this.customPuzzles.length,
        puzzleId: this.currentPuzzle.id,
        puzzleTitle: this.currentPuzzle.title,
        puzzleCategory: this.currentPuzzle.category,
        puzzleDifficulty: this.currentPuzzle.difficulty,
        connectedIndex: this.puzzleCanvas.getConnectedIndex(),
        totalDots: this.currentPuzzle.dots.length,
        strokeCount: this.puzzleCanvas.getStrokeCount(),
        currentStroke: this.puzzleCanvas.getCurrentStrokeIndex(),
        isComplete: this.puzzleCanvas.getIsComplete(),
        numberingMode: this.activeMode,
        modePreference: this.saveData.modePreference,
        fxMark: this.fxMark,
        fxColorTheme: this.fxColorTheme,
        muted: this.audio.isMuted(),
        coloringMode: this.coloring.isActive(),
        coloredCount: this.coloring.getColoredRegionCount(),
        selectedColor: this.coloring.getSelectedColor(),
        filterCategory: this.filterCategory,
        filterDifficulty: this.filterDifficulty,
        createDotCount: this.createEditor.getTotalDotCount(),
        createStrokeCount: this.createEditor.getActiveStrokeCount()
      };
    }
    syncGameHandle() {
      if (window.game) {
        window.game.state = this.buildStateSnapshot();
      }
    }
    registerWindowGame() {
      const handle = {
        state: this.buildStateSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / 0.016));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
          this.syncGameHandle();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
          this.lastRafTime = performance.now();
        },
        startPuzzle: (puzzleId) => {
          this.openPuzzle(puzzleId, false);
        },
        openBookshelf: (opts) => {
          this.openBookshelfWithFilter(opts);
        },
        openCreateMode: () => {
          this.openCreateMode("title");
        },
        connectNext: () => {
          return this.puzzleCanvas.connectNextProgrammatically();
        },
        setMode: (mode) => {
          this.setModePreference(mode);
        },
        setFxStyle: (mark, colorTheme) => {
          const nextMark = isValidFxMark(mark) ? mark : this.fxMark;
          const nextTheme = isValidFxColorTheme(colorTheme) ? colorTheme : this.fxColorTheme;
          this.setFxStyle(nextMark, nextTheme, false);
        },
        triggerHint: () => {
          this.puzzleCanvas.pulseHint();
        },
        enterColoringMode: () => {
          return this.enterColoringMode();
        },
        exitColoringMode: () => {
          this.exitColoringMode(false);
        },
        paintRegion: (regionIndex, color) => {
          return this.coloring.paintRegionByIndex(regionIndex, color);
        },
        toggleMute: () => {
          const muted = this.audio.toggleMute();
          this.updateMuteButtons();
          this.syncGameHandle();
          return muted;
        },
        setMuted: (muted) => {
          const result = this.audio.setMuted(muted);
          this.updateMuteButtons();
          this.syncGameHandle();
          return result;
        }
      };
      window.game = handle;
    }
  };
  new DotToDotGame();
})();
