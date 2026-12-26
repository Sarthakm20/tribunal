// Operator tooling: screenshot a local HTML file or localhost page with the installed Edge.
// Usage: node tools/shot.mjs <file-or-localhost-url> <out.png> [width] [height]
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [, , target, out, width = "1280", height = "720"] = process.argv;
if (!target || !out) throw new Error("usage: shot.mjs <file-or-url> <out.png> [width] [height]");
const isUrl = /^https?:/.test(target);
if (isUrl && new URL(target).hostname !== "localhost") throw new Error("localhost only");
const edge = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
if (!edge) throw new Error("Edge not found");
const result = spawnSync(edge, [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
  `--user-data-dir=${mkdtempSync(join(tmpdir(), "shot-"))}`,
  `--window-size=${width},${height}`,
  "--virtual-time-budget=3000",
  `--screenshot=${resolve(out)}`,
  isUrl ? target : pathToFileURL(resolve(target)).href,
], { timeout: 60000 });
if (!existsSync(resolve(out))) throw new Error(`no screenshot: ${result.stderr}`);
console.log(resolve(out));
