/**
 * Types used by codegen when walking the OpenAPI spec.
 */

export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

export interface OperationParam {
  name: string;
  in: 'query' | 'path' | 'header';
  required?: boolean;
  schema?: { type?: string; default?: unknown; enum?: unknown[] };
}

export interface Operation {
  tag: string;
  method: HttpMethod;
  path: string;
  operationId: string;
  summary?: string;
  parameters?: OperationParam[];
  hasRequestBody?: boolean;
}

export function tagToCommandName(tag: string): string {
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

export function pathToParamNames(path: string): string[] {
  const matches = path.match(/\{(\w+)\}/g);
  return matches ? matches.map((m) => m.slice(1, -1)) : [];
}
