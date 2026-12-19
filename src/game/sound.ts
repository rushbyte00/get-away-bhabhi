/**
 * Synthesized sound design for Get Away · Bhabhi.
 * Everything is generated with the Web Audio API (no audio files): layered
 * tones + filtered noise, a stereo panner, a shared convolution reverb and a
 * master bus compressor for a warm, modern, cohesive mix.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let dry: GainNode | null = null;
let reverbSend: GainNode | null = null;
let noiseCache: AudioBuffer | null = null;
let enabled = true;
const VOLUME = 0.8;

function makeImpulse(audio: AudioContext, seconds = 1.7, decay = 2.6): AudioBuffer {
  const rate = audio.sampleRate;
  const len = Math.max(1, Math.floor(rate * seconds));
  const buf = audio.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
    }
  }
  return buf;
}

function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new Ctor();

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 24;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.24;

      master = ctx.createGain();
      master.gain.value = VOLUME;

      dry = ctx.createGain();
      dry.gain.value = 1;
      dry.connect(master);

      const convolver = ctx.createConvolver();
      convolver.buffer = makeImpulse(ctx);
      const wet = ctx.createGain();
      wet.gain.value = 0.55;
      reverbSend = ctx.createGain();
      reverbSend.gain.value = 1;
      reverbSend.connect(convolver);
      convolver.connect(wet);
      wet.connect(master);

      master.connect(compressor);
      compressor.connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function getNoise(audio: AudioContext): AudioBuffer {
  if (!noiseCache || noiseCache.sampleRate !== audio.sampleRate) {
    const len = Math.floor(audio.sampleRate * 1.5);
    noiseCache = audio.createBuffer(1, len, audio.sampleRate);
    const data = noiseCache.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }
  return noiseCache;
}

function clampPan(pan: number): number {
  return Math.max(-1, Math.min(1, pan));
}

function route(
  audio: AudioContext,
  node: AudioNode,
  pan: number | undefined,
  send: number | undefined,
) {
  if (!dry || !reverbSend) return;
  let last: AudioNode = node;
  if (pan !== undefined && typeof audio.createStereoPanner === "function") {
    const panner = audio.createStereoPanner();
    panner.pan.value = clampPan(pan);
    last.connect(panner);
    last = panner;
  }
  last.connect(dry);
  if (send && send > 0) {
    const s = audio.createGain();
    s.gain.value = send;
    last.connect(s);
    s.connect(reverbSend);
  }
}

interface ToneOpts {
  freq: number;
  endFreq?: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
  attack?: number;
  pan?: number;
  send?: number;
  detune?: number;
}

function tone(o: ToneOpts) {
  const audio = ac();
  if (!audio) return;
  const t0 = audio.currentTime + (o.delay ?? 0);
  const osc = audio.createOscillator();
  osc.type = o.type ?? "sine";
  osc.frequency.setValueAtTime(Math.max(20, o.freq), t0);
  if (o.endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.endFreq), t0 + o.duration);
  }
  if (o.detune) osc.detune.value = o.detune;

  const g = audio.createGain();
  const peak = o.gain ?? 0.2;
  const attack = Math.min(Math.max(0.001, o.attack ?? 0.005), o.duration * 0.5);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.duration);

  osc.connect(g);
  route(audio, g, o.pan, o.send);
  osc.start(t0);
  osc.stop(t0 + o.duration + 0.06);
}

interface NoiseOpts {
  duration: number;
  gain?: number;
  delay?: number;
  filter?: BiquadFilterType;
  freq?: number;
  endFreq?: number;
  q?: number;
  attack?: number;
  pan?: number;
  send?: number;
}

function noise(o: NoiseOpts) {
  const audio = ac();
  if (!audio) return;
  const t0 = audio.currentTime + (o.delay ?? 0);
  const src = audio.createBufferSource();
  const buffer = getNoise(audio);
  src.buffer = buffer;
  const maxOffset = Math.max(0, buffer.duration - o.duration - 0.05);
  const offset = Math.random() * maxOffset;

  const filter = audio.createBiquadFilter();
  filter.type = o.filter ?? "bandpass";
  filter.frequency.setValueAtTime(Math.max(40, o.freq ?? 1200), t0);
  if (o.endFreq !== undefined) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, o.endFreq), t0 + o.duration);
  }
  filter.Q.value = o.q ?? 0.9;

  const g = audio.createGain();
  const peak = o.gain ?? 0.15;
  const attack = Math.min(Math.max(0.001, o.attack ?? 0.004), o.duration * 0.5);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.duration);

  src.connect(filter);
  filter.connect(g);
  route(audio, g, o.pan, o.send);
  src.start(t0, offset);
  src.stop(t0 + o.duration + 0.06);
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export const sound = {
  setEnabled(value: boolean) {
    enabled = value;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(value ? VOLUME : 0, now, 0.025);
    }
  },

  unlock() {
    ac();
  },

  /** Soft modern UI tick. */
  click() {
    noise({ duration: 0.028, gain: 0.05, filter: "highpass", freq: 3400, q: 0.7 });
    tone({
      freq: 1500,
      endFreq: 900,
      duration: 0.05,
      type: "triangle",
      gain: 0.085,
      attack: 0.002,
    });
  },

  /** Two-note pluck for segmented-control choices. */
  select() {
    tone({ freq: 880, duration: 0.07, type: "sine", gain: 0.095, attack: 0.003 });
    tone({
      freq: 1320,
      duration: 0.09,
      type: "sine",
      gain: 0.065,
      delay: 0.032,
      attack: 0.003,
      send: 0.15,
    });
  },

  /** Riffle shuffle + soft table thump. */
  deal() {
    for (let i = 0; i < 13; i++) {
      const d = i * 0.042 + Math.random() * 0.012;
      noise({
        duration: 0.055,
        gain: 0.085,
        filter: "bandpass",
        freq: rand(1500, 2900),
        endFreq: 600,
        q: 1.1,
        delay: d,
        pan: (i % 2 === 0 ? -1 : 1) * 0.28,
      });
    }
    noise({ duration: 0.16, gain: 0.07, filter: "lowpass", freq: 320, delay: 0.04 });
    tone({ freq: 160, endFreq: 90, duration: 0.22, type: "sine", gain: 0.12, delay: 0.02 });
  },

  /** Card flick onto the table. */
  playCard() {
    noise({
      duration: 0.085,
      gain: 0.155,
      filter: "bandpass",
      freq: rand(1900, 2400),
      endFreq: 700,
      q: 1.2,
      pan: rand(-0.35, 0.35),
    });
    noise({ duration: 0.045, gain: 0.075, filter: "highpass", freq: 2700, delay: 0.005 });
    tone({ freq: 170, endFreq: 85, duration: 0.08, type: "sine", gain: 0.16, attack: 0.002 });
  },

  /** Whipping off-suit throw + punchy thud. */
  thoku() {
    noise({
      duration: 0.15,
      gain: 0.15,
      filter: "bandpass",
      freq: 800,
      endFreq: 2600,
      q: 1.6,
    });
    tone({ freq: 540, endFreq: 180, duration: 0.14, type: "sawtooth", gain: 0.08, attack: 0.002 });
    noise({ duration: 0.07, gain: 0.13, filter: "lowpass", freq: 900, delay: 0.11 });
    tone({
      freq: 112,
      endFreq: 52,
      duration: 0.24,
      type: "sine",
      gain: 0.3,
      attack: 0.004,
      delay: 0.11,
      send: 0.2,
    });
  },

  /** Heavy pile pickup: low whump + riffled cards + two sulky notes. */
  take() {
    tone({
      freq: 120,
      endFreq: 50,
      duration: 0.32,
      type: "sine",
      gain: 0.34,
      attack: 0.005,
      send: 0.15,
    });
    for (let i = 0; i < 5; i++) {
      noise({
        duration: 0.06,
        gain: 0.07,
        filter: "bandpass",
        freq: rand(1700, 2500),
        endFreq: 500,
        q: 1.0,
        delay: 0.03 + i * 0.045,
        pan: i % 2 === 0 ? -0.22 : 0.22,
      });
    }
    tone({
      freq: 330,
      endFreq: 220,
      duration: 0.2,
      type: "triangle",
      gain: 0.08,
      delay: 0.16,
      send: 0.3,
    });
    tone({
      freq: 262,
      endFreq: 175,
      duration: 0.28,
      type: "triangle",
      gain: 0.07,
      delay: 0.27,
      send: 0.3,
    });
  },

  /** Cards sliding away, airy and light. */
  discard() {
    noise({
      duration: 0.22,
      gain: 0.085,
      filter: "bandpass",
      freq: 2700,
      endFreq: 900,
      q: 0.9,
      send: 0.15,
    });
    tone({ freq: 660, duration: 0.13, type: "sine", gain: 0.04, send: 0.32 });
    tone({ freq: 990, duration: 0.15, type: "sine", gain: 0.03, delay: 0.05, send: 0.36 });
  },

  /** "I'm safe!" sparkle arpeggio. */
  out() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      tone({
        freq: f,
        duration: 0.32,
        type: "triangle",
        gain: 0.105,
        delay: i * 0.075,
        send: 0.35,
      });
      tone({ freq: f * 2, duration: 0.2, type: "sine", gain: 0.033, delay: i * 0.075, send: 0.4 });
    });
    noise({ duration: 0.34, gain: 0.028, filter: "highpass", freq: 5200, delay: 0.05, send: 0.4 });
  },

  /** You got away: warm celebratory pluck fanfare. */
  win() {
    const seq: [number, number][] = [
      [392, 0],
      [523.25, 0.09],
      [659.25, 0.18],
      [783.99, 0.27],
      [1046.5, 0.38],
    ];
    for (const [f, d] of seq) {
      tone({
        freq: f,
        duration: 0.5,
        type: "triangle",
        gain: 0.1,
        delay: d,
        attack: 0.004,
        send: 0.4,
      });
      tone({
        freq: f * 2,
        duration: 0.34,
        type: "sine",
        gain: 0.034,
        delay: d,
        attack: 0.004,
        send: 0.45,
      });
    }
    tone({
      freq: 130.81,
      duration: 0.72,
      type: "sine",
      gain: 0.12,
      delay: 0.02,
      attack: 0.01,
      send: 0.2,
    });
    noise({ duration: 0.5, gain: 0.024, filter: "highpass", freq: 6000, delay: 0.3, send: 0.5 });
  },

  /** You are the Bhabhi: playful, warm descending "aww". */
  lose() {
    const seq: [number, number][] = [
      [349.23, 0],
      [311.13, 0.16],
      [277.18, 0.32],
      [220, 0.5],
    ];
    for (const [f, d] of seq) {
      tone({
        freq: f,
        duration: 0.42,
        type: "triangle",
        gain: 0.115,
        delay: d,
        attack: 0.01,
        detune: -6,
        send: 0.35,
      });
      tone({
        freq: f,
        duration: 0.42,
        type: "sine",
        gain: 0.065,
        delay: d,
        attack: 0.01,
        detune: 7,
        send: 0.3,
      });
    }
    tone({
      freq: 98,
      duration: 0.8,
      type: "sine",
      gain: 0.16,
      delay: 0.45,
      attack: 0.02,
      send: 0.25,
    });
  },

  /** Illegal move: soft double thud, not harsh. */
  error() {
    tone({ freq: 220, endFreq: 160, duration: 0.09, type: "triangle", gain: 0.14, attack: 0.003 });
    tone({
      freq: 180,
      endFreq: 130,
      duration: 0.1,
      type: "triangle",
      gain: 0.12,
      delay: 0.1,
      attack: 0.003,
    });
  },

  /** Gentle chime when it becomes the player's turn. */
  yourTurn() {
    tone({ freq: 880, duration: 0.18, type: "sine", gain: 0.075, attack: 0.006, send: 0.4 });
    tone({
      freq: 1318.5,
      duration: 0.24,
      type: "sine",
      gain: 0.055,
      delay: 0.06,
      attack: 0.006,
      send: 0.45,
    });
  },

  /** Tiny pop for bot reaction bubbles (pitch leans sad or smug). */
  emote(emoji?: string) {
    let base = 520;
    if (emoji && ["😭", "🤬", "💀", "😩", "🥲", "😰", "😬"].includes(emoji)) base = 300;
    else if (emoji && ["😂", "🤣", "😜", "😈", "😏", "😎"].includes(emoji)) base = 720;
    else if (emoji && ["🎉", "🥳", "👏", "🔥"].includes(emoji)) base = 880;
    tone({
      freq: base,
      endFreq: base * 1.35,
      duration: 0.07,
      type: "sine",
      gain: 0.045,
      attack: 0.004,
      send: 0.2,
    });
  },
};
