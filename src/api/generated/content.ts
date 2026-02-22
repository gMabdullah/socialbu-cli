/** Generated from OpenAPI - do not edit manually */
import { request } from '../client';

export async function generateContent(args: { data?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/generated_content';
  return request({ method: 'post', path, params: (args as any).params, data: (args as any).data });
}

export async function generateContentByPost(args: { data?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/generated_content/generate_by_post';
  return request({ method: 'post', path, params: (args as any).params, data: (args as any).data });
}

export async function autocompletePost(args: { data?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/generated_content/autocomplete_post';
  return request({ method: 'post', path, params: (args as any).params, data: (args as any).data });
}
