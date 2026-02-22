/**
 * Emit API client module per tag (src/api/generated/<tag>.ts).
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

function emitApiFile(tag: string, operations: Operation[], outDir: string): void {
  const name = tagToFileName(tag);
  const lines: string[] = [
    `/** Generated from OpenAPI - do not edit manually */`,
    `import { request } from '../client';`,
    ``,
  ];

  for (const op of operations) {
    const pathParamNames = pathToParamNames(op.path);
    const queryParams = op.parameters?.filter((p) => p.in === 'query') ?? [];

    const pathParamsType =
      pathParamNames.length > 0
        ? pathParamNames.map((p) => `${p}: string | number`).join('; ')
        : '';
    const hasPath = pathParamNames.length > 0;
    const pathBuild =
      hasPath
        ? '`' +
          op.path.replace(/\{(\w+)\}/g, (_, id) => '${' + id + '}') +
          '`.replace(/\\{/g, \'{\').replace(/\\}/g, \'}\')'
        : `'${op.path}'`;
    // Simpler: build path string with template
    const pathTemplate = op.path.replace(/\{(\w+)\}/g, (_, id) => '${(args as any).' + id + '}');
    const pathExpr = hasPath ? '`' + pathTemplate + '`' : `'${op.path}'`;

    const argsEntries: string[] = [];
    if (hasPath) {
      for (const p of pathParamNames) argsEntries.push(`${p}?: string | number`);
    }
    if (queryParams.length) argsEntries.push('params?: Record<string, unknown>');
    if (op.hasRequestBody && op.method !== 'get') argsEntries.push('data?: Record<string, unknown>');
    const argsType = argsEntries.length ? `{ ${argsEntries.join('; ')} }` : 'Record<string, never>';

    lines.push(`export async function ${op.operationId}(args: ${argsType} = {} as any): Promise<unknown> {`);
    lines.push(`  const path = ${pathExpr};`);
    lines.push(`  return request({ method: '${op.method}', path, params: (args as any).params, data: (args as any).data });`);
    lines.push(`}`);
    lines.push(``);
  }

  const filePath = path.join(outDir, `${name}.ts`);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(filePath, lines.join('\n'), 'utf-8');
}

export function emitApiModules(
  operationsByTag: Map<string, Operation[]>,
  outDir: string
): void {
  for (const [tag, ops] of operationsByTag) {
    emitApiFile(tag, ops, outDir);
  }
}
