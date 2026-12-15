import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme';

const groups = [
  { title: 'مدیریت فروشگاه', items: [
    { title: 'محصولات و کالاها', subtitle: 'فهرست، افزودن و ویرایش کالا', icon: 'cube-outline', route: 'catalog', tint: '#159F9B' },
    { title: 'دسته‌بندی‌ها و موجودی', subtitle: 'کنترل تنوع و موجودی انبار', icon: 'file-tray-stacked-outline', route: 'catalog', tint: '#68A88A' },
    { title: 'مشتریان', subtitle: 'اطلاعات و سوابق خریداران', icon: 'people-outline', route: 'customers', tint: '#9385C8' },
  ]},
  { title: 'فروش و تحلیل', items: [
    { title: 'گزارش‌های فروش', subtitle: 'عملکرد و روند درآمد', icon: 'bar-chart-outline', route: 'reports', tint: '#E99A55' },
    { title: 'سفارش‌ها', subtitle: 'پیگیری و مدیریت سفارش‌ها', icon: 'receipt-outline', route: 'orders', tint: '#159F9B' },
  ]},
  { title: 'تنظیمات و ابزارها', items: [
    { title: 'تنظیمات برنامه', subtitle: 'امنیت، اتصال و اعلان‌ها', icon: 'settings-outline', route: 'settings', tint: '#9385C8' },
  ]},
];

export default function MoreScreen() {
  const t = useTheme();
  const navigation = useNavigation<any>();
  const s = StyleSheet.create({
    screen: { flex: 1, backgroundColor: t.bg },
    content: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 112 },
    heading: { color: t.text, fontSize: 23, fontFamily: 'IRANYekanX-Bold', textAlign: 'right' },
    sub: { color: t.muted, fontSize: 11, textAlign: 'right', marginTop: 7, lineHeight: 20 },
    banner: { backgroundColor: '#DDF0EC', borderRadius: 22, padding: 18, marginTop: 20, marginBottom: 24, overflow: 'hidden' },
    bannerTitle: { color: '#234744', fontSize: 16, fontFamily: 'IRANYekanX-Bold', textAlign: 'right' },
    bannerText: { color: '#54736F', fontSize: 10, textAlign: 'right', marginTop: 6 },
    groupTitle: { color: t.text, fontSize: 13, fontFamily: 'IRANYekanX-Bold', textAlign: 'right', marginBottom: 10, marginTop: 5 },
    card: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: t.card, borderRadius: 17, padding: 14, marginBottom: 9, borderWidth: 1, borderColor: t.border },
    icon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginLeft: 12 },
    text: { flex: 1 },
    title: { color: t.text, fontSize: 12, fontFamily: 'IRANYekanX-Bold', textAlign: 'right' },
    desc: { color: t.muted, fontSize: 9, textAlign: 'right', marginTop: 4 },
  });
  return <ScrollView style={s.screen} contentContainerStyle={s.content}>
    <Text style={s.heading}>همه بخش‌ها</Text>
    <Text style={s.sub}>مرکز دسترسی به ابزارهای مدیریت فروشگاه شاهانه</Text>
    <View style={s.banner}>
      <Text style={s.bannerTitle}>مدیریت یکپارچه شاهانه</Text>
      <Text style={s.bannerText}>همه ابزارهای موردنیاز، در یک مسیر منظم و ساده</Text>
    </View>
    {groups.map(group => <View key={group.title}>
      <Text style={s.groupTitle}>{group.title}</Text>
      {group.items.map(item => <Pressable key={item.title} style={s.card} onPress={() => navigation.navigate(item.route)}>
        <Ionicons name="chevron-back" size={17} color={t.muted} />
        <View style={s.text}><Text style={s.title}>{item.title}</Text><Text style={s.desc}>{item.subtitle}</Text></View>
        <View style={[s.icon, { backgroundColor: item.tint + '20' }]}><Ionicons name={item.icon as any} size={22} color={item.tint} /></View>
      </Pressable>)}
    </View>)}
  </ScrollView>;
}
