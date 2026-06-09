import { env } from "@/config/env";
import type { ApiEnvelope, ApiMeta } from "@/lib/api/contracts";
import { ApiError, isRetriableError } from "@/lib/api/errors";
import {
  requestInterceptors,
  responseInterceptors,
  type ApiRequestContext,
  type ApiResponseContext,
} from "@/lib/api/interceptors";

type Primitive = string | number | boolean;
type QueryValue = Primitive | Primitive[] | null | undefined;

export type RequestOptions = {
  params?: Record<string, QueryValue>;
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal;
  timeoutMs?: number;
  retry?: number;
  cache?: RequestCache;
};

function buildUrl(path: string, params?: Record<string, QueryValue>) {
  const normalizedBase = env.NEXT_PUBLIC_API_BASE_URL.endsWith("/")
    ? env.NEXT_PUBLIC_API_BASE_URL
    : `${env.NEXT_PUBLIC_API_BASE_URL}/`;

  const normalizedPath = path.startsWith("/") ? path.slice(1) : path;

  const url = new URL(normalizedPath, normalizedBase);

  if (!params) {
    return url;
  } 

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => url.searchParams.append(key, String(item)));
      return;
    }

    url.searchParams.set(key, String(value));
  });

  return url;
}


function mergeSignals(
  externalSignal: AbortSignal | undefined,
  timeoutMs: number,
) {
  const timeoutController = new AbortController();
  const timeout = setTimeout(() => {
    timeoutController.abort(
      new DOMException("Request timed out", "TimeoutError"),
    );
  }, timeoutMs);

  if (!externalSignal) {
    return {
      signal: timeoutController.signal,
      cleanup: () => clearTimeout(timeout),
      didTimeout: () => timeoutController.signal.aborted,
    };
  }

  const controller = new AbortController();

  const forwardAbort = () => {
    controller.abort(
      externalSignal.reason ?? new DOMException("Aborted", "AbortError"),
    );
  };

  const forwardTimeout = () => {
    controller.abort(
      timeoutController.signal.reason ??
        new DOMException("Request timed out", "TimeoutError"),
    );
  };

  if (externalSignal.aborted) {
    forwardAbort();
  } else {
    externalSignal.addEventListener("abort", forwardAbort, { once: true });
  }

  timeoutController.signal.addEventListener("abort", forwardTimeout, {
    once: true,
  });

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timeout);
      externalSignal.removeEventListener("abort", forwardAbort);
      timeoutController.signal.removeEventListener("abort", forwardTimeout);
    },
    didTimeout: () => timeoutController.signal.aborted,
  };
}

async function applyRequestInterceptors(context: ApiRequestContext) {
  let next = context;

  for (const interceptor of requestInterceptors) {
    next = await interceptor(next);
  }

  return next;
}

async function applyResponseInterceptors<TData>(
  context: ApiResponseContext<TData>,
) {
  let next = context;

  for (const interceptor of responseInterceptors) {
    next = (await interceptor(next)) as ApiResponseContext<TData>;
  }

  return next;
}

async function parseEnvelope<TData, TMeta = ApiMeta>(response: Response) {
  try {
    return (await response.json()) as ApiEnvelope<TData, TMeta>;
  } catch (error) {
    throw new ApiError({
      message: "The API returned malformed JSON.",
      status: response.status || 502,
      code: response.status || 502,
      details: error,
    });
  }
}

async function request<TData, TMeta = ApiMeta>(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: string,
  options: RequestOptions = {},
) {
  const maxRetries = options.retry ?? (method === "GET" ? 1 : 0);
  let attempt = 0;

  while (attempt <= maxRetries) {
    const timeout = options.timeoutMs ?? env.NEXT_PUBLIC_API_TIMEOUT_MS;
    const merged = mergeSignals(options.signal, timeout);

    try {
      const url = buildUrl(path, options.params);
      const requestContext = await applyRequestInterceptors({
        path,
        init: {
          method,
          body:
            options.body === undefined
              ? undefined
              : JSON.stringify(options.body),
          signal: merged.signal,
          headers: options.headers,
          cache: options.cache ?? "no-store",
        },
        headers: new Headers(options.headers),
      });

      const response = await fetch(url, {
        ...requestContext.init,
        headers: requestContext.headers,
      });

      const payload = await parseEnvelope<TData, TMeta>(response);
      const intercepted = await applyResponseInterceptors<TData>({
        response,
        payload: payload as ApiEnvelope<TData>,
      });

      return {
        data: intercepted.payload.data,
        meta: (intercepted.payload as ApiEnvelope<TData, TMeta>).meta,
        message: intercepted.payload.message,
      };
    } catch (error) {
      if (error instanceof ApiError) {
        if (attempt < maxRetries && isRetriableError(error)) {
          attempt += 1;
          continue;
        }

        throw error;
      }

      if (
        error instanceof DOMException &&
        error.name === "AbortError" &&
        merged.didTimeout()
      ) {
        const timeoutError = new ApiError({
          message: "The request timed out before the server responded.",
          status: 408,
          code: 408,
          isTimeout: true,
        });

        if (attempt < maxRetries && isRetriableError(timeoutError)) {
          attempt += 1;
          continue;
        }

        throw timeoutError;
      }

      if (error instanceof DOMException && error.name === "AbortError") {
        throw error;
      }

      const networkError = new ApiError({
        message: "The application could not reach the API.",
        status: 503,
        code: 503,
        details: error,
        isNetworkError: true,
      });

      if (attempt < maxRetries && isRetriableError(networkError)) {
        attempt += 1;
        continue;
      }

      throw networkError;
    } finally {
      merged.cleanup();
    }
  }

  throw new ApiError({
    message: "The request could not be completed.",
    status: 500,
    code: 500,
  });
}

export const apiClient = {
  get: <TData, TMeta = ApiMeta>(path: string, options?: RequestOptions) =>
    request<TData, TMeta>("GET", path, options),
  post: <TData, TMeta = ApiMeta>(path: string, options?: RequestOptions) =>
    request<TData, TMeta>("POST", path, options),
  patch: <TData, TMeta = ApiMeta>(path: string, options?: RequestOptions) =>
    request<TData, TMeta>("PATCH", path, options),
  delete: <TData, TMeta = ApiMeta>(path: string, options?: RequestOptions) =>
    request<TData, TMeta>("DELETE", path, options),
};
