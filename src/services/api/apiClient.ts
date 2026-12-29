
import { API_BASE_URL } from './config';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH';
  body?: unknown;
};

type ApiErrorResponse = {
  success?: boolean;
  message?: string;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  let response: Response;
  // A sleeping free-tier server can take about a minute to wake up.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60_000);

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      signal: controller.signal,
      method: options.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body:
        options.body !== undefined
          ? JSON.stringify(options.body)
          : undefined,
    });
  } catch {
    throw new Error(
      'Cannot connect to the PROXI-RIDE server. Check that the backend is running and the API address is correct.',
    );
  } finally {
    clearTimeout(timeout);
  }

  let data: ApiErrorResponse;

  try {
    data = (await response.json()) as ApiErrorResponse;
  } catch {
    throw new Error('The server returned an invalid response.');
  }

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || 'The request could not be completed.',
    );
  }

  return data as T;
}
