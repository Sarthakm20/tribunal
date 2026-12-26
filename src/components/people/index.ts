import type { ComponentType } from "react";
import type { PersonProps } from "./parts";
import { Book } from "./book";
import { Herald } from "./herald";
import { JudgeA, JudgeB, JudgeC } from "./judges";
import { Shield } from "./shield";
import { Spear } from "./spear";
import { Sun } from "./sun";

export { ROBES } from "./robes";
export type { PersonProps };

export type PersonKey =
  | "herald"
  | "jon-snow"
  | "tyrion-lannister"
  | "daenerys-targaryen"
  | "grey-worm"
  | "judge-a"
  | "judge-b"
  | "judge-c";

/** One drawing per person, all in the same 240 x 280 box. */
export const PEOPLE: Record<PersonKey, ComponentType<PersonProps>> = {
  herald: Herald,
  "jon-snow": Shield,
  "tyrion-lannister": Book,
  "daenerys-targaryen": Sun,
  "grey-worm": Spear,
  "judge-a": JudgeA,
  "judge-b": JudgeB,
  "judge-c": JudgeC,
};
