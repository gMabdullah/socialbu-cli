/**
 * CLI context (root program, output format) so commands can read global options.
 */
import type { Command } from 'commander';

let rootProgram: Command | null = null;

export function setRootProgram(program: Command): void {
  rootProgram = program;
}

export function getOutputFormat(): 'json' | 'table' {
  const format = rootProgram?.opts()?.output ?? process.env.SOCIALBU_OUTPUT ?? 'table';
  return format === 'json' ? 'json' : 'table';
}
