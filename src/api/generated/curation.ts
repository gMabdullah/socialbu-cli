/** Generated from OpenAPI - do not edit manually */
import { request } from '../client';

export async function getTopics(args: { params?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/curation/topics';
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}

export async function getItems(args: { params?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/curation/items';
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}

export async function getItem(args: { id?: string | number } = {} as any): Promise<unknown> {
  const path = `/curation/items/${(args as any).id}`;
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}
