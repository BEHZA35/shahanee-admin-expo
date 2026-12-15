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
  const hairPath = selected === 'woman2'
    ? 'M25 47 Q18 17 49 15 Q82 16 76 48 L68 39 Q63 29 50 30 Q36 30 30 43Z'
    : selected === 'woman3'
    ? 'M20 53 Q12 19 43 14 Q78 9 82 43 Q88 67 74 83 L70 49 Q66 27 48 29 Q29 28 27 53Z'
    : selected === 'girl'
    ? 'M23 45 Q19 17 49 15 Q80 15 77 47 L72 70 Q65 62 68 43 Q50 27 31 43 L30 70Z'
    : 'M25 42 Q24 15 50 15 Q77 14 76 43 L69 35 Q51 27 31 37Z';
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: p.bg }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs><LinearGradient id="avatarBg" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={p.bg} /><Stop offset="1" stopColor={p.accent} stopOpacity="0.22" /></LinearGradient></Defs>
        <Circle cx="50" cy="50" r="50" fill="url(#avatarBg)" />
        <Circle cx="15" cy="20" r="3" fill={p.accent} opacity=".45" /><Circle cx="84" cy="28" r="2" fill={p.accent} opacity=".55" />
        {female && <Path d={selected === 'woman1' ? 'M19 54 Q14 15 49 12 Q87 12 81 57 L78 91 L65 82 L32 91 L20 76Z' : hairPath} fill={p.hair} />}
        {!female && <Path d={selected === 'man3' ? 'M23 43 Q19 13 52 13 Q83 14 77 46 L68 35 Q50 23 30 39Z' : selected === 'boy' ? 'M24 42 L20 29 L34 33 L39 17 L51 30 L66 17 L68 33 L82 27 L76 48Z' : 'M25 42 Q24 15 50 15 Q77 14 76 43 L69 35 Q51 27 31 37Z'} fill={p.hair} />}
        <Path d="M17 100 Q20 70 39 68 L61 68 Q81 72 83 100Z" fill={p.shirt} />
        {selected === 'woman3' && <Path d="M34 77 Q50 89 66 77 L70 100 L30 100Z" fill="#FFFFFF" opacity=".8" />}
        <Path d="M42 65 L58 65 L60 75 Q50 83 40 75Z" fill={p.skin} />
        <Ellipse cx="50" cy={child ? 48 : 47} rx={child ? 24 : 22} ry={child ? 29 : 27} fill={p.skin} />
        <Path d={hairPath} fill={p.hair} />
        {female && selected === 'woman1' && <Path d="M28 39 Q20 52 27 77 Q17 74 19 52 Q18 22 48 15 Q77 14 81 43 Q83 63 75 78 Q78 53 69 39Z" fill={p.hair} />}
        {selected === 'woman2' && <><Circle cx="50" cy="17" r="9" fill={p.hair}/><Circle cx="50" cy="17" r="4" fill={p.accent}/></>}
        {selected === 'woman3' && <><Circle cx="24" cy="32" r="7" fill={p.hair}/><Circle cx="77" cy="31" r="7" fill={p.hair}/></>}
        {selected === 'girl' && <><Path d="M29 30 Q14 17 22 9 Q36 12 34 29Z" fill={p.hair}/><Path d="M70 29 Q65 12 80 9 Q88 18 72 31Z" fill={p.hair}/><Path d="M18 10 L25 13 L22 20 L15 16Z" fill="#F2A5C3"/><Path d="M78 10 L85 16 L78 20 L74 13Z" fill="#F2A5C3"/></>}
        {selected === 'man2' && <Path d="M29 59 Q31 82 50 82 Q69 82 71 59 L65 68 Q50 75 35 68Z" fill={p.hair}/>}
        {selected === 'man3' && <Path d="M40 64 Q50 70 60 64" fill="none" stroke={p.hair} strokeWidth="3" strokeLinecap="round"/>}
        {child && <><Circle cx="34" cy="59" r="3" fill="#E98E8E" opacity=".35"/><Circle cx="66" cy="59" r="3" fill="#E98E8E" opacity=".35"/></>}
        <Ellipse cx="42" cy="49" rx={child ? 2.5 : 2} ry={child ? 2.8 : 2.5} fill="#49352F" /><Ellipse cx="58" cy="49" rx="2" ry="2.5" fill="#49352F" />
        {selected === 'man2' && <><Rect x="31" y="43" width="17" height="13" rx="5" fill="none" stroke="#39434A" strokeWidth="2"/><Rect x="52" y="43" width="17" height="13" rx="5" fill="none" stroke="#39434A" strokeWidth="2"/><Path d="M48 48 L52 48" stroke="#39434A" strokeWidth="2"/></>}
        <Path d="M45 60 Q50 64 55 60" fill="none" stroke="#A85F58" strokeWidth="1.8" strokeLinecap="round" />
        {female && selected !== 'girl' && <Circle cx="50" cy="82" r="3" fill="#F6D99A" />}
        {selected === 'man1' && <Path d="M39 67 Q50 74 61 67" fill="none" stroke={p.hair} strokeWidth="3" strokeLinecap="round"/>}
        {selected === 'boy' && <Path d="M39 67 Q50 71 61 67" fill="none" stroke="#A85F58" strokeWidth="1.8" strokeLinecap="round"/>}
        <Circle cx="50" cy="50" r="48.5" fill="none" stroke="#FFFFFF" strokeOpacity=".7" strokeWidth="2" />
      </Svg>
    </View>
  );
}
