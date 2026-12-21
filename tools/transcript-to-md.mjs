// Operator tooling (not application code): turns a builder transcript saved with
// `claude -p ... --output-format stream-json --verbose` into readable Markdown.
// Usage: node tools/transcript-to-md.mjs docs/turns/NNN-transcript.jsonl > docs/turns/NNN-output.md
import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node tools/transcript-to-md.mjs <transcript.jsonl>");
  process.exit(1);
}

const MAX_RESULT_LINES = 40;
const out = [];
const push = (s = "") => out.push(s);
const fence = (s) => "````text\n" + s.replace(/\s+$/, "") + "\n````";
const clip = (s) => {
  const lines = String(s).split(/\r?\n/);
  return lines.length > MAX_RESULT_LINES
    ? lines.slice(0, MAX_RESULT_LINES).join("\n") + `\n… (${lines.length - MAX_RESULT_LINES} more lines in the .jsonl transcript)`
    : lines.join("\n");
};
const toolInput = (name, input = {}) => {
  if (input.command) return input.command;
  if (input.file_path) return input.file_path + (input.old_string ? " (edit)" : "");
  if (input.pattern) return input.pattern + (input.path ? ` in ${input.path}` : "");
  return JSON.stringify(input).slice(0, 300);
};
const resultText = (content) =>
  Array.isArray(content)
    ? content.map((c) => (c.type === "text" ? c.text : `[${c.type}]`)).join("\n")
    : String(content ?? "");

for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
  if (!line.trim()) continue;
  let ev;
  try {
    ev = JSON.parse(line);
  } catch {
    push(fence(line));
    continue;
  }
  if (ev.type === "system" && ev.subtype === "init") {
    push(`# Builder transcript`);
    push();
    push(`- Model: \`${ev.model}\``);
    push(`- Claude Code: \`${ev.claude_code_version ?? "unknown"}\``);
    push(`- Permission mode: \`${ev.permissionMode}\``);
    push(`- Session: \`${ev.session_id}\``);
    push();
  } else if (ev.type === "assistant") {
    for (const block of ev.message?.content ?? []) {
      if (block.type === "text" && block.text.trim()) {
        push(block.text.trim());
        push();
      } else if (block.type === "tool_use") {
        push(`**→ ${block.name}:** \`${toolInput(block.name, block.input).replace(/`/g, "'")}\``);
        push();
      }
    }
  } else if (ev.type === "user") {
    for (const block of ev.message?.content ?? []) {
      if (block.type === "tool_result") {
        const text = resultText(block.content);
        if (text.trim()) {
          push((block.is_error ? "**Tool error:**\n\n" : "") + fence(clip(text)));
          push();
        }
      }
    }
  } else if (ev.type === "result") {
    push(`---`);
    push();
    push(`**Run finished:** ${ev.subtype}${ev.is_error ? " (error)" : ""} · turns: ${ev.num_turns} · duration: ${Math.round((ev.duration_ms ?? 0) / 1000)} s`);
    if (ev.permission_denials?.length) {
      push();
      push(`**Permission denials:**`);
      for (const d of ev.permission_denials) push(`- ${d.tool_name}: \`${toolInput(d.tool_name, d.tool_input)}\``);
    }
    push();
  }
}

process.stdout.write(out.join("\n") + "\n");
