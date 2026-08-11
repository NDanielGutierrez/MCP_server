import { GitHubAPIError, NetworkError } from "../errors/index.js";

type RetryOptions = {
  maxAttempts?: number;
  baseDelayMs?: number;
  wait?: (milliseconds: number) => Promise<void>;
};

const defaultWait = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

export function isRetryable(error: unknown): boolean {
  if (error instanceof NetworkError) {
    return true;
  }

  if (error instanceof GitHubAPIError) {
    return error.status === 429 || error.status >= 500;
  }

  return false;
}

export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const {
    maxAttempts = 3,
    baseDelayMs = 1000,
    wait = defaultWait,
  } = options;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      const isLastAttempt = attempt === maxAttempts;

      if (!isRetryable(error) || isLastAttempt) {
        throw error;
      }

      const delay = baseDelayMs * 2 ** (attempt - 1);
      await wait(delay);
    }
  }

  throw new Error("No se pudo completar la operación.");
}