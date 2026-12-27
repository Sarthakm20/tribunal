"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The throne room's sound: wind through the hall, a low fire and crackling
 * torches. Made in the browser with the Web Audio API from generated noise,
 * so there is no audio file and nothing to license. It never starts by
 * itself: browsers allow sound only after the reader asks for it, and it
 * stops when the cover is left.
 */

const VOLUME = 0.8;

function noiseBuffer(
  ctx: AudioContext,
  seconds: number,
  brown: boolean,
): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    } else {
      data[i] = white;
    }
  }
  return buffer;
}

/** One short crackle: a burst of noise that dies away fast. */
function crackleBuffer(ctx: AudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * 0.04);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 4);
  }
  return buffer;
}

function startAmbience(ctx: AudioContext): () => void {
  const t = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, t);
  master.gain.linearRampToValueAtTime(VOLUME, t + 2.5);
  master.connect(ctx.destination);

  const sources: AudioScheduledSourceNode[] = [];

  // Wind: brown noise through a low-pass filter that slowly opens and closes.
  const wind = ctx.createBufferSource();
  wind.buffer = noiseBuffer(ctx, 6, true);
  wind.loop = true;
  const windFilter = ctx.createBiquadFilter();
  windFilter.type = "lowpass";
  windFilter.frequency.value = 420;
  windFilter.Q.value = 0.8;
  const windGain = ctx.createGain();
  windGain.gain.value = 0.32;
  const sweep = ctx.createOscillator();
  sweep.frequency.value = 0.07;
  const sweepDepth = ctx.createGain();
  sweepDepth.gain.value = 240;
  sweep.connect(sweepDepth).connect(windFilter.frequency);
  const gust = ctx.createOscillator();
  gust.frequency.value = 0.11;
  const gustDepth = ctx.createGain();
  gustDepth.gain.value = 0.12;
  gust.connect(gustDepth).connect(windGain.gain);
  wind.connect(windFilter).connect(windGain).connect(master);
  sources.push(wind, sweep, gust);

  // The fire's low roar.
  const roar = ctx.createBufferSource();
  roar.buffer = noiseBuffer(ctx, 5, true);
  roar.loop = true;
  const roarFilter = ctx.createBiquadFilter();
  roarFilter.type = "lowpass";
  roarFilter.frequency.value = 160;
  const roarGain = ctx.createGain();
  roarGain.gain.value = 0.35;
  roar.connect(roarFilter).connect(roarGain).connect(master);
  sources.push(roar);

  for (const s of sources) s.start(t);

  // Crackles at random moments.
  const crackle = crackleBuffer(ctx);
  const crackleFilter = ctx.createBiquadFilter();
  crackleFilter.type = "highpass";
  crackleFilter.frequency.value = 1400;
  crackleFilter.connect(master);
  let timer: ReturnType<typeof setTimeout> | null = null;
  const pop = () => {
    const src = ctx.createBufferSource();
    src.buffer = crackle;
    src.playbackRate.value = 0.6 + Math.random() * 0.9;
    const gain = ctx.createGain();
    gain.gain.value = 0.04 + Math.random() * 0.2;
    src.connect(gain).connect(crackleFilter);
    src.start();
    timer = setTimeout(
      pop,
      70 + Math.random() * (Math.random() < 0.2 ? 900 : 260),
    );
  };
  pop();

  return () => {
    if (timer !== null) clearTimeout(timer);
    const end = ctx.currentTime;
    master.gain.cancelScheduledValues(end);
    master.gain.setValueAtTime(master.gain.value, end);
    master.gain.linearRampToValueAtTime(0, end + 0.6);
    setTimeout(() => {
      for (const s of sources) s.stop();
      void ctx.close();
    }, 700);
  };
}

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

/** A small button over the cover that turns the throne room's sound on and off. */
export function AmbientSound() {
  const [on, setOn] = useState(false);
  const stop = useRef<(() => void) | null>(null);

  // Stop the sound when the cover is left.
  useEffect(
    () => () => {
      stop.current?.();
      stop.current = null;
    },
    [],
  );

  function toggle() {
    if (stop.current) {
      stop.current();
      stop.current = null;
      setOn(false);
      return;
    }
    const Context =
      window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
    if (!Context) return;
    stop.current = startAmbience(new Context());
    setOn(true);
  }

  return (
    <button type="button" className="sound-toggle" onClick={toggle}>
      {on ? "Mute" : "Play sound"}
    </button>
  );
}
