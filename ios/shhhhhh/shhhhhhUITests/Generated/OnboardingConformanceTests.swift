// GENERATED FILE — DO NOT EDIT.
// Source: conformance-tests/src/conformance_tests/onboarding.ts
// Regenerate with: ./scripts/generate_conformance_tests.zsh

import XCTest

final class OnboardingConformanceTests: XCTestCase {
  private var driver: ConformanceTestDriver!

  override func setUpWithError() throws {
    continueAfterFailure = false
    driver = ConformanceTestDriver()
  }

  @MainActor
  func testFirstLaunchShowsEntropyScreen() throws {
    driver.launchApp(resetStorage: true)
    driver.expectTextVisible("shhhhhh")
    driver.expectTextVisible("Welcome to shhhhhh")
    driver.expectTextVisible("Private end-to-end encryption for your text messages. To initialize your key, scribble or tap randomly in the box:")
    driver.expectElementVisible("entropy_canvas")
    driver.expectTextVisible("Scribble or tap randomly here")
    driver.expectTextNotVisible("Entropy Collection")
    driver.expectElementNotVisible("entropy_percentage_text")
    driver.expectElementNotVisible("entropy_progress_bar")
    driver.expectElementVisible("keygen_action_button")
    driver.expectElementDisabled("keygen_action_button")
    driver.expectElementTextContains("keygen_action_button", "Scribble or Tap to Collect Entropy")
    driver.expectElementVisible("restore_backup_button")
    driver.expectElementEnabled("restore_backup_button")
  }
}
