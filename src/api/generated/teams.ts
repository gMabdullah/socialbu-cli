/** Generated from OpenAPI - do not edit manually */
import { request } from '../client';

export async function getTeams(args: { params?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/teams';
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}

export async function createTeam(args: { data?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/teams';
  return request({ method: 'post', path, params: (args as any).params, data: (args as any).data });
}

export async function updateTeam(args: { teamId?: string | number; data?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = `/teams/${(args as any).teamId}`;
  return request({ method: 'put', path, params: (args as any).params, data: (args as any).data });
}

export async function deleteTeam(args: { teamId?: string | number } = {} as any): Promise<unknown> {
  const path = `/teams/${(args as any).teamId}`;
  return request({ method: 'delete', path, params: (args as any).params, data: (args as any).data });
}
