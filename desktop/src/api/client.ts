export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// In-memory access token storage (NEVER saved to localStorage or disk)
let inMemoryAccessToken: string | null = null;
let cachedBackendUrl: string = "http://localhost:3000";

let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;
let onAuthFailureCallback: (() => void) | null = null;

export function setInMemoryAccessToken(token: string | null) {
  inMemoryAccessToken = token;
}

export function getInMemoryAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setApiBaseUrl(url: string) {
  cachedBackendUrl = url.replace(/\/$/, "");
}

export function registerAuthFailureHandler(callback: () => void) {
  onAuthFailureCallback = callback;
}

/**
 * Coordinates single-flight token refresh across renderer requests.
 */
async function performRendererTokenRefresh(): Promise<string | null> {
  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }

  isRefreshing = true;
  refreshPromise = (async () => {
    try {
      if (!window.electronAPI?.auth?.refreshToken) {
        throw new Error("Desktop Auth bridge unavailable");
      }

      const res = await window.electronAPI.auth.refreshToken();
      if (!res.success || !res.accessToken) {
        throw new Error(res.error || "Token refresh failed");
      }

      inMemoryAccessToken = res.accessToken;
      return res.accessToken;
    } catch (err) {
      inMemoryAccessToken = null;
      if (onAuthFailureCallback) {
        onAuthFailureCallback();
      }
      return null;
    } finally {
      isRefreshing = false;
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export interface RequestOptions extends RequestInit {
  skipAuth?: boolean;
  retryOn401?: boolean;
}

export async function desktopApiClient<T = any>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { skipAuth = false, retryOn401 = true, ...fetchOptions } = options;

  const url = endpoint.startsWith("http")
    ? endpoint
    : `${cachedBackendUrl}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  const headers = new Headers(fetchOptions.headers || {});
  if (!headers.has("Content-Type") && !(fetchOptions.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  // 1. Attach In-Memory Bearer Access Token if not skipped
  if (!skipAuth && inMemoryAccessToken) {
    headers.set("Authorization", `Bearer ${inMemoryAccessToken}`);
  }

  let response: Response;
  try {
    response = await fetch(url, { ...fetchOptions, headers });
  } catch (netErr: any) {
    throw new ApiError(netErr.message || "Network request failed", 0, "NETWORK_ERROR");
  }

  // 2. Intercept 401 Unauthorized for token refresh
  if (response.status === 401 && retryOn401 && !skipAuth) {
    const newToken = await performRendererTokenRefresh();
    if (newToken) {
      headers.set("Authorization", `Bearer ${newToken}`);
      try {
        response = await fetch(url, { ...fetchOptions, headers });
      } catch (retryErr: any) {
        throw new ApiError(retryErr.message || "Retry request failed", 0, "NETWORK_ERROR");
      }
    } else {
      throw new ApiError("Session expired. Please log in again.", 401, "SESSION_EXPIRED");
    }
  }

  let data: any;
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errorMessage =
      (data && typeof data === "object" && data.error) ||
      `HTTP Error ${response.status}: ${response.statusText}`;
    const errorCode = (data && typeof data === "object" && data.code) || undefined;
    throw new ApiError(errorMessage, response.status, errorCode, data);
  }

  return data as T;
}
