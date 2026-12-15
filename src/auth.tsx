
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import { login, logout, Credentials, WpUser } from './lib/api';

const KEY = 'shahane_session';
const BIOMETRIC_KEY = 'shahanee_biometric_enabled';

// فقط مدیر کل و مدیر فروشگاه اجازه ورود دارند
export const canManage = (u: WpUser) =>
  u.roles.some((r) => r === 'administrator' || r === 'shop_manager');

type Ctx = {
  user: WpUser | null;
  ready: boolean;
  signIn: (c: Credentials) => Promise<void>;
  signOut: () => Promise<void>;
  biometricEnabled: boolean;
  setBiometricEnabled: (enabled: boolean) => Promise<void>;
};

const AuthCtx = createContext<Ctx>({
  user: null,
  ready: false,
  signIn: async () => {},
  signOut: async () => {},
  biometricEnabled: false,
  setBiometricEnabled: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<WpUser | null>(null);
  const [ready, setReady] = useState(false);
  const [biometricEnabled, setBiometricEnabledState] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await SecureStore.getItemAsync(KEY);
        const biometric = await SecureStore.getItemAsync(BIOMETRIC_KEY);
        setBiometricEnabledState(biometric === 'true');
        if (raw) {
          const u = await login(JSON.parse(raw) as Credentials);
          if (canManage(u)) {
            if (biometric === 'true') {
              const result = await LocalAuthentication.authenticateAsync({ promptMessage: 'برای ورود به مدیریت شاهانه احراز هویت کنید', cancelLabel: 'لغو', fallbackLabel: 'استفاده از رمز گوشی', disableDeviceFallback: false });
              if (!result.success) { logout(); return; }
            }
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

  const setBiometricEnabled = async (enabled: boolean) => {
    if (enabled) {
      const hardware = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hardware || !enrolled) throw new Error('biometric_not_available');
      const result = await LocalAuthentication.authenticateAsync({ promptMessage: 'فعال‌سازی ورود امن شاهانه', cancelLabel: 'انصراف', fallbackLabel: 'رمز گوشی', disableDeviceFallback: false });
      if (!result.success) throw new Error('biometric_not_confirmed');
    }
    await SecureStore.setItemAsync(BIOMETRIC_KEY, enabled ? 'true' : 'false');
    setBiometricEnabledState(enabled);
  };

  const signOut = async () => {
    logout();
    await SecureStore.deleteItemAsync(KEY);
    setUser(null);
  };

  return <AuthCtx.Provider value={{ user, ready, signIn, signOut, biometricEnabled, setBiometricEnabled }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
