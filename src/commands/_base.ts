/**
 * Shared helpers for commands (output formatting, errors, resolveInput in step 2).
 */

export function formatJson(obj: unknown): string {
  return JSON.stringify(obj, null, 2);
}

export function printJson(obj: unknown): void {
  console.log(formatJson(obj));
}
