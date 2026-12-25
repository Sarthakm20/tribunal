import type { AdvocateKey, JudgeKey } from "../assets/keys";

/**
 * The spoken introduction (decision 0012). Presentation only: this text is
 * never sent to an agent, and it holds no verdict.
 */

export type Speaker = "herald" | AdvocateKey | JudgeKey;

export type IntroEntry = {
  speaker: Speaker;
  name: string;
  role: string;
  lines: readonly string[];
};

export const INTRO: readonly IntroEntry[] = [
  {
    speaker: "herald",
    name: "The Herald",
    role: "Voice of the court",
    lines: [
      "Welcome, traveller. Tonight this court hears the case of Jon Snow.",
      "After the fall of King's Landing, he killed Daenerys Targaryen on purpose. No one here disputes that.",
      "The question is whether he was justified, judged by what he knew at that moment.",
    ],
  },
  {
    speaker: "jon-snow",
    name: "The Shield",
    role: "Defence, argues as Jon Snow",
    lines: [
      "I am the Shield. I argue the part of Jon Snow, the accused.",
      "He loved her, and he had sworn loyalty to her. I will tell this court why he acted.",
    ],
  },
  {
    speaker: "tyrion-lannister",
    name: "The Book",
    role: "Defence, argues as Tyrion Lannister",
    lines: [
      "I am the Book. I argue the part of Tyrion Lannister, who warned Jon that she was a danger to others.",
      "I will ask the court to weigh what might have come next.",
    ],
  },
  {
    speaker: "daenerys-targaryen",
    name: "The Sun",
    role: "Prosecution, argues as Daenerys Targaryen",
    lines: [
      "I am the Sun. I argue the part of Daenerys Targaryen, who freed enslaved people and fought the Army of the Dead.",
      "She was given no trial and no warning. Tonight she is heard.",
    ],
  },
  {
    speaker: "grey-worm",
    name: "The Spear",
    role: "Prosecution, argues as Grey Worm",
    lines: [
      "I am the Spear. I argue the part of Grey Worm, who served her.",
      "She was not attacking Jon when he struck. I ask this court for justice.",
    ],
  },
  {
    speaker: "judge-a",
    name: "Judge A",
    role: "Duty and Right",
    lines: [
      "I am Judge A. I ask whether an act follows a rule that everyone could live by.",
    ],
  },
  {
    speaker: "judge-b",
    name: "Judge B",
    role: "Harm and Liberty",
    lines: [
      "I am Judge B. I ask what harm was prevented, what harm was caused, and to whom.",
    ],
  },
  {
    speaker: "judge-c",
    name: "Judge C",
    role: "Power and Responsibility",
    lines: [
      "I am Judge C. I ask how power was used, and who must answer for it.",
    ],
  },
  {
    speaker: "herald",
    name: "The Herald",
    role: "Voice of the court",
    lines: [
      "Each judge rules alone and never sees the others' rulings. Their verdicts are never combined.",
      "One choice is yours before we begin. How shall this court be formed?",
    ],
  },
];
