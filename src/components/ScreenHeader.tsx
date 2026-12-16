import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';

type Props = { title: string; subtitle: string; icon: keyof typeof Ionicons.glyphMap };

export default function ScreenHeader({ title, subtitle, icon }: Props) {
  const t = useTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: t.card, borderColor: t.border }]}>
      <View style={[styles.icon, { backgroundColor: t.teal + '18' }]}>
        <Ionicons name={icon} size={22} color={t.teal} />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.title, { color: t.text }]}>{title}</Text>
        <Text style={[styles.subtitle, { color: t.muted }]}>{subtitle}</Text>
      </View>
      <View style={[styles.accent, { backgroundColor: t.orange }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { minHeight: 82, borderRadius: 21, borderWidth: 1, paddingHorizontal: 15, paddingVertical: 13, flexDirection: 'row-reverse', alignItems: 'center', marginBottom: 16, overflow: 'hidden', elevation: 1, shadowColor: '#27413E', shadowOpacity: 0.035, shadowRadius: 9, shadowOffset: { width: 0, height: 3 } },
  icon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginLeft: 12 },
  copy: { flex: 1, minWidth: 0 },
  title: { fontSize: 15, lineHeight: 28, textAlign: 'right', fontFamily: 'IRANYekanX-Bold', flexShrink: 1, includeFontPadding: false },
  subtitle: { fontSize: 10, lineHeight: 21, textAlign: 'right', marginTop: 3, flexShrink: 1, includeFontPadding: false },
  accent: { position: 'absolute', right: 0, top: 15, bottom: 15, width: 3, borderTopLeftRadius: 4, borderBottomLeftRadius: 4 },
});
