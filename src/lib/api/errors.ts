export class ApiError extends Error {
  readonly status: number;
  readonly code: number;
  readonly details?: unknown;
  readonly isNetworkError: boolean;
  readonly isTimeout: boolean;

  constructor(options: {
    message: string;
    status?: number;
    code?: number;
    details?: unknown;
    isNetworkError?: boolean;
    isTimeout?: boolean;
  }) {
    super(options.message);
    this.name = "ApiError";
    this.status = options.status ?? 500;
    this.code = options.code ?? this.status;
    this.details = options.details;
    this.isNetworkError = options.isNetworkError ?? false;
    this.isTimeout = options.isTimeout ?? false;
  }
}

export function isRetriableError(error: unknown) {
  if (!(error instanceof ApiError)) {
    return false;
  }

  return (
    error.isNetworkError ||
    error.isTimeout ||
    [408, 425, 429, 500, 502, 503, 504].includes(error.status)
  );
}
