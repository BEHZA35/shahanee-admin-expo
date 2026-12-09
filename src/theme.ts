
import { useColorScheme } from 'react-native';

// رنگ‌ها از اسکرین‌شات برداشته شده‌اند (برند: فیروزه‌ای و نارنجی)
export const palettes = {
  light: {
    bg: '#FDF6EE',
    card: '#FFFFFF',
    border: '#F0E6DA',
    banner1: '#FFF1E0',
    banner2: '#E3F4F4',
    text: '#1F2A30',
    muted: '#7A858B',
    teal: '#0799A5',
    orange: '#FF8A00',
    purple: '#6C63D6',
    green: '#2BB673',
    up: '#1FA855',
    tabBar: '#FFFFFF',
  },
  dark: {
    bg: '#0F1B20',
    card: '#17262C',
    border: '#22353D',
    banner1: '#0E3B40',
    banner2: '#16353A',
    text: '#F2F5F6',
    muted: '#8FA0A7',
    teal: '#11B5C2',
    orange: '#FF9E2C',
    purple: '#7C6FF0',
    green: '#2BD46F',
    up: '#33E07A',
    tabBar: '#14232A',
  },
};

export type Palette = typeof palettes.light;

export function useTheme(): Palette {
  return palettes[useColorScheme() === 'dark' ? 'dark' : 'light'];
}
