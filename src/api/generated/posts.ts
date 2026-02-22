/** Generated from OpenAPI - do not edit manually */
import { request } from '../client';

export async function getPosts(args: { params?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/posts';
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}

export async function createPost(args: { data?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/posts';
  return request({ method: 'post', path, params: (args as any).params, data: (args as any).data });
}

export async function getPost(args: { postId?: string | number } = {} as any): Promise<unknown> {
  const path = `/posts/${(args as any).postId}`;
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}

export async function updatePost(args: { postId?: string | number; data?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = `/posts/${(args as any).postId}`;
  return request({ method: 'patch', path, params: (args as any).params, data: (args as any).data });
}

export async function deletePost(args: { postId?: string | number } = {} as any): Promise<unknown> {
  const path = `/posts/${(args as any).postId}`;
  return request({ method: 'delete', path, params: (args as any).params, data: (args as any).data });
}
