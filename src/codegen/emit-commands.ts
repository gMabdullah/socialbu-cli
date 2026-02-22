/**
 * Emit command module per tag (src/commands/generated/<tag>.ts).
 */

import * as fs from 'fs';
import * as path from 'path';
import type { Operation } from './types';
import { pathToParamNames } from './types';

function tagToFileName(tag: string): string {
  const map: Record<string, string> = {
    'Authentication': 'auth',
    'Posts': 'posts',
    'Media Upload': 'media',
    'Accounts': 'accounts',
    'Team': 'teams',
    'Content Generation': 'content',
    'Curation': 'curation',
    'Insights': 'insights',
    'Notifications': 'notifications',
  };
  return map[tag] ?? tag.toLowerCase().replace(/\s+/g, '_');
}

function baseSubcommandName(op: Operation): string {
  const overrides: Record<string, string> = {
    getToken: 'login',
    logout: 'logout',
    getPosts: 'list',
    createPost: 'create',
    getPost: 'get',
    updatePost: 'update',
    deletePost: 'delete',
    getAccounts: 'list',
    getAccount: 'get',
    connectAccount: 'connect',
    updateAccount: 'update',
    deleteAccount: 'delete',
  };
  if (overrides[op.operationId]) return overrides[op.operationId];
  const pathParams = pathToParamNames(op.path);
  if (op.method === 'get' && pathParams.length > 0) return 'get';
  if (op.method === 'get') return 'list';
  if (op.method === 'post') return 'create';
  if (op.method === 'patch' || op.method === 'put') return 'update';
  if (op.method === 'delete') return 'delete';
  return op.operationId.replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/, '');
}

function operationIdToSubcommand(op: Operation, allInTag: Operation[]): string {
  const base = baseSubcommandName(op);
  const count = allInTag.filter((o) => baseSubcommandName(o) === base).length;
  if (count <= 1) return base;
  return op.operationId.replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/, '');
}

function emitCommandsFile(tag: string, operations: Operation[], outDir: string): void {
  const name = tagToFileName(tag);
  const cmdName = tagToCommandName(tag);
  const lines: string[] = [
    `/** Generated from OpenAPI - do not edit manually */`,
    `import { Command } from 'commander';`,
    `import { printJson } from '../_base';`,
    `import * as api from '../../api/generated/${name}';`,
    ``,
    `export function register${capitalize(cmdName)}Subcommands(cmd: Command): void {`,
    ``,
  ];

  for (const op of operations) {
    const sub = operationIdToSubcommand(op, operations);
    const pathParamNames = pathToParamNames(op.path);
    const queryParams = op.parameters?.filter((p) => p.in === 'query') ?? [];

    lines.push(`  cmd.command('${sub}')`);
    lines.push(`    .description('${op.summary ?? op.operationId}')`);

    for (const p of pathParamNames) {
      lines.push(`    .argument('<${p}>', '${p}')`);
    }
    for (const q of queryParams) {
      const optName = q.name.replace(/([A-Z])/g, '-$1').toLowerCase();
      const flag = optName.length === 1 ? `-${optName}` : `--${optName}`;
      lines.push(`    .option('${flag} <value>', '${q.name}')`);
    }
    if (op.hasRequestBody && op.method !== 'get') {
      lines.push(`    .option('--data <json>', 'Request body (JSON)')`);
    }
    lines.push(`    .option('--no-interactive', 'No prompts')`);

    const actionArgs = pathParamNames.map((p) => p).join(', ');
    const actionParams = pathParamNames.length ? `${actionArgs}, opts` : `opts`;
    lines.push(`    .action(async (${actionParams}) => {`);

    lines.push(`      const args: any = {};`);
    for (const p of pathParamNames) {
      lines.push(`      args.${p} = ${p};`);
    }
    if (queryParams.length) {
      const qEntries = queryParams.map((q) => `${q.name}: (opts as any).${q.name}`).join(', ');
      lines.push(`      args.params = { ${qEntries} };`);
    }
    if (op.hasRequestBody && op.method !== 'get') {
      lines.push(`      if ((opts as any).data) try { args.data = JSON.parse((opts as any).data); } catch (_) {}`);
    }
    lines.push(`      const result = await api.${op.operationId}(args);`);
    lines.push(`      printJson(result);`);
    lines.push(`    });`);
    lines.push(``);
  }

  lines.push(`}`);
  lines.push(``);
  lines.push(`export function register${capitalize(cmdName)}Commands(program: Command): void {`);
  lines.push(`  const cmd = program.command('${cmdName}').description('${tag}');`);
  lines.push(`  register${capitalize(cmdName)}Subcommands(cmd);`);
  lines.push(`}`);

  const filePath = path.join(outDir, `${name}.ts`);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(filePath, lines.join('\n'), 'utf-8');
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function tagToCommandName(tag: string): string {
  const map: Record<string, string> = {
    'Authentication': 'auth',
    'Posts': 'post',
    'Media Upload': 'media',
    'Accounts': 'accounts',
    'Team': 'teams',
    'Content Generation': 'content',
    'Curation': 'curation',
    'Insights': 'insights',
    'Notifications': 'notifications',
  };
  return map[tag] ?? tagToFileName(tag);
}

export function emitCommandModules(
  operationsByTag: Map<string, Operation[]>,
  outDir: string
): void {
  for (const [tag, ops] of operationsByTag) {
    // Skip Authentication; login/logout are hand-written (config API key)
    if (tag === 'Authentication') continue;
    emitCommandsFile(tag, ops, outDir);
  }
}
