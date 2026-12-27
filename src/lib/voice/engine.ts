import type { Speaker } from "../view/intro";
import { CAST, type VoiceTone } from "./cast";
import { splitSentences } from "./script";

/**
 * Plays each opinion in its character's voice, in the browser only.
 *
 * The voice is made by Kokoro in a Web Worker (public/voice-worker.js), one
 * sentence at a time, so the first words can play long before the whole
 * opinion is made. Play, pause and resume keep their place to the sample.
 * Every character keeps the voice of its introduction: the same blend, the
 * same lowered pitch and the same stone-hall echo. There is no other voice:
 * while the audio is not ready, the button says so and waits.
 */

export type ModelState = "idle" | "loading" | "ready" | "failed";
export type TrackState = "idle" | "waiting" | "playing" | "paused" | "ended";

export type Track = {
  id: string;
  speaker: Speaker;
  sentences: string[];
  /** undefined: not made yet; null: could not be made (skipped). */
  chunks: (AudioBuffer | null | undefined)[];
  state: TrackState;
  /** Where playback is: which sentence, and how far into it (seconds of the made audio). */
  sentence: number;
  offset: number;
  // timings, in ms since the page loaded
  requestedAt: number;
  firstChunkAt: number | null;
  doneAt: number | null;
  genMs: number;
  audioSec: number;
  tappedAt: number | null;
  /** From the first tap on Play to the first sound. */
  firstWaitMs: number | null;
};

type Chain = { input: AudioNode };

class VoiceEngine {
  model: ModelState = "idle";
  loaded = 0;
  total = 0;
  loadMs: number | null = null;
  benchRtf: number | null = null;
  error: string | null = null;
  /** True when the page is cross-origin isolated, so the model can use several threads. */
  isolated = false;

  private worker: Worker | null = null;
  private tracks = new Map<string, Track>();
  private listeners = new Set<() => void>();
  private version = 0;
  private ctx: AudioContext | null = null;
  private chains = new Map<VoiceTone, Chain>();
  private current: {
    track: Track;
    source: AudioBufferSourceNode | null;
    startedAt: number;
    startOffset: number;
  } | null = null;

  // ---- store for React ----
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  getVersion = () => this.version;
  private changed() {
    this.version++;
    for (const fn of this.listeners) fn();
  }

  /** Starts loading the voice model in the background. Safe to call often. */
  prepare() {
    if (this.model !== "idle" || typeof window === "undefined") return;
    if (typeof Worker === "undefined" || typeof WebAssembly === "undefined") {
      this.model = "failed";
      this.error = "This browser cannot run the voices.";
      this.changed();
      return;
    }
    this.model = "loading";
    this.isolated = window.crossOriginIsolated === true;
    this.worker = new Worker("/voice-worker.js", { type: "module" });
    this.worker.onmessage = (e: MessageEvent) => this.onWorker(e.data);
    this.worker.onerror = () => this.fail("The voice model could not start.");
    const voices: Record<string, string> = {};
    for (const v of Object.values(CAST)) voices[v.alias] = v.file;
    this.worker.postMessage({ type: "init", voices });
    this.changed();
  }

  private fail(error: string) {
    this.model = "failed";
    this.error = error;
    const cur = this.current;
    if (cur && cur.track.state === "waiting") {
      cur.track.state = "paused";
      this.current = null;
    }
    this.changed();
  }

