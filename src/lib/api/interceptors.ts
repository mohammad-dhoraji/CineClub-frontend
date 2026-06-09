import type { ApiEnvelope } from "@/lib/api/contracts";
import { ApiError } from "@/lib/api/errors";


export interface ApiRequestContext {
  path: string;
  init: RequestInit;
  headers: Headers;
}

export interface ApiResponseContext<TData> {
  response: Response;
  payload: ApiEnvelope<TData>;
}

export type ApiRequestInterceptor = (
  context: ApiRequestContext
) => ApiRequestContext | Promise<ApiRequestContext>;

export type ApiResponseInterceptor<TData> = (
  context: ApiResponseContext<TData>
) => ApiResponseContext<TData> | Promise<ApiResponseContext<TData>>;

export const requestInterceptors: ApiRequestInterceptor[] = [
  async (context) => {
    const headers = new Headers(context.headers);
    headers.set("Accept", "application/json");

    // Attach the real Supabase JWT so the backend can verify the caller
    const { supabase } = await import("@/lib/supabase/client");
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      headers.set("Authorization", `Bearer ${data.session.access_token}`);
    }

    if (context.init.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    return {
      ...context,
      headers,
    };
  },
];

export const responseInterceptors: ApiResponseInterceptor<unknown>[] = [
  async (context) => {
    if (!context.response.ok || !context.payload.success) {
      throw new ApiError({
        message:
          context.payload.error?.message ??
          context.payload.message ??
          `Request failed with status ${context.response.status}`,
        status: context.response.status,
        code: context.payload.error?.code ?? context.response.status,
        details: context.payload.error?.details
      });
    }

    return context;
  }
];
