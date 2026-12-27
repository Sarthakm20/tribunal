import type { Speaker } from "../view/intro";
import { CAST, type VoiceTone } from "./cast";
import { splitSentences } from "./script";

/**
 * Plays each opinion in its character's voice, in the browser only.
 *
 * The voice is made by Kokoro in a Web Worker (public/voice-worker.js), one
 * sentence at a time, so the first words can play long before the whole
 * opinion is made. Play, pause and resume keep their place to the sample.
 * When the model cannot load, or the device makes speech slower than it is
 * spoken, the browser's own voice reads instead, so nobody waits for it.
 */

export type ModelState = "idle" | "loading" | "ready" | "failed";
export type VoiceMode = "kokoro" | "device";
export type TrackState = "idle" | "waiting" | "playing" | "paused" | "ended";

/** Slower than this (seconds to make one second of speech) uses the device voice. */
const SLOW_RTF = 1;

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
  /** Kokoro keeps its place in seconds, the device voice in letters. */
  offsetUnit: "seconds" | "letters";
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
  mode: VoiceMode = "kokoro";
  loaded = 0;
  total = 0;
  loadMs: number | null = null;
  benchRtf: number | null = null;
  error: string | null = null;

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
    utterance: SpeechSynthesisUtterance | null;
    spokenFrom: number;
    charIndex: number;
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
      this.mode = "device";
      this.error = "This browser cannot run the voice model.";
      this.changed();
      return;
    }
    this.model = "loading";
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
    this.mode = "device";
    this.error = error;
    // A track that was waiting for the model is read by the device voice instead.
    const cur = this.current;
    if (cur && cur.track.state === "waiting") this.startDevice(cur.track);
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
      if (this.benchRtf !== null && this.benchRtf > SLOW_RTF) {
        this.mode = "device";
        const cur = this.current;
        if (cur && cur.track.state === "waiting") this.startDevice(cur.track);
      }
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
      offsetUnit: "seconds",
      requestedAt: performance.now(),
      firstChunkAt: null,
      doneAt: null,
      genMs: 0,
      audioSec: 0,
      tappedAt: null,
      firstWaitMs: null,
    };
    this.tracks.set(id, track);
    if (this.worker && this.mode === "kokoro") {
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
    this.current = { track, source: null, startedAt: 0, startOffset: 0, utterance: null, spokenFrom: 0, charIndex: 0 };
    if (this.mode === "device") {
      this.startDevice(track);
    } else {
      this.worker?.postMessage({ type: "first", id: track.id });
      this.audio(); // made inside the tap, so the browser lets it play
      this.playChunk(track);
    }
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
      track.offsetUnit = "seconds";
      cur.source.onended = null;
      cur.source.stop();
    }
    if (cur.utterance) {
      cur.utterance.onend = null;
      cur.utterance.onboundary = null;
      window.speechSynthesis.cancel();
      track.offset = cur.spokenFrom + cur.charIndex;
      track.offsetUnit = "letters";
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
      filter("peaking", 4200, 3);
      filter("peaking", 250, -2);
    }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = tone === "low" ? -18 : -16;
    comp.ratio.value = tone === "low" ? 3 : 2.5;
    nodes.push(comp);
    for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]);
    const out = ctx.createGain();
    out.gain.value = 0.9;
    comp.connect(out);
    // Echoes off the stone, as in the samples: 55, 110, 190 and 290 ms.
    const hall = [
      [0.055, 0.32],
      [0.11, 0.22],
      [0.19, 0.14],
      [0.29, 0.08],
    ];
    for (const [delay, gain] of hall) {
      const d = ctx.createDelay(1);
      d.delayTime.value = delay;
      const g = ctx.createGain();
      g.gain.value = gain;
      comp.connect(d).connect(g).connect(out);
    }
    out.connect(ctx.destination);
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
    // A place saved by the device voice is in letters: start the sentence again.
    const offset = track.offsetUnit === "seconds" ? Math.min(track.offset, buffer.duration) : 0;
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

  // ---- The device's own voice ----

  private startDevice(track: Track) {
    const cur = this.current;
    if (!cur || cur.track !== track || typeof window === "undefined" || !window.speechSynthesis) {
      return;
    }
    if (cur.source) {
      cur.source.onended = null;
      cur.source.stop();
      cur.source = null;
    }
    if (track.sentence >= track.sentences.length) {
      track.state = "ended";
      track.sentence = 0;
      track.offset = 0;
      this.current = null;
      this.changed();
      return;
    }
    const sentence = track.sentences[track.sentence];
    // A place saved by Kokoro is in seconds, not letters: start the sentence again.
    const from = track.offsetUnit === "letters" && track.offset < sentence.length ? track.offset : 0;
    const u = new SpeechSynthesisUtterance(sentence.slice(from));
    const tone = CAST[track.speaker].tone;
    u.pitch = tone === "low" ? 0.6 : 1.05;
    u.rate = 0.92;
    const voices = window.speechSynthesis.getVoices();
    const british = voices.find((v) => v.lang === "en-GB") ?? voices.find((v) => v.lang.startsWith("en"));
    if (british) u.voice = british;
    cur.utterance = u;
    cur.spokenFrom = from;
    cur.charIndex = 0;
    u.onboundary = (e) => {
      cur.charIndex = e.charIndex;
    };
    u.onend = () => {
      if (this.current?.utterance !== u) return;
      track.sentence++;
      track.offset = 0;
      this.startDevice(track);
    };
    if (track.firstWaitMs === null && track.tappedAt !== null) {
      track.firstWaitMs = performance.now() - track.tappedAt;
    }
    track.state = "playing";
    window.speechSynthesis.speak(u);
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