  private onWorker(msg: {
    type: string;
    loaded?: number;
    total?: number;
    loadMs?: number;
    benchRtf?: number;
    error?: string;
    id?: string;
    index?: number;
    audio?: Float32Array | null;
    sampleRate?: number;
    genMs?: number;
  }) {
    if (msg.type === "progress") {
      this.loaded = msg.loaded ?? 0;
      this.total = msg.total ?? 0;
      this.changed();
    } else if (msg.type === "ready") {
      this.model = "ready";
      this.loadMs = msg.loadMs ?? null;
      this.benchRtf = msg.benchRtf ?? null;
      this.changed();
    } else if (msg.type === "failed") {
      this.fail(msg.error ?? "The voice model could not load.");
    } else if (msg.type === "chunk" && msg.id !== undefined && msg.index !== undefined) {
      const track = this.tracks.get(msg.id);
      if (!track) return;
      const now = performance.now();
      if (msg.audio && msg.audio.length > 0) {
        const buffer = new AudioBuffer({
          length: msg.audio.length,
          sampleRate: msg.sampleRate ?? 24000,
          numberOfChannels: 1,
        });
        buffer.copyToChannel(new Float32Array(msg.audio), 0);
        track.chunks[msg.index] = buffer;
        track.audioSec += buffer.duration / CAST[track.speaker].rate;
      } else {
        track.chunks[msg.index] = null;
      }
      track.genMs += msg.genMs ?? 0;
      if (track.firstChunkAt === null) track.firstChunkAt = now;
      const cur = this.current;
      if (cur && cur.track === track && track.state === "waiting" && msg.index === track.sentence) {
        this.playChunk(track);
      }
      this.changed();
    } else if (msg.type === "done" && msg.id !== undefined) {
      const track = this.tracks.get(msg.id);
      if (track) {
        track.doneAt = performance.now();
        this.changed();
      }
    }
  }

  track(id: string): Track | undefined {
    return this.tracks.get(id);
  }

  /** Queues an opinion to be voiced. Nothing happens if it is already queued. */
  request(id: string, speaker: Speaker, script: string) {
    if (this.tracks.has(id)) return;
    const sentences = splitSentences(script);
    const track: Track = {
      id,
      speaker,
      sentences,
      chunks: new Array(sentences.length).fill(undefined),
      state: "idle",
      sentence: 0,
      offset: 0,
      requestedAt: performance.now(),
      firstChunkAt: null,
      doneAt: null,
      genMs: 0,
      audioSec: 0,
      tappedAt: null,
      firstWaitMs: null,
    };
    this.tracks.set(id, track);
    if (this.worker) {
      const v = CAST[speaker];
      this.worker.postMessage({ type: "speak", id, alias: v.alias, speed: v.genSpeed, sentences });
    }
    this.changed();
  }

  /** Play from where it stopped; pause if it is playing. */
  toggle(id: string) {
    const track = this.tracks.get(id);
    if (!track) return;
    if (track.state === "playing" || track.state === "waiting") this.pause();
    else this.play(track);
  }

  private play(track: Track) {
    this.pause();
    if (track.state === "ended") {
      track.sentence = 0;
      track.offset = 0;
    }
    if (track.tappedAt === null) track.tappedAt = performance.now();
    if (this.model === "failed") return;
    this.current = { track, source: null, startedAt: 0, startOffset: 0 };
    this.worker?.postMessage({ type: "first", id: track.id });
    this.audio(); // made inside the tap, so the browser lets it play
    this.playChunk(track);
    this.changed();
  }

  /** Stops whatever is playing and keeps its place. */
  pause() {
    const cur = this.current;
    if (!cur) return;
    const track = cur.track;
    if (cur.source && this.ctx) {
      const rate = CAST[track.speaker].rate;
      track.offset = cur.startOffset + (this.ctx.currentTime - cur.startedAt) * rate;
      cur.source.onended = null;
      cur.source.stop();
    }
    if (track.state !== "ended") track.state = "paused";
    this.current = null;
    this.changed();
  }

  // ---- Kokoro playback ----

