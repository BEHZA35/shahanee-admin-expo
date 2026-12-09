
import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../theme';

export default function Placeholder({ title }: { title: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.bg }}>
      <Text style={{ fontSize: 18, color: t.text, fontFamily: 'IRANYekanX-Bold' }}>{title}</Text>
      <Text style={{ color: t.muted, marginTop: 6 }}>به‌زودی</Text>
    </View>
  );
}
