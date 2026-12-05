import type { ElementId } from "./elements.ts";

export type Platform = "ios" | "android";

export type IrStep =
  | { op: "launchApp"; resetStorage: boolean }
  | { op: "expectTextVisible"; text: string }
  | { op: "expectTextNotVisible"; text: string }
  | { op: "expectElementVisible"; id: ElementId }
  | { op: "expectElementNotVisible"; id: ElementId }
  | { op: "expectElementEnabled"; id: ElementId }
  | { op: "expectElementDisabled"; id: ElementId }
  | { op: "expectElementTextContains"; id: ElementId; text: string }
  | { op: "platformOnly"; platform: Platform; reason: string; steps: IrStep[] };

export interface IrTestCase {
  name: string;
  skippedPlatforms: Partial<Record<Platform, string>>;
  steps: IrStep[];
}

export interface IrSuite {
  sourceFile: string;
  suiteName: string;
  tests: IrTestCase[];
}
