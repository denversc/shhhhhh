import type { IrStep, IrSuite } from "../dsl/ir.ts";

function toPascalCase(snake: string): string {
  return snake
    .split("_")
    .filter((part) => part.length > 0)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function escapeSwiftString(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r")
    .replace(/\t/g, "\\t");
}

function formatCall(indent: string, callee: string, args: string[]): string[] {
  const singleLine = `${indent}${callee}(${args.join(", ")})`;
  if (singleLine.length <= 100) {
    return [singleLine];
  }
  const argIndent = `${indent}  `;
  return [
    `${indent}${callee}(`,
    ...args.map((arg, index) => `${argIndent}${arg}${index < args.length - 1 ? "," : ""}`),
    `${indent})`,
  ];
}

function emitSteps(steps: IrStep[], indent: string): string[] {
  const lines: string[] = [];
  for (const step of steps) {
    switch (step.op) {
      case "launchApp":
        lines.push(
          ...formatCall(indent, "driver.launchApp", [`resetStorage: ${step.resetStorage}`]),
        );
        break;
      case "expectTextVisible":
        lines.push(
          ...formatCall(indent, "driver.expectTextVisible", [`"${escapeSwiftString(step.text)}"`]),
        );
        break;
      case "expectTextNotVisible":
        lines.push(
          ...formatCall(indent, "driver.expectTextNotVisible", [
            `"${escapeSwiftString(step.text)}"`,
          ]),
        );
        break;
      case "expectElementVisible":
        lines.push(
          ...formatCall(indent, "driver.expectElementVisible", [`"${escapeSwiftString(step.id)}"`]),
        );
        break;
      case "expectElementNotVisible":
        lines.push(
          ...formatCall(indent, "driver.expectElementNotVisible", [
            `"${escapeSwiftString(step.id)}"`,
          ]),
        );
        break;
      case "expectElementEnabled":
        lines.push(
          ...formatCall(indent, "driver.expectElementEnabled", [`"${escapeSwiftString(step.id)}"`]),
        );
        break;
      case "expectElementDisabled":
        lines.push(
          ...formatCall(indent, "driver.expectElementDisabled", [
            `"${escapeSwiftString(step.id)}"`,
          ]),
        );
        break;
      case "expectElementTextContains":
        lines.push(
          ...formatCall(indent, "driver.expectElementTextContains", [
            `"${escapeSwiftString(step.id)}"`,
            `"${escapeSwiftString(step.text)}"`,
          ]),
        );
        break;
      case "platformOnly":
        if (step.platform === "ios") {
          lines.push(`${indent}// Platform exception (iOS only): ${step.reason}`);
          lines.push(...emitSteps(step.steps, indent));
        }
        break;
      default: {
        const exhaustive: never = step;
        throw new Error(`Unhandled IR step: ${JSON.stringify(exhaustive)}`);
      }
    }
  }
  return lines;
}

export function iosFileName(suiteName: string): string {
  return `${toPascalCase(suiteName)}ConformanceTests.swift`;
}

export function emitIosSuite(suite: IrSuite): string {
  const className = `${toPascalCase(suite.suiteName)}ConformanceTests`;
  const lines: string[] = [
    "// GENERATED FILE — DO NOT EDIT.",
    `// Source: conformance-tests/src/conformance_tests/${suite.sourceFile}`,
    "// Regenerate with: ./scripts/generate_conformance_tests.zsh",
    "",
    "import XCTest",
    "",
    `final class ${className}: XCTestCase {`,
    "  override func setUpWithError() throws {",
    "    continueAfterFailure = false",
    "  }",
  ];

  for (const testCase of suite.tests) {
    const methodName = `test${toPascalCase(testCase.name)}`;
    lines.push("");
    const skipReason = testCase.skippedPlatforms.ios;
    if (skipReason !== undefined) {
      lines.push("  @MainActor");
      lines.push(`  func ${methodName}() throws {`);
      lines.push(`    throw XCTSkip("${escapeSwiftString(skipReason)}")`);
      lines.push("  }");
      continue;
    }

    lines.push("  @MainActor");
    lines.push(`  func ${methodName}() throws {`);
    lines.push("    let driver = ConformanceTestDriver()");
    lines.push(...emitSteps(testCase.steps, "    "));
    lines.push("  }");
  }

  lines.push("}");
  lines.push("");
  return lines.join("\n");
}
