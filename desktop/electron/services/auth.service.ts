import os from "os";
import { SecureStore } from "../storage/secureStore";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  firstName: string;
  lastName: string;
  roleCode: string;
  permissions?: string[];
}

export interface AuthSessionData {
  authenticated: boolean;
  user?: UserProfile;
  accessToken?: string;
  expiresIn?: number;
  error?: string;
  code?: string;
}

export class AuthService {
  private backendUrl: string;
  private currentAccessToken: string | null = null;
  private currentUser: UserProfile | null = null;

  // Single-flight refresh token lock
  private isRefreshing = false;
  private refreshPromise: Promise<string | null> | null = null;

  constructor(backendUrl: string) {
    this.backendUrl = backendUrl.replace(/\/$/, "");
  }

  public setBackendUrl(url: string) {
    this.backendUrl = url.replace(/\/$/, "");
  }

  public getInMemoryAccessToken(): string | null {
    return this.currentAccessToken;
  }

  public getCurrentUser(): UserProfile | null {
    return this.currentUser;
  }

  /**
   * Logs in with identifier and password through /api/v1/auth/login.
   * Encrypts the received refresh token with safeStorage DPAPI.
   * Renderer receives only safe user metadata and in-memory access token.
   */
  public async login(credentials: {
    identifier: string;
    password: string;
  }): Promise<AuthSessionData> {
    try {
      const deviceId = await SecureStore.getOrCreateDeviceId();
      const deviceName = `${os.hostname()} (Windows Desktop)`;

      const res = await fetch(`${this.backendUrl}/api/v1/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: credentials.identifier.trim(),
          password: credentials.password,
          platform: "WINDOWS", // Confirmed enum from backend schema
          deviceId,
          deviceName,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        return {
          authenticated: false,
          error: data.error || `Authentication failed (${res.status})`,
          code: data.code || "AUTH_FAILED",
        };
      }

      // Encrypt and persist the refresh token in Electron Main process ONLY
      await SecureStore.saveRefreshToken(data.refreshToken);

      // Keep access token in memory
      this.currentAccessToken = data.accessToken;
      this.currentUser = data.user;

      return {
        authenticated: true,
        user: data.user,
        accessToken: data.accessToken,
        expiresIn: data.expiresIn,
      };
    } catch (err: any) {
      console.error("[AuthService] Login network/server error:", err);
      return {
        authenticated: false,
        error: err.message || "Failed to connect to authentication server",
        code: "NETWORK_ERROR",
      };
    }
  }

  /**
   * Restores an existing session on desktop application startup.
   */
  public async restoreSession(): Promise<AuthSessionData> {
    try {
      const hasToken = await SecureStore.hasRefreshToken();
      if (!hasToken) {
        return { authenticated: false };
      }

      const refreshToken = await SecureStore.getRefreshToken();
      if (!refreshToken) {
        return { authenticated: false, error: "Stored credentials invalid or unreadable" };
      }

      const res = await fetch(`${this.backendUrl}/api/v1/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      if (!res.ok) {
        // Refresh token is expired or revoked. Wipe local encrypted storage.
        await SecureStore.clearRefreshToken();
        this.currentAccessToken = null;
        this.currentUser = null;
        return {
          authenticated: false,
          error: "Session expired or revoked. Please log in again.",
          code: "SESSION_EXPIRED",
        };
      }

      const data = await res.json();

      // Immediately rotate encrypted refresh token with new one
      await SecureStore.saveRefreshToken(data.refreshToken);

      this.currentAccessToken = data.accessToken;
      this.currentUser = data.user;

      return {
        authenticated: true,
        user: data.user,
        accessToken: data.accessToken,
        expiresIn: data.expiresIn,
      };
    } catch (err: any) {
      console.error("[AuthService] restoreSession error:", err);
      return {
        authenticated: false,
        error: "Network error during session restoration",
        code: "NETWORK_ERROR",
      };
    }
  }

  /**
   * Single-flight token refresh mutex.
   * If multiple 401s occur simultaneously, only ONE refresh request is dispatched.
   */
  public async refreshAccessToken(): Promise<{
    success: boolean;
    accessToken?: string;
    expiresIn?: number;
    error?: string;
  }> {
    if (this.isRefreshing && this.refreshPromise) {
      const token = await this.refreshPromise;
      return token ? { success: true, accessToken: token } : { success: false, error: "Refresh failed" };
    }

    this.isRefreshing = true;
    this.refreshPromise = (async () => {
      try {
        const refreshToken = await SecureStore.getRefreshToken();
        if (!refreshToken) {
          throw new Error("No refresh token available");
        }

        const res = await fetch(`${this.backendUrl}/api/v1/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });

        if (!res.ok) {
          throw new Error(`Refresh failed with status ${res.status}`);
        }

        const data = await res.json();

        // Immediately rotate the encrypted refresh token
        await SecureStore.saveRefreshToken(data.refreshToken);

        this.currentAccessToken = data.accessToken;
        this.currentUser = data.user;

        return data.accessToken as string;
      } catch (err) {
        console.error("[AuthService] Single-flight refresh failed. Clearing session:", err);
        await SecureStore.clearRefreshToken();
        this.currentAccessToken = null;
        this.currentUser = null;
        return null;
      } finally {
        this.isRefreshing = false;
        this.refreshPromise = null;
      }
    })();

    const newAccessToken = await this.refreshPromise;
    if (newAccessToken) {
      return { success: true, accessToken: newAccessToken };
    }
    return { success: false, error: "Session expired" };
  }

  /**
   * Logs out the user through /api/v1/auth/logout, wipes local encrypted tokens, and clears in-memory state.
   */
  public async logout(): Promise<{ success: boolean; error?: string }> {
    try {
      const refreshToken = await SecureStore.getRefreshToken();
      const accessToken = this.currentAccessToken;

      // Notify backend to terminate session
      if (refreshToken || accessToken) {
        try {
          const headers: Record<string, string> = { "Content-Type": "application/json" };
          if (accessToken) {
            headers["Authorization"] = `Bearer ${accessToken}`;
          }

          await fetch(`${this.backendUrl}/api/v1/auth/logout`, {
            method: "POST",
            headers,
            body: JSON.stringify({ refreshToken: refreshToken || undefined }),
          });
        } catch (netErr) {
          console.warn("[AuthService] Backend logout notification failed (proceeding with local logout):", netErr);
        }
      }
    } finally {
      // Regardless of network state, wipe local encrypted token and in-memory state
      await SecureStore.clearRefreshToken();
      this.currentAccessToken = null;
      this.currentUser = null;
    }

    return { success: true };
  }

  /**
   * Fetches latest user info via /api/v1/auth/me
   */
  public async fetchMe(): Promise<UserProfile | null> {
    if (!this.currentAccessToken) {
      return null;
    }

    try {
      const res = await fetch(`${this.backendUrl}/api/v1/auth/me`, {
        headers: {
          Authorization: `Bearer ${this.currentAccessToken}`,
        },
      });

      if (!res.ok) {
        return null;
      }

      const data = await res.json();
      if (data.user) {
        this.currentUser = data.user;
        return data.user;
      }
      return null;
    } catch {
      return null;
    }
  }
}
