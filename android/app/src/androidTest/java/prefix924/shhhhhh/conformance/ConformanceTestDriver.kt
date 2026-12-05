package prefix924.shhhhhh.conformance

import android.content.ClipboardManager
import android.content.Context
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertTextContains
import androidx.compose.ui.test.junit4.ComposeTestRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.test.core.app.ActivityScenario
import androidx.test.platform.app.InstrumentationRegistry
import prefix924.shhhhhh.MainActivity
import prefix924.shhhhhh.storage.AndroidAppStorage

class ConformanceTestDriver(private val composeTestRule: ComposeTestRule) {
  private var scenario: ActivityScenario<MainActivity>? = null

  fun launchApp(resetStorage: Boolean = true) {
    scenario?.close()
    scenario = null

    val context = InstrumentationRegistry.getInstrumentation().targetContext
    InstrumentationRegistry.getInstrumentation().runOnMainSync {
      val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
      clipboard.clearPrimaryClip()
    }
    if (resetStorage) {
      AndroidAppStorage.create(context).clearAll()
    }

    scenario = ActivityScenario.launch(MainActivity::class.java)
    composeTestRule.waitForIdle()
  }

  fun tearDown() {
    scenario?.close()
    scenario = null
  }

  fun expectTextVisible(text: String) {
    composeTestRule.onNodeWithText(text).assertIsDisplayed()
  }

  fun expectTextNotVisible(text: String) {
    composeTestRule.onNodeWithText(text).assertDoesNotExist()
  }

  fun expectElementVisible(id: String) {
    composeTestRule.onNodeWithTag(id).assertIsDisplayed()
  }

  fun expectElementNotVisible(id: String) {
    composeTestRule.onNodeWithTag(id).assertDoesNotExist()
  }

  fun expectElementEnabled(id: String) {
    composeTestRule.onNodeWithTag(id).assertIsEnabled()
  }

  fun expectElementDisabled(id: String) {
    composeTestRule.onNodeWithTag(id).assertIsNotEnabled()
  }

  fun expectElementTextContains(id: String, text: String) {
    composeTestRule.onNodeWithTag(id).assertTextContains(text, substring = true)
  }
}
