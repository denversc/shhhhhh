import type { IrStep, IrSuite } from "../dsl/ir.ts";

function toPascalCase(snake: string): string {
  return snake
    .split("_")
    .filter((part) => part.length > 0)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("");
}

function toCamelCase(snake: string): string {
  const pascal = toPascalCase(snake);
  return pascal.length === 0 ? pascal : pascal[0].toLowerCase() + pascal.slice(1);
}

function escapeKotlinString(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\$/g, "\\$")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r")
    .replace(/\t/g, "\\t");
}

function emitSteps(steps: IrStep[], indent: string): string[] {
  const lines: string[] = [];
  for (const step of steps) {
    switch (step.op) {
      case "launchApp":
        lines.push(`${indent}driver.launchApp(resetStorage = ${step.resetStorage})`);
        break;
      case "expectTextVisible":
        lines.push(`${indent}driver.expectTextVisible("${escapeKotlinString(step.text)}")`);
        break;
      case "expectTextNotVisible":
        lines.push(`${indent}driver.expectTextNotVisible("${escapeKotlinString(step.text)}")`);
        break;
      case "expectElementVisible":
        lines.push(`${indent}driver.expectElementVisible("${escapeKotlinString(step.id)}")`);
        break;
      case "expectElementNotVisible":
        lines.push(`${indent}driver.expectElementNotVisible("${escapeKotlinString(step.id)}")`);
        break;
      case "expectElementEnabled":
        lines.push(`${indent}driver.expectElementEnabled("${escapeKotlinString(step.id)}")`);
        break;
      case "expectElementDisabled":
        lines.push(`${indent}driver.expectElementDisabled("${escapeKotlinString(step.id)}")`);
        break;
      case "expectElementTextContains":
        lines.push(
          `${indent}driver.expectElementTextContains("${escapeKotlinString(step.id)}", "${escapeKotlinString(step.text)}")`,
        );
        break;
      case "platformOnly":
        if (step.platform === "android") {
          lines.push(`${indent}// Platform exception (Android only): ${step.reason}`);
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

export function androidFileName(suiteName: string): string {
  return `${toPascalCase(suiteName)}ConformanceTest.kt`;
}

export function emitAndroidSuite(suite: IrSuite): string {
  const className = `${toPascalCase(suite.suiteName)}ConformanceTest`;
  const hasSkippedTests = suite.tests.some((t) => t.skippedPlatforms.android !== undefined);

  const lines: string[] = [
    "// GENERATED FILE — DO NOT EDIT.",
    `// Source: conformance-tests/src/conformance_tests/${suite.sourceFile}`,
    "// Regenerate with: ./scripts/generate_conformance_tests.zsh",
    "",
    "package prefix924.shhhhhh.conformance.generated",
    "",
    "import androidx.compose.ui.test.junit4.createEmptyComposeRule",
    "import androidx.test.ext.junit.runners.AndroidJUnit4",
    "import org.junit.After",
  ];
  if (hasSkippedTests) {
    lines.push("import org.junit.Assume");
  }
  lines.push(
    "import org.junit.Before",
    "import org.junit.Rule",
    "import org.junit.Test",
    "import org.junit.runner.RunWith",
    "import prefix924.shhhhhh.conformance.ConformanceTestDriver",
    "",
    "@RunWith(AndroidJUnit4::class)",
    `class ${className} {`,
    "  @get:Rule val composeTestRule = createEmptyComposeRule()",
    "",
    "  private lateinit var driver: ConformanceTestDriver",
    "",
    "  @Before",
    "  fun setUp() {",
    "    driver = ConformanceTestDriver(composeTestRule)",
    "  }",
    "",
    "  @After",
    "  fun tearDown() {",
    "    driver.tearDown()",
    "  }",
  );

  for (const testCase of suite.tests) {
    const methodName = toCamelCase(testCase.name);
    lines.push("");
    lines.push("  @Test");
    lines.push(`  fun ${methodName}() {`);
    const skipReason = testCase.skippedPlatforms.android;
    if (skipReason !== undefined) {
      lines.push(`    Assume.assumeTrue("${escapeKotlinString(skipReason)}", false)`);
    } else {
      lines.push(...emitSteps(testCase.steps, "    "));
    }
    lines.push("  }");
  }

  lines.push("}");
  lines.push("");
  return lines.join("\n");
}
