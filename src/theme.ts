import { useColorScheme } from 'react-native';

// تم تیرهٔ شاهانه با زمینهٔ ذغالی؛ فیروزه‌ای فقط رنگ تأکیدی برند است.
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
export function useTheme(): Palette {
  return palettes[useColorScheme() === 'dark' ? 'dark' : 'light'];
}
