import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import { login, logout, Credentials, WpUser } from './lib/api';

const KEY = 'shahane_session';
const BIOMETRIC_KEY = 'shahanee_biometric_enabled';
const APP_LOCK_KEY = 'shahanee_local_app_lock';

export const canManage = (u: WpUser) =>
  u.roles.some((r) => r === 'administrator' || r === 'shop_manager');

type LocalLock = { username: string; password: string };
type Ctx = {
  user: WpUser | null;
  ready: boolean;
  locked: boolean;
  localLockConfigured: boolean;
  hasSavedSession: boolean;
  connectionIssue: boolean;
  signIn: (c: Credentials) => Promise<void>;
  signOut: () => Promise<void>;
  lockApp: () => void;
  biometricEnabled: boolean;
  setBiometricEnabled: (enabled: boolean) => Promise<void>;
  saveLocalLock: (username: string, password: string) => Promise<void>;
  unlockLocal: (username: string, password: string) => Promise<void>;
  unlockBiometric: () => Promise<void>;
};

const AuthCtx = createContext<Ctx>({
  user: null, ready: false, locked: false, localLockConfigured: false, hasSavedSession: false, connectionIssue: false,
  signIn: async () => {}, signOut: async () => {}, lockApp: () => {}, biometricEnabled: false,
  setBiometricEnabled: async () => {}, saveLocalLock: async () => {},
  unlockLocal: async () => {}, unlockBiometric: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<WpUser | null>(null);
  const [ready, setReady] = useState(false);
  const [locked, setLocked] = useState(false);
  const [localLockConfigured, setLocalLockConfigured] = useState(false);
  const [hasSavedSession, setHasSavedSession] = useState(false);
  const [connectionIssue, setConnectionIssue] = useState(false);
  const [biometricEnabled, setBiometricEnabledState] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await SecureStore.getItemAsync(KEY);
        const biometric = await SecureStore.getItemAsync(BIOMETRIC_KEY);
        const localLock = await SecureStore.getItemAsync(APP_LOCK_KEY);
        setBiometricEnabledState(biometric === 'true');
        setLocalLockConfigured(!!localLock);
        if (raw && localLock) {
          // Show the local app lock first. Validate the saved WordPress session only
          // after the user unlocks; a REST/API failure must not look like a bad app PIN.
          setHasSavedSession(true);
          setLocked(true);
        } else if (raw) {
          const u = await login(JSON.parse(raw) as Credentials);
          if (!canManage(u)) {
            logout();
            await SecureStore.deleteItemAsync(KEY);
          } else {
            setUser(u);
            setLocked(false);
          }
        }
      } catch (e: any) {
        const msg = String(e?.message ?? '');
        if (msg.includes('401') || msg.includes('403')) await SecureStore.deleteItemAsync(KEY);
      } finally { setReady(true); }
    })();
  }, []);

  const signIn = async (c: Credentials) => {
    const u = await login(c);
    if (!canManage(u)) { logout(); throw new Error('no_access'); }
    await SecureStore.setItemAsync(KEY, JSON.stringify(c));
    setUser(u);
    setHasSavedSession(false);
    setConnectionIssue(false);
    setLocked(false);
  };

  const saveLocalLock = async (username: string, password: string) => {
    if (username.trim().length < 3 || password.length < 6) throw new Error('local_lock_weak');
    const lock: LocalLock = { username: username.trim(), password };
    await SecureStore.setItemAsync(APP_LOCK_KEY, JSON.stringify(lock));
    setLocalLockConfigured(true);
    setLocked(false);
  };

  const unlockLocal = async (username: string, password: string) => {
    const raw = await SecureStore.getItemAsync(APP_LOCK_KEY);
    if (!raw) throw new Error('local_lock_missing');
    const saved = JSON.parse(raw) as LocalLock;
    if (saved.username !== username.trim() || saved.password !== password) throw new Error('local_lock_invalid');
    // If the authenticated user is still in memory, this is a normal app unlock;
    // do not re-authenticate against WordPress or require network access.
    if (user) {
      setLocked(false);
      setConnectionIssue(false);
      return;
    }
    const session = await SecureStore.getItemAsync(KEY);
    if (!session) throw new Error('session_missing');
    try {
      const u = await login(JSON.parse(session) as Credentials);
      if (!canManage(u)) { logout(); throw new Error('no_access'); }
      setUser(u);
      setHasSavedSession(false);
      setConnectionIssue(false);
      setLocked(false);
    } catch (e: any) {
      if (e?.message === 'no_access') {
        setConnectionIssue(false);
        throw e;
      }
      setConnectionIssue(true);
      throw new Error('connection_error');
    }
  };

  const unlockBiometric = async () => {
    const hardware = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    if (!hardware || !enrolled) throw new Error('biometric_not_available');
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'برای ورود به مدیریت شاهانه احراز هویت کنید',
      cancelLabel: 'لغو',
      disableDeviceFallback: false,
    });
    if (!result.success) throw new Error('biometric_not_confirmed');

    // When the app is only locally locked and the WordPress user is still in
    // memory, successful device authentication is sufficient. Avoid a network
    // request so biometric unlock continues to work offline.
    if (user) {
      setLocked(false);
      setConnectionIssue(false);
      return;
    }

    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) throw new Error('session_missing');
    try {
      const u = await login(JSON.parse(raw) as Credentials);
      if (!canManage(u)) {
        logout();
        throw new Error('no_access');
      }
      setUser(u);
      setHasSavedSession(false);
      setConnectionIssue(false);
      setLocked(false);
    } catch (e: any) {
      setConnectionIssue(true);
      throw new Error(e?.message === 'no_access' ? 'no_access' : 'connection_error');
    }
  };

  const setBiometricEnabled = async (enabled: boolean) => {
    if (enabled) {
      const hardware = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hardware || !enrolled) throw new Error('biometric_not_available');
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'فعال‌سازی ورود امن شاهانه', cancelLabel: 'انصراف', disableDeviceFallback: false,
      });
      if (!result.success) throw new Error('biometric_not_confirmed');
    }
    await SecureStore.setItemAsync(BIOMETRIC_KEY, enabled ? 'true' : 'false');
    setBiometricEnabledState(enabled);
  };

  const lockApp = () => {
    if (user && localLockConfigured) setLocked(true);
  };

  const signOut = async () => {
    logout();
    await SecureStore.deleteItemAsync(KEY);
    await SecureStore.deleteItemAsync(APP_LOCK_KEY);
    setLocalLockConfigured(false);
    setLocked(false);
    setUser(null);
    setHasSavedSession(false);
    setConnectionIssue(false);
  };

  return <AuthCtx.Provider value={{
    user, ready, locked, localLockConfigured, hasSavedSession, connectionIssue, signIn, signOut, lockApp, biometricEnabled,
    setBiometricEnabled, saveLocalLock, unlockLocal, unlockBiometric,
  }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
