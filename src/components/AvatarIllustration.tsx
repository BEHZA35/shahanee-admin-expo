import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

type Props = { preset: string; size?: number };
const palettes: Record<string, { bg: string; accent: string; hair: string; shirt: string; skin: string }> = {
  woman1: { bg: '#E4F4F2', accent: '#0799A5', hair: '#382B35', shirt: '#0799A5', skin: '#E9B99D' },
  woman2: { bg: '#FFF0D7', accent: '#D58A35', hair: '#57352C', shirt: '#D58A35', skin: '#F1C7A8' },
  woman3: { bg: '#EEEAFE', accent: '#8C78C9', hair: '#252B3A', shirt: '#8C78C9', skin: '#DCA889' },
  man1: { bg: '#E4F4F2', accent: '#0799A5', hair: '#26343A', shirt: '#176B73', skin: '#DCA889' },
  man2: { bg: '#FFF0D7', accent: '#D58A35', hair: '#49362E', shirt: '#C77A32', skin: '#F0C5A3' },
  man3: { bg: '#E9EEF8', accent: '#667FAE', hair: '#34313D', shirt: '#526D9A', skin: '#C99173' },
  girl: { bg: '#FCE8F0', accent: '#D96F9B', hair: '#553744', shirt: '#D96F9B', skin: '#F0C3A8' },
  boy: { bg: '#E5F0FF', accent: '#5487C7', hair: '#3A332F', shirt: '#5487C7', skin: '#E5B99A' },
};
export default function AvatarIllustration({ preset, size = 86 }: Props) {
  const selected = palettes[preset] ? preset : 'woman1';
  const p = palettes[selected];
  const child = selected === 'girl' || selected === 'boy';
  const female = selected.startsWith('woman') || selected === 'girl';
  const longHair = selected === 'woman1' || selected === 'woman3' || selected === 'girl';
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: p.bg }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="avatarBg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={p.bg} />
            <Stop offset="1" stopColor={p.accent} stopOpacity="0.22" />
          </LinearGradient>
        </Defs>
        <Circle cx="50" cy="50" r="50" fill="url(#avatarBg)" />
        <Circle cx="15" cy="20" r="3" fill={p.accent} opacity=".45" />
        <Circle cx="84" cy="28" r="2" fill={p.accent} opacity=".55" />
        {female && longHair && <Path d="M22 51 Q17 17 49 14 Q83 13 79 53 L77 83 Q67 93 58 78 L31 83 Q21 76 22 51Z" fill={p.hair} />}
        {!female && <Path d="M25 42 Q24 15 50 15 Q77 14 76 43 L69 35 Q51 27 31 37Z" fill={p.hair} />}
        {female && !longHair && <Path d="M24 49 Q17 19 49 17 Q81 17 77 52 L69 46 Q63 31 49 31 Q34 31 30 48Z" fill={p.hair} />}
        <Path d="M18 100 Q20 70 39 68 L61 68 Q81 72 83 100Z" fill={p.shirt} />
        <Path d="M42 65 L58 65 L60 75 Q50 83 40 75Z" fill={p.skin} />
        <Ellipse cx="50" cy={child ? 48 : 47} rx={child ? 24 : 22} ry={child ? 29 : 27} fill={p.skin} />
        <Path d="M28 42 Q27 18 50 18 Q73 18 72 42 Q65 31 51 31 Q38 31 28 42Z" fill={p.hair} />
        {female && <Path d="M28 39 Q20 52 27 77 Q17 74 19 52 Q18 22 48 15 Q77 14 81 43 Q83 63 75 78 Q78 53 69 39Z" fill={p.hair} />}
        {child && <><Circle cx="34" cy="59" r="3" fill="#E98E8E" opacity=".35" /><Circle cx="66" cy="59" r="3" fill="#E98E8E" opacity=".35" /></>}
        <Ellipse cx="42" cy="49" rx={child ? 2.2 : 2} ry={child ? 2.7 : 2.5} fill="#49352F" />
        <Ellipse cx="58" cy="49" rx="2" ry="2.5" fill="#49352F" />
        <Path d="M45 60 Q50 64 55 60" fill="none" stroke="#A85F58" strokeWidth="1.8" strokeLinecap="round" />
        {female && <Circle cx="50" cy="82" r="3" fill="#F6D99A" />}
        {!female && <Path d="M39 67 Q50 74 61 67" fill="none" stroke={p.hair} strokeWidth="3" strokeLinecap="round" />}
        <Circle cx="50" cy="50" r="48.5" fill="none" stroke="#FFFFFF" strokeOpacity=".7" strokeWidth="2" />
      </Svg>
    </View>
  );
}
