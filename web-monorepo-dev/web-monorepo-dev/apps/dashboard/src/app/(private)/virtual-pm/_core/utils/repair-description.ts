// Matches the "-----" marker that starts each appended task block.
const TASK_BLOCK_SEPARATOR = /(^|\n)-----\n/;

// Strips appended task blocks so only the user's own text gets saved.
export function extractRepairDescriptionBase(description: string): string {
  const match = TASK_BLOCK_SEPARATOR.exec(description);

  if (!match) return description.trim();

  return description.slice(0, match.index).trim();
}
