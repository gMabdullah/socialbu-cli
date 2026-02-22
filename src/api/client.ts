import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { getApiKey, getBaseUrl } from '../config';

export function createClient(): AxiosInstance {
  const baseURL = getBaseUrl();
  const apiKey = getApiKey();

  const client = axios.create({
    baseURL,
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
  });

  client.interceptors.response.use(
    (res) => res,
    (err) => {
      const status = err.response?.status;
      const data = err.response?.data;
      const message = data?.message ?? data?.error ?? err.message;
      const msg = typeof message === 'string' ? message : JSON.stringify(message);
      if (status === 401) {
        err.message = `Unauthorized. Check your API key. ${msg}`;
      } else if (status) {
        err.message = `API error (${status}): ${msg}`;
      }
      return Promise.reject(err);
    }
  );

  return client;
}

export type RequestOptions = {
  method: 'get' | 'post' | 'put' | 'patch' | 'delete';
  path: string;
  params?: Record<string, unknown>;
  data?: unknown;
};

export async function request<T = unknown>(options: RequestOptions): Promise<T> {
  const client = createClient();
  const config: AxiosRequestConfig = {
    method: options.method,
    url: options.path,
    params: options.params,
    data: options.data,
  };
  const res = await client.request<T>(config);
  return res.data;
}
