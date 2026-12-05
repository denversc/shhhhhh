import {
  expectElementDisabled,
  expectElementEnabled,
  expectElementNotVisible,
  expectElementTextContains,
  expectElementVisible,
  expectTextNotVisible,
  expectTextVisible,
  launchApp,
  test,
} from "../dsl/dsl.ts";

test("first_launch_shows_entropy_screen", () => {
  launchApp({ resetStorage: true });

  expectTextVisible("shhhhhh");
  expectTextVisible("Welcome to shhhhhh");
  expectTextVisible(
    "Private end-to-end encryption for your text messages. To initialize your key, scribble or tap randomly in the box:",
  );
  expectElementVisible("entropy_canvas");
  expectTextVisible("Scribble or tap randomly here");

  expectTextNotVisible("Entropy Collection");
  expectElementNotVisible("entropy_percentage_text");
  expectElementNotVisible("entropy_progress_bar");

  expectElementVisible("keygen_action_button");
  expectElementDisabled("keygen_action_button");
  expectElementTextContains("keygen_action_button", "Scribble or Tap to Collect Entropy");

  expectElementVisible("restore_backup_button");
  expectElementEnabled("restore_backup_button");
});
