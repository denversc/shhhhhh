import type { ElementId } from "./elements.ts";
import type { IrStep, IrSuite, IrTestCase, Platform } from "./ir.ts";

let activeSuite: IrSuite | null = null;
let activeTest: IrTestCase | null = null;
let activeStepStack: IrStep[][] = [];

export function beginSuite(sourceFile: string, suiteName: string): void {
  if (activeSuite !== null) {
    throw new Error(`Suite already active: ${activeSuite.suiteName}`);
  }
  activeSuite = { sourceFile, suiteName, tests: [] };
}

export function endSuite(): IrSuite {
  if (activeSuite === null) {
    throw new Error("No active suite to end");
  }
  const finished = activeSuite;
  activeSuite = null;
  return finished;
}

function recordStep(step: IrStep): void {
  const currentSteps = activeStepStack.at(-1);
  if (activeTest === null || currentSteps === undefined) {
    throw new Error(`DSL call '${step.op}' must be invoked inside a test(...) block`);
  }
  currentSteps.push(step);
}

export function test(name: string, fn: () => void): void {
  if (activeSuite === null) {
    throw new Error(`test("${name}") called outside of an active conformance suite`);
  }
  if (activeTest !== null) {
    throw new Error(`Nested test("${name}") calls are not supported`);
  }
  if (!/^[a-z][a-z0-9_]*$/.test(name)) {
    throw new Error(
      `Test name "${name}" must be snake_case starting with a lowercase letter (e.g. "first_launch_shows_entropy_screen")`,
    );
  }
  if (activeSuite.tests.some((existing) => existing.name === name)) {
    throw new Error(`Duplicate test name "${name}" in suite "${activeSuite.suiteName}"`);
  }

  const testCase: IrTestCase = {
    name,
    skippedPlatforms: {},
    steps: [],
  };
  activeTest = testCase;
  activeStepStack = [testCase.steps];
  try {
    fn();
  } finally {
    activeTest = null;
    activeStepStack = [];
  }
  activeSuite.tests.push(testCase);
}

export function skipPlatform(platform: Platform, reason: string): void {
  if (activeTest === null) {
    throw new Error("skipPlatform(...) must be called inside a test(...) block");
  }
  if (reason.trim().length === 0) {
    throw new Error("skipPlatform(...) requires a non-empty justification reason");
  }
  activeTest.skippedPlatforms[platform] = reason.trim();
}

export function platformOnly(platform: Platform, reason: string, fn: () => void): void {
  if (activeTest === null) {
    throw new Error("platformOnly(...) must be called inside a test(...) block");
  }
  if (reason.trim().length === 0) {
    throw new Error("platformOnly(...) requires a non-empty justification reason");
  }
  const nestedSteps: IrStep[] = [];
  activeStepStack.push(nestedSteps);
  try {
    fn();
  } finally {
    activeStepStack.pop();
  }
  recordStep({ op: "platformOnly", platform, reason: reason.trim(), steps: nestedSteps });
}

export function launchApp(options?: { resetStorage?: boolean }): void {
  recordStep({
    op: "launchApp",
    resetStorage: options?.resetStorage ?? true,
  });
}

export function expectTextVisible(text: string): void {
  recordStep({ op: "expectTextVisible", text });
}

export function expectTextNotVisible(text: string): void {
  recordStep({ op: "expectTextNotVisible", text });
}

export function expectElementVisible(id: ElementId): void {
  recordStep({ op: "expectElementVisible", id });
}

export function expectElementNotVisible(id: ElementId): void {
  recordStep({ op: "expectElementNotVisible", id });
}

export function expectElementEnabled(id: ElementId): void {
  recordStep({ op: "expectElementEnabled", id });
}

export function expectElementDisabled(id: ElementId): void {
  recordStep({ op: "expectElementDisabled", id });
}

export function expectElementTextContains(id: ElementId, text: string): void {
  recordStep({ op: "expectElementTextContains", id, text });
}
