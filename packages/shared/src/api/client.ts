/**
 * One typed API client for all three apps.
 * Handles: success, network error, non-2xx responses, abort-on-unmount,
 * and an idempotency key on writes (wired now so the pattern exists,
 * even though this task is read-only).
 */

export const API_BASE_URL = 'http://localhost:4000';

/** A single, typed error shape every screen can branch on. */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly kind: 'network' | 'http' | 'aborted' | 'parse',
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  /** Pass a signal from the caller so the request aborts on unmount. */
  signal?: AbortSignal;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** Hardcoded user id -> sent as a header (auth is out of scope). */
  userId?: string;
}

function isWrite(method: string): boolean {
  return method !== 'GET' && method !== 'DELETE';
}

/** Simple unique key for idempotent writes. */
function idempotencyKey(): string {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { signal, method = 'GET', body, userId = 'demo-user' } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-User-Id': userId,
  };

  // Idempotency key on writes so retries don't double-apply.
  if (isWrite(method)) {
    headers['Idempotency-Key'] = idempotencyKey();
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    // fetch only throws on network failure or abort.
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('Request was cancelled', 'aborted');
    }
    throw new ApiError('Network request failed', 'network');
  }

  if (!res.ok) {
    throw new ApiError(`Request failed (${res.status})`, 'http', res.status);
  }

  try {
    return (await res.json()) as T;
  } catch {
    throw new ApiError('Could not parse server response', 'parse');
  }
}