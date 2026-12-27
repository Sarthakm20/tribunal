import type { Speaker } from "../view/intro";

/**
 * Each character's voice: a blend of Kokoro voices, approved by the owner
 * from samples (Dec 27). The blends are made once by
 * tools/voices/make_voices.py into public/voices/<key>.bin, and the intro
 * lines are recorded by the same script into public/audio/intro/.
 *
 * In the browser the voice is made at `genSpeed`, then played back at
 * `rate`. Playing slower lowers the pitch and the formants together, which
 * is what the script's pitch shift does, and the two factors together keep
 * the speaking speed the script used (speed = genSpeed x rate).
 */
export type VoiceTone = "low" | "clear";

export type CastVoice = {
  /** The blended voice file, served from public/voices/. */
  file: string;
  /**
   * The Kokoro voice name the browser worker files this blend under. Every
   * alias is a British voice, so the words are read with British phonemes,
   * as in the samples.
   */
  alias: string;
  genSpeed: number;
  rate: number;
  tone: VoiceTone;
};

function voice(key: Speaker, alias: string, speed: number, pitch: number, tone: VoiceTone): CastVoice {
  // A pitch close to 1 is left alone: the queens keep their own pitch.
  const rate = tone === "clear" ? 1 : pitch;
  return {
    file: `/voices/${key}.bin`,
    alias,
    genSpeed: Math.round((speed / rate) * 1000) / 1000,
    rate,
    tone,
  };
}

export const CAST: Record<Speaker, CastVoice> = {
  herald: voice("herald", "bm_george", 0.85, 0.86, "low"),
  "jon-snow": voice("jon-snow", "bm_lewis", 0.88, 0.87, "low"),
  "tyrion-lannister": voice("tyrion-lannister", "bm_daniel", 0.95, 0.9, "low"),
  "grey-worm": voice("grey-worm", "bm_fable", 0.82, 0.84, "low"),
  "daenerys-targaryen": voice("daenerys-targaryen", "bf_emma", 0.92, 1.02, "clear"),
  "judge-a": voice("judge-a", "bf_isabella", 0.84, 0.83, "low"),
  "judge-b": voice("judge-b", "bf_alice", 0.82, 0.82, "low"),
  "judge-c": voice("judge-c", "bf_lily", 0.9, 0.98, "clear"),
};

/** The recorded intro line for entry `index` of INTRO. */
export function introClip(index: number, speaker: Speaker): string {
  return `/audio/intro/${String(index).padStart(2, "0")}-${speaker}.mp3`;
}
