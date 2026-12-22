import { app, BrowserWindow, ipcMain, shell } from "electron";
import path from "path";

// 1. Single Instance Lock
const gotTheLock = app.requestSingleInstanceLock();

let mainWindow: BrowserWindow | null = null;

function isAllowedSoftlabUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    if (u.protocol === "file:" || u.protocol === "about:" || u.protocol === "data:") return true;
    const host = u.hostname.toLowerCase();
    if (host === "localhost" || host === "127.0.0.1") return true;
    return (
      u.protocol === "https:" &&
      (host === "softlabglobal.com" ||
        host === "www.softlabglobal.com" ||
        host === "lms.softlabglobal.com" ||
        host === "skillverse.softlabglobal.com" ||
        host === "api.softlabglobal.com")
    );
  } catch {
    return false;
  }
}

function buildOfflineHtml(targetUrl: string, reason: string): string {
  const safeUrl = targetUrl.replace(/"/g, "&quot;");
  const safeReason = reason.replace(/[<>&]/g, "");
  return `data:text/html;charset=utf-8,${encodeURIComponent(`<!doctype html>
<html><head><meta charset="utf-8"><title>SoftLab Global — Connection Unavailable</title>
<style>
  body { margin:0; font-family:-apple-system,Segoe UI,Roboto,sans-serif; background:#020617; color:#f8fafc; display:flex; align-items:center; justify-content:center; height:100vh; }
  .card { max-width:440px; background:#0f172a; border:1px solid #1e293b; border-radius:16px; padding:28px; text-align:center; box-shadow:0 20px 50px rgba(0,0,0,.45); }
  h1 { margin:0 0 8px; font-size:20px; }
  p { color:#94a3b8; font-size:13px; line-height:1.5; margin:0 0 18px; }
  button { background:#2563eb; color:#fff; border:none; border-radius:10px; padding:10px 20px; font-weight:600; cursor:pointer; font-size:13px; }
  button:hover { background:#1d4ed8; }
  .meta { margin-top:14px; font-size:11px; color:#64748b; word-break:break-all; }
</style></head>
<body><div class="card">
  <h1>Unable to Reach SoftLab Global</h1>
  <p>Check your internet connection and click Retry to open the unified LMS, CRM, ERP, HRMS, Placement &amp; SIA AI portal.</p>
  <button onclick="location.href='${safeUrl}'">Retry Connection</button>
  <div class="meta">${safeUrl}${safeReason ? ` (${safeReason})` : ""}</div>
</div></body></html>`)}`;
}

if (!gotTheLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  const isDev = process.env.NODE_ENV === "development" || !app.isPackaged;
  const defaultBackendUrl =
    process.env.SLG_APP_URL ||
    process.env.BACKEND_URL ||
    (isDev ? "http://localhost:3000" : "https://lms.softlabglobal.com");

  function createWindow(): void {
    mainWindow = new BrowserWindow({
      width: 1360,
      height: 860,
      minWidth: 1024,
      minHeight: 700,
      title: "SoftLab Global — Enterprise LMS, CRM, ERP & HRMS",
      backgroundColor: "#020617",
      webPreferences: {
        preload: path.join(__dirname, "preload.js"),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        webSecurity: true,
        allowRunningInsecureContent: false,
      },
    });

    if (!isDev) {
      mainWindow.setMenuBarVisibility(false);
    }

    // Intercept external links securely; allow official SoftLab Global app routes in-window
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
      if (isAllowedSoftlabUrl(url) && !url.startsWith("file:")) {
        mainWindow?.loadURL(url);
        return { action: "deny" };
      }
      if (url.startsWith("http:") || url.startsWith("https:")) {
        shell.openExternal(url);
      }
      return { action: "deny" };
    });

    mainWindow.webContents.on("will-navigate", (event, url) => {
      if (!isAllowedSoftlabUrl(url)) {
        event.preventDefault();
        if (url.startsWith("http:") || url.startsWith("https:")) {
          shell.openExternal(url);
        }
      }
    });

    // Friendly retry screen if network is unreachable (replaces silent offline error)
    mainWindow.webContents.on("did-fail-load", (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
      if (!isMainFrame || errorCode === -3 /* ERR_ABORTED */) return;
      if (validatedURL.startsWith("data:")) return;
      mainWindow?.loadURL(buildOfflineHtml(defaultBackendUrl, errorDescription));
    });

    // Load the UNIFIED SoftLab Global web application (role-based LMS + CRM + ERP + HRMS + Placement + SIA AI)
    mainWindow.loadURL(defaultBackendUrl);

    mainWindow.on("closed", () => {
      mainWindow = null;
    });
  }

  // Register Core Diagnostics IPC Handlers
  ipcMain.handle("app:get-version", () => app.getVersion());
  ipcMain.handle("app:get-platform", () => process.platform);
  ipcMain.handle("app:get-backend-url", () => defaultBackendUrl);
  ipcMain.handle("app:ping", () => "pong");

  app.whenReady().then(() => {
    createWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
      app.quit();
    }
  });
}
