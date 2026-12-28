import { INTRO, type Speaker } from "./intro";

/**
 * The steps of the home page and the typewriter, as pure functions
 * (decision 0012). No timers and no DOM here, so they can be tested.
 */

export type Step = "title" | "intro" | "choice";

export type Flow = {
  step: Step;
  /** Which entry of the introduction is on screen. */
  index: number;
  /** How many characters of that entry's text are visible. */
  revealed: number;
};

export type FlowAction =
  | { type: "enter"; instant: boolean }
  | { type: "continue"; instant: boolean }
  | { type: "back" }
  | { type: "skip" }
  | { type: "home" }
  | { type: "again"; instant: boolean }
  | { type: "tick"; amount: number };

export const INITIAL_FLOW: Flow = { step: "title", index: 0, revealed: 0 };

/** One entry's lines as one text; lines are separated by a newline. */
export function entryText(index: number): string {
  return INTRO[index]?.lines.join("\n") ?? "";
}

export function entryLength(index: number): number {
  return entryText(index).length;
}

/** The part of the text that is visible after `revealed` characters. */
export function visibleText(text: string, revealed: number): string {
  return text.slice(0, Math.max(0, revealed));
}

/** "3 of 9" */
export function progressLabel(index: number): string {
  return `${index + 1} of ${INTRO.length}`;
}

/** The 8 distinct speakers in the order they first speak. */
export function speakersInOrder(): Speaker[] {
  const seen: Speaker[] = [];
  for (const entry of INTRO) {
    if (!seen.includes(entry.speaker)) seen.push(entry.speaker);
  }
  return seen;
}

/**
 * Does a click on the dialogue box count as Continue? Not when the click
 * landed on a button or link inside the box (that control acts alone), and
 * not when the reader has selected text (selecting must not move on).
 */
export function boxClickContinues(
  onControl: boolean,
  selectedText: string,
): boolean {
  return !onControl && selectedText.trim().length === 0;
}

function startEntry(index: number, instant: boolean): Flow {
  return {
    step: "intro",
    index,
    revealed: instant ? entryLength(index) : 0,
  };
}

export function flowReducer(flow: Flow, action: FlowAction): Flow {
  switch (action.type) {
    case "enter":
    case "again":
      return startEntry(0, action.instant);

    case "skip":
      return { ...flow, step: "choice" };

    case "home":
      return INITIAL_FLOW;

    case "tick":
      if (flow.step !== "intro") return flow;
      return {
        ...flow,
        revealed: Math.min(
          entryLength(flow.index),
          flow.revealed + Math.max(0, action.amount),
        ),
      };

    case "continue": {
      if (flow.step !== "intro") return flow;
      // A line still appearing is shown in full first; the next press moves on.
      if (flow.revealed < entryLength(flow.index)) {
        return { ...flow, revealed: entryLength(flow.index) };
      }
      if (flow.index >= INTRO.length - 1) {
        return { ...flow, step: "choice" };
      }
      return startEntry(flow.index + 1, action.instant);
    }

    case "back": {
      if (flow.step !== "intro") return flow;
      if (flow.index === 0) return INITIAL_FLOW;
      // The earlier line was already heard, so it shows in full.
      return startEntry(flow.index - 1, true);
    }
  }
}
