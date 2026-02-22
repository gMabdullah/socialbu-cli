/** Generated from OpenAPI - do not edit manually */
import { request } from '../client';

export async function getAccounts(args: { params?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/accounts';
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}

export async function connectAccount(args: { data?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/accounts';
  return request({ method: 'post', path, params: (args as any).params, data: (args as any).data });
}

export async function getAccount(args: { accountId?: string | number } = {} as any): Promise<unknown> {
  const path = `/accounts/${(args as any).accountId}`;
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}

export async function updateAccount(args: { accountId?: string | number; data?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = `/accounts/${(args as any).accountId}`;
  return request({ method: 'patch', path, params: (args as any).params, data: (args as any).data });
}

export async function deleteAccount(args: { accountId?: string | number } = {} as any): Promise<unknown> {
  const path = `/accounts/${(args as any).accountId}`;
  return request({ method: 'delete', path, params: (args as any).params, data: (args as any).data });
}
