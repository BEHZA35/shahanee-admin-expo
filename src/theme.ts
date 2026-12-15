import React, { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export type ThemeMode = 'system' | 'light' | 'dark';
const MODE_KEY = 'shahanee_theme_mode';
export const palettes = {
  light: {
    bg: '#F6F4F0', card: '#FFFFFF', border: '#E4E0D9',
    banner1: '#FFF1E0', banner2: '#E3F4F4',
    text: '#20282B', muted: '#747F83', teal: '#0799A5',
    orange: '#FF8A00', purple: '#6C63D6', green: '#2BB673',
    up: '#1FA855', tabBar: '#FFFFFF',
  },
  dark: {
    bg: '#11191D', card: '#1B272C', border: '#2B3A40',
    banner1: '#172A2E', banner2: '#1B3035',
    text: '#F3F5F5', muted: '#A0ACB0', teal: '#16B7C2',
    orange: '#FF9A24', purple: '#8878F2', green: '#2BD46F',
    up: '#33D982', tabBar: '#172328',
  },
};
export type Palette = typeof palettes.light;
type ThemeContextValue = { mode: ThemeMode; resolved: 'light' | 'dark'; setMode: (mode: ThemeMode) => Promise<void> };
const ThemeContext = createContext<ThemeContextValue>({ mode: 'system', resolved: 'dark', setMode: async () => {} });
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  useEffect(() => { SecureStore.getItemAsync(MODE_KEY).then(v => { if (v === 'light' || v === 'dark' || v === 'system') setModeState(v); }).catch(() => {}); }, []);
  const setMode = async (next: ThemeMode) => { setModeState(next); await SecureStore.setItemAsync(MODE_KEY, next); };
  const resolved = mode === 'system' ? (system === 'light' ? 'light' : 'dark') : mode;
  const value = useMemo(() => ({ mode, resolved, setMode }), [mode, resolved]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
export function useThemeMode() { return useContext(ThemeContext); }
export function useTheme(): Palette { return palettes[useThemeMode().resolved]; }
