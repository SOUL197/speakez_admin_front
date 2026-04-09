export type AdminSession = {
  accessToken: string;
  tokenType: string;
  adminId: number;
  email: string;
  name: string;
  role: string;
};

const AUTH_STORAGE_KEY = "speakez_admin_auth";
const PENDING_AUTH_STORAGE_KEY = "speakez_admin_pending_auth";

export function getAdminSession(): AdminSession | null {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AdminSession;
  } catch {
    return null;
  }
}

export function saveAdminSession(session: AdminSession) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function clearAdminSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  sessionStorage.removeItem(PENDING_AUTH_STORAGE_KEY);
}

export function isAuthenticated() {
  const session = getAdminSession();
  return Boolean(session?.accessToken);
}

export function getAuthorizationHeader() {
  const session = getAdminSession();
  if (!session) return null;
  return `${session.tokenType} ${session.accessToken}`;
}

export function savePendingAdminSession(session: AdminSession) {
  sessionStorage.setItem(PENDING_AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function getPendingAdminSession(): AdminSession | null {
  const raw = sessionStorage.getItem(PENDING_AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminSession;
  } catch {
    return null;
  }
}

export function clearPendingAdminSession() {
  sessionStorage.removeItem(PENDING_AUTH_STORAGE_KEY);
}
