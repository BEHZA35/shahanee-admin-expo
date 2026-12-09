
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import { login, logout, Credentials, WpUser } from './lib/api';

const KEY = 'shahane_session';

// فقط مدیر کل و مدیر فروشگاه اجازه ورود دارند
export const canManage = (u: WpUser) =>
  u.roles.some((r) => r === 'administrator' || r === 'shop_manager');

type Ctx = {
  user: WpUser | null;
  ready: boolean;
  signIn: (c: Credentials) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthCtx = createContext<Ctx>({
  user: null,
  ready: false,
  signIn: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<WpUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await SecureStore.getItemAsync(KEY);
        if (raw) {
          const u = await login(JSON.parse(raw) as Credentials);
          if (canManage(u)) {
            setUser(u);
          } else {
            logout();
            await SecureStore.deleteItemAsync(KEY);
          }
        }
      } catch (e: any) {
        // اگر رمز برنامه باطل شده باشد نشست پاک می‌شود؛ اگر فقط اینترنت قطع بوده، نشست نگه داشته می‌شود
        const msg = String(e?.message ?? '');
        if (msg.includes('401') || msg.includes('403')) {
          await SecureStore.deleteItemAsync(KEY);
        }
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const signIn = async (c: Credentials) => {
    const u = await login(c);
    if (!canManage(u)) {
      logout();
      throw new Error('no_access');
    }
    await SecureStore.setItemAsync(KEY, JSON.stringify(c));
    setUser(u);
  };

  const signOut = async () => {
    logout();
    await SecureStore.deleteItemAsync(KEY);
    setUser(null);
  };

  return <AuthCtx.Provider value={{ user, ready, signIn, signOut }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
