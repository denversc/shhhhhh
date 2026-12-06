import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { beginSuite, endSuite } from "../dsl/dsl.ts";
import type { ElementId } from "../dsl/elements.ts";
import type { IrStep, IrSuite } from "../dsl/ir.ts";
import { androidFileName, emitAndroidSuite } from "./emit_android.ts";
import { emitIosSuite, iosFileName } from "./emit_ios.ts";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const conformanceRoot = path.resolve(scriptDir, "..", "..");
const repoRoot = path.resolve(conformanceRoot, "..");
const specsDir = path.join(conformanceRoot, "src", "conformance_tests");

const iosGeneratedDir = path.join(repoRoot, "ios", "shhhhhh", "shhhhhhUITests", "Generated");
const androidGeneratedDir = path.join(
  repoRoot,
  "android",
  "app",
  "src",
  "androidTest",
  "java",
  "prefix924",
  "shhhhhh",
  "conformance",
  "generated",
);

const iosAppSourceDir = path.join(repoRoot, "ios", "shhhhhh", "shhhhhh");
const androidAppSourceDir = path.join(repoRoot, "android", "app", "src", "main", "java");

function collectUsedElementIds(steps: IrStep[], out: Set<ElementId>): void {
  for (const step of steps) {
    switch (step.op) {
      case "expectElementVisible":
      case "expectElementNotVisible":
      case "expectElementEnabled":
      case "expectElementDisabled":
      case "expectElementTextContains":
        out.add(step.id);
        break;
      case "platformOnly":
        collectUsedElementIds(step.steps, out);
        break;
      case "launchApp":
      case "expectTextVisible":
      case "expectTextNotVisible":
        break;
    }
  }
}

function readAllSourceFiles(dir: string, extension: string): string {
  let combined = "";
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      combined += readAllSourceFiles(fullPath, extension);
    } else if (entry.isFile() && entry.name.endsWith(extension)) {
      combined += "\n" + fs.readFileSync(fullPath, "utf8");
    }
  }
  return combined;
}

function verifyElementIdsExist(usedIds: Set<ElementId>): void {
  const iosSource = readAllSourceFiles(iosAppSourceDir, ".swift");
  const androidSource = readAllSourceFiles(androidAppSourceDir, ".kt");

  const missingIos: string[] = [];
  const missingAndroid: string[] = [];

  for (const id of [...usedIds].sort()) {
    if (!iosSource.includes(`"${id}"`)) {
      missingIos.push(id);
    }
    if (!androidSource.includes(`"${id}"`)) {
      missingAndroid.push(id);
    }
  }

  if (missingIos.length > 0 || missingAndroid.length > 0) {
    const details: string[] = [];
    if (missingIos.length > 0) {
      details.push(`Missing in iOS app sources: ${missingIos.join(", ")}`);
    }
    if (missingAndroid.length > 0) {
      details.push(`Missing in Android app sources: ${missingAndroid.join(", ")}`);
    }
    throw new Error(`Element ID registry verification failed:\n${details.join("\n")}`);
  }
}

function cleanDirectory(dir: string, extension: string): void {
  fs.mkdirSync(dir, { recursive: true });
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith(extension)) {
      fs.unlinkSync(path.join(dir, entry.name));
    }
  }
}

async function main(): Promise<void> {
  if (!fs.existsSync(specsDir)) {
    throw new Error(`Conformance specs directory not found: ${specsDir}`);
  }

  const specFiles = fs
    .readdirSync(specsDir)
    .filter((name) => name.endsWith(".ts"))
    .sort();

  if (specFiles.length === 0) {
    throw new Error(`No conformance test .ts files found in ${specsDir}`);
  }

  const suites: IrSuite[] = [];
  const usedElementIds = new Set<ElementId>();

  for (const fileName of specFiles) {
    const suiteName = path.basename(fileName, ".ts");
    const fullPath = path.join(specsDir, fileName);
    beginSuite(fileName, suiteName);
    await import(pathToFileURL(fullPath).href);
    const suite = endSuite();
    if (suite.tests.length === 0) {
      throw new Error(`Conformance spec "${fileName}" registered zero tests`);
    }
    for (const testCase of suite.tests) {
      collectUsedElementIds(testCase.steps, usedElementIds);
    }
    suites.push(suite);
  }

  verifyElementIdsExist(usedElementIds);

  cleanDirectory(iosGeneratedDir, ".swift");
  cleanDirectory(androidGeneratedDir, ".kt");

  for (const suite of suites) {
    const iosPath = path.join(iosGeneratedDir, iosFileName(suite.suiteName));
    fs.writeFileSync(iosPath, emitIosSuite(suite), "utf8");
    console.log(`Generated ${path.relative(repoRoot, iosPath)}`);

    const androidPath = path.join(androidGeneratedDir, androidFileName(suite.suiteName));
    fs.writeFileSync(androidPath, emitAndroidSuite(suite), "utf8");
    console.log(`Generated ${path.relative(repoRoot, androidPath)}`);
  }
}

await main();
