/** Generated from OpenAPI - do not edit manually */
import { request } from '../client';

export async function getToken(args: { data?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/auth/get_token';
  return request({ method: 'post', path, params: (args as any).params, data: (args as any).data });
}

export async function logout(args: Record<string, never> = {} as any): Promise<unknown> {
  const path = '/auth/logout';
  return request({ method: 'post', path, params: (args as any).params, data: (args as any).data });
}
