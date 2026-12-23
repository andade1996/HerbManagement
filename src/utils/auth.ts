export interface AuthUser {
  name: string;
  username: string;
  role: string;
}

const TOKEN_KEY = 'verify-admin-token';
const USER_KEY = 'verify-admin-user';

/** 监听登录态变化，让 RequireAuth 能跟着刷新 */
export const AUTH_EVENT = 'verify-admin-auth-change';

const emitAuthChange = () => {
  window.dispatchEvent(new Event(AUTH_EVENT));
};

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);

export const getCurrentUser = (): AuthUser | null => {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
};

export const saveSession = (token: string, user: AuthUser) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  emitAuthChange();
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  emitAuthChange();
};

export const isLoggedIn = (): boolean => Boolean(getToken());
