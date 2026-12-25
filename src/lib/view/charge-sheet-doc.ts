/**
 * Turns the charge sheet's Markdown into blocks the page can show as a
 * document (decision 0013). Headings, bullet lists and paragraphs only.
 * Every non-blank source line ends up in exactly one block, and the blocks
 * hold plain text: the page renders them as React text, never as HTML.
 */

export type DocBlock =
  | { kind: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "paragraph"; lines: string[] };

const HEADING = /^(#{1,6})[ \t]+(.*)$/;
const BULLET = /^[-*+][ \t]+(.*)$/;

export function chargeSheetBlocks(source: string): DocBlock[] {
  const blocks: DocBlock[] = [];
  const lines = source.replace(/\r\n?/g, "\n").split("\n");

  for (const raw of lines) {
    const line = raw.trim();
    const last = blocks[blocks.length - 1];

    if (line === "") {
      // A blank line ends a paragraph or a list.
      if (last && !(last.kind === "paragraph" && last.lines.length === 0)) {
        blocks.push({ kind: "paragraph", lines: [] });
      }
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      blocks.push({
        kind: "heading",
        level: heading[1].length as 1 | 2 | 3 | 4 | 5 | 6,
        text: heading[2].trim(),
      });
      continue;
    }

    const bullet = BULLET.exec(line);
    if (bullet) {
      if (last?.kind === "list") last.items.push(bullet[1].trim());
      else blocks.push({ kind: "list", items: [bullet[1].trim()] });
      continue;
    }

    // A plain line. It continues an open paragraph; after a list item it
    // continues that item (a wrapped bullet); otherwise it opens a paragraph.
    if (last?.kind === "paragraph" && last.lines.length > 0) {
      last.lines.push(line);
    } else if (last?.kind === "paragraph") {
      last.lines.push(line); // the empty marker paragraph becomes this one
    } else if (last?.kind === "list" && /^[ \t]/.test(raw)) {
      last.items[last.items.length - 1] += ` ${line}`;
    } else {
      blocks.push({ kind: "paragraph", lines: [line] });
    }
  }

  return blocks.filter((b) => b.kind !== "paragraph" || b.lines.length > 0);
}
