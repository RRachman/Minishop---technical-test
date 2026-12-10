import type { ValidationErrors } from '../types/api';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;
  errors?: ValidationErrors;

  constructor(message: string, status: number, errors?: ValidationErrors) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const errors =
      payload?.errors && typeof payload.errors === 'object'
        ? (payload.errors as ValidationErrors)
        : undefined;

    const firstFieldError = errors
      ? Object.values(errors).flat()[0]
      : undefined;

    const message =
      firstFieldError ||
      payload?.message ||
      `Permintaan gagal dengan status ${response.status}.`;

    throw new ApiError(message, response.status, errors);
  }

  return payload as T;
}
