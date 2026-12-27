"use client";

import { useSyncExternalStore } from "react";
import { voiceEngine, type Track, type VoiceEngine } from "@/lib/voice/engine";

function useEngine(): VoiceEngine {
  const engine = voiceEngine();
  useSyncExternalStore(engine.subscribe, engine.getVersion, () => 0);
  return engine;
}

function seconds(ms: number | null): string {
  return ms === null ? "–" : `${(ms / 1000).toFixed(1)} s`;
}

function minutes(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return m > 0 ? `${m} min ${s} s` : `${s} s`;
}

function megabytes(bytes: number): string {
  return `${Math.round(bytes / 1e6)} MB`;
}

function label(track: Track | undefined): string {
  if (!track) return "Play sound";
  switch (track.state) {
    case "playing":
      return "Pause";
    case "waiting":
      return "Preparing the voice…";
    case "paused":
      return "Resume";
    case "ended":
      return "Play again";
    default:
      return "Play sound";
  }
}

/**
 * Play, pause and resume one opinion in its character's voice. A second tap
 * pauses; the next one goes on from that very point. The text stays on the
 * page either way.
 */
export function VoiceButton({ id, name }: { id: string; name: string }) {
  const engine = useEngine();
  const track = engine.track(id);
  const on = track?.state === "playing" || track?.state === "waiting";

  return (
    <div className="voice-box">
      <button
        type="button"
        className={`sound-toggle voice-button${on ? " is-on" : ""}`}
        onClick={() => engine.toggle(id)}
        disabled={!track}
        aria-label={`${label(track)}: ${name}`}
      >
        {track?.state === "waiting" ? <span className="waiting-dot" aria-hidden="true" /> : null}
        {label(track)}
      </button>
      <VoiceTimings engine={engine} track={track} />
    </div>
  );
}

/** For measuring on real devices while the voices are being tried out. */
function VoiceTimings({ engine, track }: { engine: VoiceEngine; track: Track | undefined }) {
  const rows: string[] = [];
  if (engine.mode === "device") {
    rows.push(
      engine.model === "failed"
        ? `Using this device's own voice: ${engine.error ?? "the voice model could not load"}.`
        : `Using this device's own voice: it made speech ${engine.benchRtf?.toFixed(2)}× slower than real time.`,
    );
  } else if (engine.model === "loading") {
    rows.push(
      engine.total > 0
        ? `Loading the voices: ${megabytes(engine.loaded)} of ${megabytes(engine.total)}.`
        : "Loading the voices…",
    );
  } else if (engine.model === "ready") {
    rows.push(
      `Voice model ready in ${seconds(engine.loadMs)}${engine.total > 0 ? ` (${megabytes(engine.total)} downloaded)` : ""}. This device makes 1 s of speech in ${engine.benchRtf?.toFixed(2)} s.`,
    );
  }
  if (track && engine.mode === "kokoro") {
    const made = track.chunks.filter((c) => c !== undefined).length;
    const first = track.firstChunkAt === null ? null : track.firstChunkAt - track.requestedAt;
    rows.push(
      `This opinion: first sentence ready ${seconds(first)} after its text arrived; ${made} of ${track.sentences.length} sentences made (${minutes(track.audioSec)} of speech in ${seconds(track.genMs)}).`,
    );
  }
  if (track?.firstWaitMs != null) {
    rows.push(`From your tap to the first word: ${seconds(track.firstWaitMs)}.`);
  }
  if (rows.length === 0) return null;
  return (
    <div className="voice-timings text-muted">
      <p className="voice-timings-title">Voice timings (for testing)</p>
      {rows.map((r) => (
        <p key={r}>{r}</p>
      ))}
    </div>
  );
}
