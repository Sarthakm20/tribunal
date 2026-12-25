import { chargeSheetBlocks } from "@/lib/view/charge-sheet-doc";

/**
 * The charge sheet as a document (decision 0013). Read-only: nothing here can
 * be edited, and the text is shown as React text, never as raw HTML.
 */
export function ChargeSheetDocument({ text }: { text: string }) {
  const blocks = chargeSheetBlocks(text);
  return (
    <article className="sheet-doc" aria-label="Charge sheet">
      {blocks.map((block, i) => {
        if (block.kind === "heading") {
          return block.level === 1 ? (
            <h2 key={i} className="sheet-title">
              {block.text}
            </h2>
          ) : (
            <h3 key={i} className="sheet-heading">
              {block.text}
            </h3>
          );
        }
        if (block.kind === "list") {
          return (
            <ul key={i}>
              {block.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="whitespace-pre-line">
            {block.lines.join("\n")}
          </p>
        );
      })}
    </article>
  );
}
