#!/usr/bin/env bash
# Operator tooling: run the builder once for a turn and save its transcript.
# Usage: tools/run-turn.sh NNN [suffix] [resume-session-id]
# Reads docs/turns/NNN<suffix>-prompt.md; writes NNN<suffix>-transcript.jsonl and NNN<suffix>-output.md.
set -u
name="$1${2:-}"
resume=()
[ -n "${3:-}" ] && resume=(--resume "$3")
tmp="$(mktemp)"
claude -p "${resume[@]}" "$(cat "docs/turns/$name-prompt.md")" \
  --settings .claude/builder-settings.json \
  --setting-sources project \
  --strict-mcp-config \
  --output-format stream-json --verbose > "$tmp" 2>&1
code=$?
cp "$tmp" "docs/turns/$name-transcript.jsonl"
node tools/transcript-to-md.mjs "$tmp" > "docs/turns/$name-output.md"
echo "exit=$code"
sed -n '/## Report/,$p' "docs/turns/$name-output.md"
exit $code
