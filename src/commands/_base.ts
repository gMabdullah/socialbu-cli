/**
 * Shared helpers: output formatting (table vs JSON), success/error messages, API error handling.
 */

import { getOutputFormat } from '../context';

export function formatJson(obj: unknown): string {
  return JSON.stringify(obj, null, 2);
}

/** In table mode: if obj has items[], print as table (vital columns); else JSON */
export function printJson(obj: unknown): void {
  if (getOutputFormat() === 'json') {
    console.log(formatJson(obj));
    return;
  }
  const o = obj as { items?: Record<string, unknown>[] };
  if (Array.isArray(o?.items) && o.items.length > 0) {
    const first = o.items[0] as Record<string, unknown>;
    const vital = ['id', 'name', 'title', 'type', 'created_at'].filter((k) => k in first);
    const keys = vital.length ? vital : Object.keys(first).slice(0, 6);
    const columns = keys.map((k) => ({ key: k, label: k }));
    console.log(formatItemsTable(obj, columns, { totalLabel: 'Total' }));
    return;
  }
  if (o && typeof o === 'object' && !Array.isArray(o) && 'success' in o && 'message' in o) {
    console.log((o as { message: string }).message);
    return;
  }
  console.log(formatJson(obj));
}

/** Print output: table by default, or JSON when --output json / SOCIALBU_OUTPUT=json */
export function printOutput(data: unknown, tableFormat?: (data: unknown) => string): void {
  if (getOutputFormat() === 'json') {
    printJson(data);
    return;
  }
  if (tableFormat) {
    console.log(tableFormat(data));
    return;
  }
  printJson(data);
}

/** Simple table from array of objects; columns from first object keys or passed column list */
export function formatTable(
  items: Record<string, unknown>[],
  columns?: { key: string; label: string; width?: number }[]
): string {
  if (items.length === 0) return 'No items.';
  const keys = columns ? columns.map((c) => c.key) : Object.keys(items[0] ?? {});
  const labels = columns ? columns.map((c) => c.label) : keys;
  const width = 18;
  const pad = (s: string, w: number) => (s ?? '').toString().slice(0, w).padEnd(w);
  const header = labels.map((l) => pad(l, width)).join(' ');
  const sep = labels.map(() => '-'.repeat(width)).join(' ');
  const rows = items.map((item) =>
    keys.map((k) => pad(String(item[k] ?? ''), width)).join(' ')
  );
  return [header, sep, ...rows].join('\n');
}

/** Format paginated API response (items + total) as table with optional total line */
export function formatItemsTable(
  data: unknown,
  columns: { key: string; label: string }[],
  options?: { totalLabel?: string }
): string {
  const obj = data as { items?: Record<string, unknown>[]; total?: number };
  const items = obj.items ?? [];
  const total = obj.total ?? items.length;
  const table = formatTable(items as Record<string, unknown>[], columns);
  const totalLabel = options?.totalLabel ?? 'Total';
  return items.length === 0 ? table : `${table}\n\n${totalLabel}: ${total}`;
}

/** Vital-info summary for a single resource (one key per line, truncate long values) */
export function formatSummary(obj: unknown, keys?: string[]): string {
  const r = (obj && typeof obj === 'object' ? obj : {}) as Record<string, unknown>;
  const vital = keys ?? Object.keys(r).filter((k) => !/^_|meta|extra_data$/i.test(k)).slice(0, 12);
  const maxVal = 60;
  const lines = vital.map((k) => {
    const v = r[k];
    const s = typeof v === 'object' ? JSON.stringify(v) : String(v ?? '');
    return `${k}: ${s.length > maxVal ? s.slice(0, maxVal) + '…' : s}`;
  });
  return lines.join('\n');
}

export function printSuccess(message: string): void {
  if (getOutputFormat() === 'json') {
    console.log(JSON.stringify({ success: true, message }));
    return;
  }
  console.log(message);
}

/** Format API error for user; returns message string. */
export function formatApiError(err: unknown): string {
  const ax = err as { response?: { status?: number; data?: unknown }; message?: string };
  const status = ax.response?.status;
  const data = ax.response?.data as Record<string, unknown> | undefined;
  const message = ax.message ?? 'Request failed';

  if (status === 401) {
    return 'Not authorized. Run `socialbu login` or check your API key.';
  }
  if (status === 422 && data?.errors) {
    const errors = data.errors as Record<string, string[]>;
    const parts = Object.entries(errors).map(([field, msgs]) => `${field}: ${(msgs as string[]).join(', ')}`);
    return `Validation failed:\n  ${parts.join('\n  ')}`;
  }
  if (status === 422 && data?.message) {
    return String(data.message);
  }
  if (data?.message) return String(data.message);
  if (typeof data?.error === 'string') return data.error;
  if (status) return `Error (${status}): ${message}`;
  return message;
}

/** Run an async command; on API error, print friendly message and exit(1). */
export async function runWithErrorHandling<T>(
  fn: () => Promise<T>,
  options?: { onSuccess?: (result: T) => void }
): Promise<T | undefined> {
  try {
    const result = await fn();
    if (options?.onSuccess && result !== undefined) options.onSuccess(result);
    return result;
  } catch (err) {
    console.error(formatApiError(err));
    process.exit(1);
  }
}
