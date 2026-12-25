import { describe, expect, it } from "vitest";
import { loadChargeSheetText } from "../assets/load";
import { chargeSheetBlocks, type DocBlock } from "./charge-sheet-doc";

function allText(blocks: DocBlock[]): string[] {
  return blocks.flatMap((b) =>
    b.kind === "heading" ? [b.text] : b.kind === "list" ? b.items : b.lines,
  );
}

describe("chargeSheetBlocks", () => {
  it("makes headings, bullets and paragraphs", () => {
    const blocks = chargeSheetBlocks(
      "# Title\n\n## Part\nOne line.\nTwo line.\n\n- a\n- b\n\nAfter.",
    );
    expect(blocks).toEqual([
      { kind: "heading", level: 1, text: "Title" },
      { kind: "heading", level: 2, text: "Part" },
      { kind: "paragraph", lines: ["One line.", "Two line."] },
      { kind: "list", items: ["a", "b"] },
      { kind: "paragraph", lines: ["After."] },
    ]);
  });

  it("keeps a wrapped bullet line with its item", () => {
    expect(chargeSheetBlocks("- first\n  more\n- second")).toEqual([
      { kind: "list", items: ["first more", "second"] },
    ]);
  });

  it("handles Windows line endings and repeated blank lines", () => {
    expect(chargeSheetBlocks("## A\r\n\r\n\r\ntext\r\n")).toEqual([
      { kind: "heading", level: 2, text: "A" },
      { kind: "paragraph", lines: ["text"] },
    ]);
  });

  it("returns nothing for empty text", () => {
    expect(chargeSheetBlocks("")).toEqual([]);
    expect(chargeSheetBlocks("\n \n")).toEqual([]);
  });

  it("keeps markup as plain text", () => {
    expect(chargeSheetBlocks("<script>alert(1)</script> <b>x</b>")).toEqual([
      { kind: "paragraph", lines: ["<script>alert(1)</script> <b>x</b>"] },
    ]);
  });

  it("shows every line of TRB-JS-001", () => {
    const source = loadChargeSheetText("TRB-JS-001");
    const shown = allText(chargeSheetBlocks(source)).join("\n");
    for (const line of source.split("\n")) {
      const text = line.trim().replace(/^(#{1,6}|[-*+])[ \t]+/, "");
      if (text) expect(shown).toContain(text);
    }
  });
});
