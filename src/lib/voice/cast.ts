import type { Speaker } from "../view/intro";

/**
 * The introduction is spoken: each line is recorded once in its character's
 * voice (a Kokoro voice blend the owner approved on Dec 27, lowered and given
 * a stone-hall echo) by tools/voices/make_voices.py. Only the introduction
 * has a voice; the opinions after a version is chosen are read, not heard.
 */

/** The recorded intro line for entry `index` of INTRO. */
export function introClip(index: number, speaker: Speaker): string {
  return `/audio/intro/${String(index).padStart(2, "0")}-${speaker}.mp3`;
}
