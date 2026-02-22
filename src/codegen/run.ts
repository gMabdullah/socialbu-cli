/**
 * Codegen entry: parse OpenAPI spec and emit API + command modules.
 */

import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'yaml';
import { parseOperations } from './parse';
import { emitApiModules } from './emit-api';
import { emitCommandModules } from './emit-commands';

export function runCodegen(openApiPath: string, srcDir: string): void {
  const raw = fs.readFileSync(openApiPath, 'utf-8');
  const spec = parse(raw);
  const operations = parseOperations(spec);

  const byTag = new Map<string, typeof operations>();
  for (const op of operations) {
    const list = byTag.get(op.tag) ?? [];
    list.push(op);
    byTag.set(op.tag, list);
  }

  const apiOutDir = path.join(srcDir, 'api', 'generated');
  const commandsOutDir = path.join(srcDir, 'commands', 'generated');
  emitApiModules(byTag, apiOutDir);
  emitCommandModules(byTag, commandsOutDir);
}
