// GENERATED FILE — DO NOT EDIT.
// Source: conformance-tests/src/conformance_tests/onboarding.ts
// Regenerate with: ./scripts/generate_conformance_tests.zsh

package prefix924.shhhhhh.conformance.generated

import androidx.compose.ui.test.junit4.createEmptyComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.After
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import prefix924.shhhhhh.conformance.ConformanceTestDriver

@RunWith(AndroidJUnit4::class)
class OnboardingConformanceTest {
  @get:Rule val composeTestRule = createEmptyComposeRule()

  private lateinit var driver: ConformanceTestDriver

  @Before
  fun setUp() {
    driver = ConformanceTestDriver(composeTestRule)
  }

  @After
  fun tearDown() {
    driver.tearDown()
  }

  @Test
  fun firstLaunchShowsEntropyScreen() {
    driver.launchApp(resetStorage = true)
    driver.expectTextVisible("shhhhhh")
    driver.expectTextVisible("Welcome to shhhhhh")
    driver.expectTextVisible(
      "Private end-to-end encryption for your text messages. To initialize your key, scribble or tap randomly in the box:"
    )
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
