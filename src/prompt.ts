/**
 * Input resolution: flags first, then prompt for missing (required or optional).
 * When --no-interactive or CI=1, skip prompts and fail with missing required fields.
 */

import prompts from 'prompts';

export type FieldSpec = {
  key: string;
  label: string;
  required?: boolean;
  type?: 'string' | 'number' | 'number[]' | 'boolean';
  choices?: { title: string; value: string | number | boolean }[];
  default?: string | number | boolean | number[];
};

export type ResolveInputSpec = FieldSpec[];

export function isInteractive(): boolean {
  if (process.env.CI === '1' || process.env.CI === 'true') return false;
  const argv = process.argv;
  if (argv.includes('--no-interactive')) return false;
  return true;
}

export async function resolveInput<T extends Record<string, unknown>>(
  spec: ResolveInputSpec,
  flags: Partial<T>
): Promise<T> {
  const result = { ...flags } as T;
  const interactive = isInteractive();

  for (const field of spec) {
    const key = field.key as keyof T;
    const existing = result[key];
    const hasValue = existing !== undefined && existing !== null && existing !== '';

    if (hasValue) continue;

    if (field.required && !interactive) {
      const missing = spec.filter((f) => f.required && (result[f.key as keyof T] === undefined || result[f.key as keyof T] === null || result[f.key as keyof T] === ''));
      const keys = missing.map((f) => f.key).join(', ');
      throw new Error(`Missing required options: ${keys}. Run with --help or provide values interactively.`);
    }

    if (!interactive) {
      if (field.default !== undefined) (result as Record<string, unknown>)[field.key] = field.default;
      continue;
    }

    if (field.choices) {
      const res = await prompts({
        type: 'select',
        name: 'value',
        message: field.label,
        choices: field.choices,
        initial: field.default !== undefined ? field.choices.findIndex((c) => c.value === field.default) : 0,
      });
      if (res.value !== undefined) (result as Record<string, unknown>)[field.key] = res.value;
      continue;
    }

    const promptType = field.type === 'boolean' ? 'confirm' : field.type === 'number' ? 'number' : 'text';
    const res = await prompts({
      type: promptType,
      name: 'value',
      message: field.label + (field.required ? '' : ' (optional)'),
      initial: field.default as string | number | boolean | undefined,
    });
    if (res.value !== undefined && res.value !== '') (result as Record<string, unknown>)[field.key] = res.value;
  }

  return result;
}
