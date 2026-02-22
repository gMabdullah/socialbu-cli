/** Generated from OpenAPI - do not edit manually */
import { request } from '../client';

export async function uploadMediaFile(args: { data?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/upload_media';
  return request({ method: 'post', path, params: (args as any).params, data: (args as any).data });
}

export async function checkMediaStatus(args: { params?: Record<string, unknown> } = {} as any): Promise<unknown> {
  const path = '/upload_media/status';
  return request({ method: 'get', path, params: (args as any).params, data: (args as any).data });
}
