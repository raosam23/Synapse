import { useAuthStore } from "@/store/authStore";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:8000";

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

async function parseError(response: Response): Promise<ApiError> {
  let detail = `${response.status} ${response.statusText}`;
  try {
    const data = (await response.json()) as { detail?: unknown };
    if (typeof data.detail === "string") {
      detail = data.detail;
    } else if (Array.isArray(data.detail)) {
      detail = data.detail
        .map((item) => {
          if (typeof item === "string") return item;
          if (item && typeof item === "object" && "msg" in item) {
            return String((item as { msg: unknown }).msg);
          }
          return JSON.stringify(item);
        })
        .join("; ");
    }
  } catch {
    // keep status text
  }
  return new ApiError(response.status, detail);
}

async function apiRequest<T>(
  path: string,
  options?: {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
  },
): Promise<T> {
  const { method = "GET", body, headers = {} } = options || {};
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
    });
  } catch (err: unknown) {
    const hint =
      err instanceof Error && err.message
        ? err.message
        : "Network request failed";
    throw new ApiError(
      0,
      `${hint}. Is the API running at ${API_URL}? If an agent just ran, check OpenAI billing/credits.`,
    );
  }

  if (!response.ok) {
    if (response.status === 401 && typeof window !== "undefined") {
      useAuthStore.getState().clearAuth();
      const pathName = window.location.pathname;
      if (!pathName.startsWith("/login") && !pathName.startsWith("/register")) {
        window.location.assign(`/login?next=${encodeURIComponent(pathName)}`);
      }
    }
    throw await parseError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }
  return JSON.parse(text) as T;
}

export const api = {
  get: <T>(path: string, option?: { headers?: Record<string, string> }) =>
    apiRequest<T>(path, { method: "GET", ...option }),
  post: <T>(
    path: string,
    body?: unknown,
    option?: { headers?: Record<string, string> },
  ) => apiRequest<T>(path, { method: "POST", body: body ?? {}, ...option }),
  put: <T>(
    path: string,
    body: unknown,
    option?: { headers?: Record<string, string> },
  ) => apiRequest<T>(path, { method: "PUT", body, ...option }),
  delete: <T>(path: string, option?: { headers?: Record<string, string> }) =>
    apiRequest<T>(path, { method: "DELETE", ...option }),
};
