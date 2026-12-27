// The character voices, made in the browser with Kokoro (kokoro-js, Apache-2.0).
// Runs in a module Web Worker so making speech never freezes the page.
//
// Messages in:
//   { type: "init", voices: { [alias]: "/voices/<key>.bin" } }
//   { type: "speak", id, alias, speed, sentences: string[] }
//   { type: "first", id }     move this job to the front of the queue
//   { type: "cancel", id }
// Messages out:
//   { type: "progress", loaded, total }          model download, in bytes
//   { type: "ready", loadMs, benchRtf }          model loaded and timed on one sentence
//   { type: "failed", error }
//   { type: "chunk", id, index, audio, sampleRate, genMs }
//   { type: "done", id }

const KOKORO_URL = "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js";
const MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";
const VOICE_URL = `https://huggingface.co/${MODEL_ID}/resolve/main/voices/`;

let tts = null;
let aliases = {};
const queue = [];
let working = false;

// kokoro-js fetches a voice by its name from the model's own folder. Each
// character's blend is filed under one British voice name, so those requests
// are answered with the blend served by this app.
const realFetch = self.fetch.bind(self);
self.fetch = (input, init) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (url.startsWith(VOICE_URL)) {
    const name = url.slice(VOICE_URL.length).replace(/\.bin$/, "");
    if (aliases[name]) return realFetch(new URL(aliases[name], self.location.origin), init);
  }
  return realFetch(input, init);
};

async function init(voices) {
  aliases = voices;
  try {
    // A blend may have changed since the last visit, so drop kokoro-js's own cache of voices.
    await caches.delete("kokoro-voices");
  } catch {
    // Cache storage is not available; the voices are fetched again, which is fine.
  }
  const started = performance.now();
  try {
    const { KokoroTTS } = await import(/* webpackIgnore: true */ KOKORO_URL);
    const files = new Map();
    tts = await KokoroTTS.from_pretrained(MODEL_ID, {
      dtype: "q8",
      device: "wasm",
      progress_callback: (p) => {
        if (p.status === "progress" && p.file) {
          files.set(p.file, { loaded: p.loaded ?? 0, total: p.total ?? 0 });
          let loaded = 0;
          let total = 0;
          for (const f of files.values()) {
            loaded += f.loaded;
            total += f.total;
          }
          self.postMessage({ type: "progress", loaded, total });
        }
      },
    });
    const loadMs = performance.now() - started;
    // Time one short sentence, to tell a device that is too slow.
    const alias = Object.keys(aliases)[0];
    const t0 = performance.now();
    const audio = await tts.generate("The court will now hear the advocates.", { voice: alias, speed: 1 });
    const benchRtf = (performance.now() - t0) / 1000 / (audio.audio.length / audio.sampling_rate);
    self.postMessage({ type: "ready", loadMs, benchRtf });
    pump();
  } catch (error) {
    self.postMessage({ type: "failed", error: String(error) });
  }
}

async function pump() {
  if (working || !tts) return;
  working = true;
  while (queue.length > 0) {
    const job = queue[0];
    if (job.next >= job.sentences.length) {
      queue.shift();
      self.postMessage({ type: "done", id: job.id });
      continue;
    }
    const index = job.next++;
    const t0 = performance.now();
    try {
      const out = await tts.generate(job.sentences[index], { voice: job.alias, speed: job.speed });
      const audio = out.audio;
      self.postMessage(
        {
          type: "chunk",
          id: job.id,
          index,
          audio,
          sampleRate: out.sampling_rate,
          genMs: performance.now() - t0,
        },
        [audio.buffer],
      );
    } catch (error) {
      self.postMessage({ type: "chunk", id: job.id, index, audio: null, sampleRate: 24000, genMs: 0, error: String(error) });
    }
  }
  working = false;
}

self.onmessage = (event) => {
  const msg = event.data;
  if (msg.type === "init") {
    void init(msg.voices);
  } else if (msg.type === "speak") {
    if (!queue.some((j) => j.id === msg.id)) {
      queue.push({ id: msg.id, alias: msg.alias, speed: msg.speed, sentences: msg.sentences, next: 0 });
    }
    void pump();
  } else if (msg.type === "first") {
    const i = queue.findIndex((j) => j.id === msg.id);
    // The sentence being made finishes first; then this job goes on.
    if (i > 0) queue.unshift(...queue.splice(i, 1));
  } else if (msg.type === "cancel") {
    const i = queue.findIndex((j) => j.id === msg.id);
    if (i >= 0) queue.splice(i, 1);
  }
};
