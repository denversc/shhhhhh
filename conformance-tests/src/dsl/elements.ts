export const ELEMENT_IDS = [
  "entropy_canvas",
  "entropy_percentage_text",
  "entropy_progress_bar",
  "entropy_swipe_hint",
  "keygen_action_button",
  "restore_backup_button",
] as const;

export type ElementId = (typeof ELEMENT_IDS)[number];