  private audio(): AudioContext {
    if (!this.ctx) this.ctx = new AudioContext();
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  /** The room around a voice: tone shaping, a compressor and a stone-hall echo. */
  private chain(tone: VoiceTone): Chain {
    const known = this.chains.get(tone);
    if (known) return known;
    const ctx = this.audio();
    const nodes: AudioNode[] = [];
    const filter = (type: BiquadFilterType, f: number, gain = 0) => {
      const n = ctx.createBiquadFilter();
      n.type = type;
      n.frequency.value = f;
      n.gain.value = gain;
      nodes.push(n);
    };
    if (tone === "low") {
      filter("lowshelf", 140, 5);
      filter("peaking", 3200, -2);
    } else {
      filter("highpass", 110);
      // Web Audio reads a high-pass Q in dB: -3 dB is the plain 2-pole filter ffmpeg uses.
      (nodes[0] as BiquadFilterNode).Q.value = -3.01;
      filter("peaking", 4200, 3);
      filter("peaking", 250, -2);
    }
    // The samples' compressor: threshold 0.12 (about -18 dB) at 3:1 for the
    // low voices, 0.15 (about -16.5 dB) at 2.5:1 for the clear ones.
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = tone === "low" ? -18.4 : -16.5;
    comp.ratio.value = tone === "low" ? 3 : 2.5;
    comp.knee.value = 0;
    comp.attack.value = tone === "low" ? 0.01 : 0.008;
    comp.release.value = tone === "low" ? 0.2 : 0.15;
    nodes.push(comp);
    for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]);
    // The stone-hall echo, as the samples' aecho: 0.8 of the voice plus
    // echoes at 55, 110, 190 and 290 ms, all at 0.75.
    const hall = ctx.createGain();
    hall.gain.value = 0.75;
    const dry = ctx.createGain();
    dry.gain.value = 0.8;
    comp.connect(dry).connect(hall);
    const echoes = [
      [0.055, 0.32],
      [0.11, 0.22],
      [0.19, 0.14],
      [0.29, 0.08],
    ];
    for (const [delay, gain] of echoes) {
      const d = ctx.createDelay(1);
      d.delayTime.value = delay;
      const g = ctx.createGain();
      g.gain.value = gain;
      comp.connect(d).connect(g).connect(hall);
    }
    // The samples are levelled to -16 LUFS. Measured on Kokoro's output, the
    // chain above lands near -29 (low) and -26 (clear), so these gains bring
    // it close, and a limiter stops any peak from clipping.
    const level = ctx.createGain();
    level.gain.value = tone === "low" ? 4.2 : 3.0;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -1.5;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.1;
    hall.connect(level).connect(limiter).connect(ctx.destination);
    const made = { input: nodes[0] };
    this.chains.set(tone, made);
    return made;
  }

  private playChunk(track: Track) {
    const cur = this.current;
    if (!cur || cur.track !== track) return;
    // Skip sentences that could not be made.
    while (track.sentence < track.sentences.length && track.chunks[track.sentence] === null) {
      track.sentence++;
      track.offset = 0;
    }
    if (track.sentence >= track.sentences.length) {
      track.state = "ended";
      track.sentence = 0;
      track.offset = 0;
      this.current = null;
      this.changed();
      return;
    }
    const buffer = track.chunks[track.sentence];
    if (!buffer) {
      track.state = "waiting";
      this.changed();
      return;
    }
    const ctx = this.audio();
    const voice = CAST[track.speaker];
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = voice.rate;
    source.connect(this.chain(voice.tone).input);
    const offset = Math.min(track.offset, buffer.duration);
    source.start(0, offset);
    cur.source = source;
    cur.startedAt = ctx.currentTime;
    cur.startOffset = offset;
    if (track.firstWaitMs === null && track.tappedAt !== null) {
      track.firstWaitMs = performance.now() - track.tappedAt;
    }
    track.state = "playing";
    source.onended = () => {
      if (this.current?.source !== source) return;
      track.sentence++;
      track.offset = 0;
      this.playChunk(track);
    };
    this.changed();
  }
}

let engine: VoiceEngine | null = null;

/** The one voice engine of the page. */
export function voiceEngine(): VoiceEngine {
  if (!engine) engine = new VoiceEngine();
  return engine;
}

export type { VoiceEngine };
