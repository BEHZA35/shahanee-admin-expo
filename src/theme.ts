import React, { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export type ThemeMode = 'system' | 'light' | 'dark';
const MODE_KEY = 'shahanee_theme_mode';
const FONT_KEY = 'shahanee_font_family';
export type FontFamilyName = 'yekan' | 'shabnam' | 'iransans';
export const fontOptions: { id: FontFamilyName; title: string; description: string }[] = [
  { id: 'yekan', title: 'ایران‌یکان X', description: 'خوانا و رسمی؛ مناسب پنل مدیریتی' },
  { id: 'shabnam', title: 'شبنم', description: 'نرم و دوستانه با پشتیبانی فارسی' },
  { id: 'iransans', title: 'ایران‌سنس', description: 'ساده و آشنا برای متن‌های فارسی' },
];

export const palettes = {
  light: {
    bg: '#F8F6F1',
    card: '#FFFFFF',
    border: '#EAE5DA',
    banner1: '#FFF1DE',
    banner2: '#DDF1EF',
    text: '#263438',
    muted: '#829092',
    teal: '#159F9B',
    orange: '#E99A55',
    purple: '#9385C8',
    green: '#68A88A',
    up: '#4C9B79',
    tabBar: '#FFFFFF',
  },
  dark: {
    bg: '#172326',
    card: '#213236',
    border: '#34494B',
    banner1: '#263C3D',
    banner2: '#294A49',
    text: '#F5F1E8',
    muted: '#A8B6B3',
    teal: '#61C4B9',
    orange: '#F0AE70',
    purple: '#B1A2E3',
    green: '#83C5A3',
    up: '#83C5A3',
    tabBar: '#1C2B2E',
  },
};

export type Palette = typeof palettes.light;
type ThemeContextValue = {
  mode: ThemeMode;
  resolved: 'light' | 'dark';
  setMode: (mode: ThemeMode) => Promise<void>;
  fontFamilyName: FontFamilyName;
  setFontFamily: (font: FontFamilyName) => Promise<void>;
};
const ThemeContext = createContext<ThemeContextValue>({
  mode: 'light',
  resolved: 'light',
  setMode: async () => {},
  fontFamilyName: 'yekan',
  setFontFamily: async () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('light');
  const [fontFamilyName, setFontFamilyState] = useState<FontFamilyName>('yekan');

  useEffect(() => {
    SecureStore.getItemAsync(MODE_KEY)
      .then(value => {
        if (value === 'light' || value === 'dark' || value === 'system') setModeState(value);
      })
      .catch(() => {});
    SecureStore.getItemAsync(FONT_KEY)
      .then(value => {
        if (value === 'yekan' || value === 'shabnam' || value === 'iransans') setFontFamilyState(value);
      })
      .catch(() => {});
  }, []);

  const setMode = async (next: ThemeMode) => {
    setModeState(next);
    await SecureStore.setItemAsync(MODE_KEY, next);
  };

  const setFontFamily = async (next: FontFamilyName) => {
    setFontFamilyState(next);
    await SecureStore.setItemAsync(FONT_KEY, next);
  };

  const resolved = mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;
  const value = useMemo(() => ({ mode, resolved, setMode, fontFamilyName, setFontFamily }), [mode, resolved, fontFamilyName]);

  return React.createElement(ThemeContext.Provider, { value }, children);
}

export function useThemeMode() {
  return useContext(ThemeContext);
}

export function useTheme(): Palette {
  return palettes[useThemeMode().resolved];
}
