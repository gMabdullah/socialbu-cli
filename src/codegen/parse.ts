/**
 * Parse OpenAPI spec and return a flat list of operations (one per path + method).
 */

import type { Operation, OperationParam } from './types';

interface OpenAPIPathItem {
  get?: Record<string, unknown>;
  post?: Record<string, unknown>;
  put?: Record<string, unknown>;
  patch?: Record<string, unknown>;
  delete?: Record<string, unknown>;
}

interface OpenAPISpec {
  paths?: Record<string, OpenAPIPathItem>;
}

function getParams(op: Record<string, unknown>): OperationParam[] {
  const params = op.parameters as Array<Record<string, unknown>> | undefined;
  if (!Array.isArray(params)) return [];
  return params.map((p) => ({
    name: String(p.name ?? ''),
    in: (p.in as 'query' | 'path' | 'header') ?? 'query',
    required: Boolean(p.required),
    schema: p.schema as OperationParam['schema'],
  }));
}

export function parseOperations(spec: OpenAPISpec | unknown): Operation[] {
  const s = spec as OpenAPISpec;
  const paths = s.paths ?? {};
  const operations: Operation[] = [];

  for (const [path, pathItem] of Object.entries(paths)) {
    const item = pathItem as Record<string, Record<string, unknown>>;
    const methods = ['get', 'post', 'put', 'patch', 'delete'] as const;
    for (const method of methods) {
      const op = item[method];
      if (!op || typeof op !== 'object') continue;
      const tags = op.tags as string[] | undefined;
      const tag = Array.isArray(tags) && tags[0] ? tags[0] : 'Default';
      const operationId = op.operationId as string | undefined;
      if (!operationId) continue;
      operations.push({
        tag,
        method,
        path,
        operationId,
        summary: op.summary as string | undefined,
        parameters: getParams(op),
        hasRequestBody: 'requestBody' in op && op.requestBody != null,
      });
    }
  }

  return operations;
}
