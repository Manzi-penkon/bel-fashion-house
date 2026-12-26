// =========================
// ADMINISTRATOR ACCESS (demo only)
// =========================
// The administrator page is protected by a passcode checked in the
// browser. This is NOT real security: anyone can read the JavaScript
// bundle, open dev tools or edit localStorage. It exists so the order
// management screens can be used before a backend exists.
//
// Set a real passcode with VITE_ADMIN_ACCESS_CODE in a local .env file.
// Before going live, replace this with server-side authentication
// (login + session/token) and an admin-only API for order updates.

export const ADMIN_ACCESS_CODE =
  import.meta.env.VITE_ADMIN_ACCESS_CODE || 'BFH-ADMIN-2026';

// Session-only login (cleared when the browser tab closes).
export const ADMIN_SESSION_KEY = 'bfh_admin_session';

export function isAdminSessionValid() {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'granted';
  } catch {
    return false;
  }
}

export function startAdminSession() {
  window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'granted');
}

export function endAdminSession() {
  window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
}
