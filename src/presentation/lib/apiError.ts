import { isAxiosError } from 'axios';

/** Message sent by the API (`{ message }`), falling back to a friendly default. */
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (isAxiosError<{ message?: unknown }>(error)) {
    const message = error.response?.data?.message;
    if (typeof message === 'string' && message.trim()) return message;
  }
  return fallback;
};
