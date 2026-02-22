/** Generated from OpenAPI - do not edit manually */
import { request } from '../client';

export async function getNotifications(args: Record<string, never> = {} as any): Promise<unknown> {
  const path = '/notifications';
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}

export async function getUnreadNotifications(args: Record<string, never> = {} as any): Promise<unknown> {
  const path = '/notifications/unread';
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}

export async function getNotification(args: { id?: string | number } = {} as any): Promise<unknown> {
  const path = `/notifications/${(args as any).id}`;
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}

export async function markAsRead(args: { id?: string | number } = {} as any): Promise<unknown> {
  const path = `/notifications/${(args as any).id}/mark_read`;
  return request({ method: 'post', path, params: (args as any).params, data: (args as any).data });
}

export async function markAsUnread(args: { id?: string | number } = {} as any): Promise<unknown> {
  const path = `/notifications/${(args as any).id}/mark_unread`;
  return request({ method: 'post', path, params: (args as any).params, data: (args as any).data });
}

export async function markAllAsRead(args: Record<string, never> = {} as any): Promise<unknown> {
  const path = '/notifications/mark_all_read';
  return request({ method: 'post', path, params: (args as any).params, data: (args as any).data });
}
