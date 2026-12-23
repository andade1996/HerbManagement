import type { AuthUser } from '../utils/auth';

/** 本地演示账号（纯前端校验，不需要后端） */
const DEMO_ACCOUNT = { username: 'admin', password: 'admin123' };

export async function login(payload: {
  username: string;
  password: string;
}): Promise<{ token: string; user: AuthUser }> {
  if (
    payload.username !== DEMO_ACCOUNT.username ||
    payload.password !== DEMO_ACCOUNT.password
  ) {
    throw new Error('用户名或密码错误');
  }
  return {
    token: `local-token-${Date.now()}`,
    user: { name: '系统管理员', username: 'admin', role: 'admin' },
  };
}

export async function logout(): Promise<null> {
  return null;
}
