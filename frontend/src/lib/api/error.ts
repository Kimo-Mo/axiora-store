import axios from 'axios';

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error?.message ?? error.message ?? fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}

export function getApiErrorCode(error: unknown): string | undefined {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error?.code;
  }
  return undefined;
}

/** Structured `error.details` payload, when the server supplied one. */
export function getApiErrorDetails(error: unknown): Record<string, unknown> | undefined {
  if (!axios.isAxiosError(error)) return undefined;
  const details = error.response?.data?.error?.details;
  return details && typeof details === 'object'
    ? (details as Record<string, unknown>)
    : undefined;
}

/** One string field from `error.details`, for precise validation feedback. */
export function getApiErrorDetail(error: unknown, key: string): string | undefined {
  const details = getApiErrorDetails(error);
  const value = details?.[key];
  return typeof value === 'string' ? value : undefined;
}
