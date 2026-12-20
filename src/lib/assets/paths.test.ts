import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ASSETS_DIR } from "@/lib/assets/paths";

describe("assets folder", () => {
  it("holds the TRB-JS-001 charge sheet, starting with '# Charge sheet'", async () => {
    const chargeSheetPath = path.join(
      ASSETS_DIR,
      "charge-sheets",
      "TRB-JS-001.md",
    );

    expect(existsSync(chargeSheetPath)).toBe(true);

    const text = await readFile(chargeSheetPath, "utf8");
    const firstLine = text.split(/\r?\n/)[0];
    expect(firstLine).toBe("# Charge sheet");
  });
});
