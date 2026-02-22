/** Generated from OpenAPI - do not edit manually */
import { request } from '../client';

export async function getPostsCounts(args: { params?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/insights/posts/counts';
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}

export async function getPostsMetrics(args: { params?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/insights/posts/metrics';
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}

export async function getTopPosts(args: { params?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/insights/posts/top_posts';
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}

export async function getAccountsMetrics(args: { params?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/insights/accounts/metrics';
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}

export async function getUserStats(args: Record<string, never> = {} as any): Promise<unknown> {
  const path = '/insights/stats';
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}

export async function getTeamsMetrics(args: { params?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/insights/teams/metrics';
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}
