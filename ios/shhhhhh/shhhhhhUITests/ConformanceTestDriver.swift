import UIKit
import XCTest

@MainActor
final class ConformanceTestDriver {
  private static let defaultTimeout: TimeInterval = 5.0
  private var app: XCUIApplication?

  private func requireApp(file: StaticString = #filePath, line: UInt = #line) -> XCUIApplication {
    guard let app else {
      XCTFail("launchApp() must be called before interacting with the UI", file: file, line: line)
      fatalError("launchApp() not called")
    }
    return app
  }

  private func element(_ id: String, file: StaticString = #filePath, line: UInt = #line)
    -> XCUIElement
  {
    requireApp(file: file, line: line).descendants(matching: .any)[id].firstMatch
  }

  func launchApp(resetStorage: Bool = true) {
    UIPasteboard.general.items = []
    let newApp = XCUIApplication()
    if resetStorage {
      newApp.launchArguments = ["-reset-storage"]
    }
    newApp.launch()
    self.app = newApp
  }

  func expectTextVisible(_ text: String, file: StaticString = #filePath, line: UInt = #line) {
    let target = requireApp(file: file, line: line).staticTexts[text].firstMatch
    XCTAssertTrue(
      target.waitForExistence(timeout: Self.defaultTimeout),
      "Expected text '\(text)' to be visible",
      file: file,
      line: line,
    )
  }

  func expectTextNotVisible(_ text: String, file: StaticString = #filePath, line: UInt = #line) {
    let target = requireApp(file: file, line: line).staticTexts[text].firstMatch
    XCTAssertFalse(
      target.exists,
      "Expected text '\(text)' not to be visible",
      file: file,
      line: line,
    )
  }

  func expectElementVisible(_ id: String, file: StaticString = #filePath, line: UInt = #line) {
    let target = element(id, file: file, line: line)
    XCTAssertTrue(
      target.waitForExistence(timeout: Self.defaultTimeout),
      "Expected element '\(id)' to be visible",
      file: file,
      line: line,
    )
  }

  func expectElementNotVisible(_ id: String, file: StaticString = #filePath, line: UInt = #line) {
    let target = element(id, file: file, line: line)
    XCTAssertFalse(
      target.exists,
      "Expected element '\(id)' not to be visible",
      file: file,
      line: line,
    )
  }

  func expectElementEnabled(_ id: String, file: StaticString = #filePath, line: UInt = #line) {
    let target = element(id, file: file, line: line)
    XCTAssertTrue(
      target.waitForExistence(timeout: Self.defaultTimeout),
      "Expected element '\(id)' to exist",
      file: file,
      line: line,
    )
    XCTAssertTrue(
      target.isEnabled,
      "Expected element '\(id)' to be enabled",
      file: file,
      line: line,
    )
  }

  func expectElementDisabled(_ id: String, file: StaticString = #filePath, line: UInt = #line) {
    let target = element(id, file: file, line: line)
    XCTAssertTrue(
      target.waitForExistence(timeout: Self.defaultTimeout),
      "Expected element '\(id)' to exist",
      file: file,
      line: line,
    )
    XCTAssertFalse(
      target.isEnabled,
      "Expected element '\(id)' to be disabled",
      file: file,
      line: line,
    )
  }

  func expectElementTextContains(
    _ id: String,
    _ text: String,
    file: StaticString = #filePath,
    line: UInt = #line,
  ) {
    let target = element(id, file: file, line: line)
    XCTAssertTrue(
      target.waitForExistence(timeout: Self.defaultTimeout),
      "Expected element '\(id)' to exist",
      file: file,
      line: line,
    )
    XCTAssertTrue(
      target.label.contains(text),
      "Expected element '\(id)' label '\(target.label)' to contain '\(text)'",
      file: file,
      line: line,
    )
  }
}
