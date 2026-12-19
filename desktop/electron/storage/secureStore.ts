import { app, safeStorage } from "electron";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const REFRESH_TOKEN_FILE = "secure-refresh-token.enc";
const DEVICE_ID_FILE = "desktop-device-id.json";

export class SecureStore {
  private static getUserDataPath(): string {
    return app.getPath("userData");
  }

  private static getRefreshTokenFilePath(): string {
    return path.join(this.getUserDataPath(), REFRESH_TOKEN_FILE);
  }

  private static getDeviceIdFilePath(): string {
    return path.join(this.getUserDataPath(), DEVICE_ID_FILE);
  }

  /**
   * Verifies that Windows DPAPI / Electron safeStorage encryption is active.
   */
  public static isAvailable(): boolean {
    return safeStorage.isEncryptionAvailable();
  }

  /**
   * Encrypts and persists the refresh token to disk.
   * Throws if encryption is unavailable or fails. Never writes plaintext.
   */
  public static async saveRefreshToken(token: string): Promise<void> {
    if (!token || typeof token !== "string") {
      throw new Error("Invalid token provided for secure storage");
    }

    if (!safeStorage.isEncryptionAvailable()) {
      throw new Error(
        "FATAL: Windows DPAPI encryption (Electron safeStorage) is unavailable on this system. Refusing to persist plaintext tokens."
      );
    }

    const encryptedBuffer = safeStorage.encryptString(token);
    const filePath = this.getRefreshTokenFilePath();
    const dir = path.dirname(filePath);

    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    await fs.promises.writeFile(filePath, encryptedBuffer);
  }

  /**
   * Reads and decrypts the refresh token from disk.
   * Returns null if no token is saved or if decryption fails.
   */
  public static async getRefreshToken(): Promise<string | null> {
    const filePath = this.getRefreshTokenFilePath();

    if (!fs.existsSync(filePath)) {
      return null;
    }

    if (!safeStorage.isEncryptionAvailable()) {
      console.error("[SecureStore] Cannot decrypt: safeStorage unavailable");
      return null;
    }

    try {
      const encryptedBuffer = await fs.promises.readFile(filePath);
      if (encryptedBuffer.length === 0) {
        return null;
      }
      return safeStorage.decryptString(encryptedBuffer);
    } catch (err) {
      console.error("[SecureStore] Failed to decrypt refresh token. Clearing corrupted file:", err);
      await this.clearRefreshToken();
      return null;
    }
  }

  /**
   * Checks whether an encrypted refresh token exists on disk.
   */
  public static async hasRefreshToken(): Promise<boolean> {
    const filePath = this.getRefreshTokenFilePath();
    return fs.existsSync(filePath);
  }

  /**
   * Securely removes the encrypted refresh token file from disk.
   */
  public static async clearRefreshToken(): Promise<void> {
    const filePath = this.getRefreshTokenFilePath();
    if (fs.existsSync(filePath)) {
      try {
        await fs.promises.unlink(filePath);
      } catch (err) {
        console.error("[SecureStore] Error removing refresh token file:", err);
      }
    }
  }

  /**
   * Gets or generates a stable persistent UUIDv4 device ID for this Windows Desktop installation.
   * Saved in userData/desktop-device-id.json.
   */
  public static async getOrCreateDeviceId(): Promise<string> {
    const filePath = this.getDeviceIdFilePath();

    if (fs.existsSync(filePath)) {
      try {
        const raw = await fs.promises.readFile(filePath, "utf-8");
        const data = JSON.parse(raw);
        if (data.deviceId && typeof data.deviceId === "string") {
          return data.deviceId;
        }
      } catch (err) {
        console.error("[SecureStore] Error reading device ID file:", err);
      }
    }

    // Generate persistent UUID
    const newDeviceId = `desktop-win-${crypto.randomUUID()}`;
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    await fs.promises.writeFile(
      filePath,
      JSON.stringify({ deviceId: newDeviceId, createdAt: new Date().toISOString() }, null, 2),
      "utf-8"
    );

    return newDeviceId;
  }
}
