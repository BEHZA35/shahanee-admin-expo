import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme';

const groups = [
  { title: 'مدیریت فروشگاه', items: [
    { title: 'محصولات و کالاها', subtitle: 'فهرست، افزودن و ویرایش کالا', icon: 'cube-outline', route: 'catalog', tint: '#0799A5' },
    { title: 'دسته‌بندی‌ها و موجودی', subtitle: 'کنترل تنوع و موجودی انبار', icon: 'file-tray-stacked-outline', route: 'catalog', tint: '#68A88A' },
    { title: 'مشتریان', subtitle: 'اطلاعات و سوابق خریداران', icon: 'people-outline', route: 'customers', tint: '#9385C8' },
  ]},
  { title: 'فروش و تحلیل', items: [
    { title: 'گزارش‌های فروش', subtitle: 'عملکرد و روند درآمد', icon: 'bar-chart-outline', route: 'reports', tint: '#E99A55' },
    { title: 'سفارش‌ها', subtitle: 'پیگیری و مدیریت سفارش‌ها', icon: 'receipt-outline', route: 'orders', tint: '#0799A5' },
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
    content: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 116 },
    headingRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
    heading: { color: t.text, fontSize: 22, fontFamily: 'IRANYekanX-Bold', textAlign: 'right' },
    sub: { color: t.muted, fontSize: 11, textAlign: 'right', marginTop: 5, lineHeight: 20 },
    banner: { backgroundColor: t.resolved === 'dark' ? '#294A49' : '#DDF0EC', borderRadius: 24, padding: 19, marginTop: 19, marginBottom: 23, overflow: 'hidden', borderWidth: 1, borderColor: t.border },
    bannerTop: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
    bannerTitle: { color: t.resolved === 'dark' ? '#E6F7F4' : '#234744', fontSize: 16, fontFamily: 'IRANYekanX-Bold', textAlign: 'right' },
    bannerText: { color: t.resolved === 'dark' ? '#B7D7D1' : '#54736F', fontSize: 10, textAlign: 'right', marginTop: 7, lineHeight: 19 },
    bannerIcon: { width: 43, height: 43, borderRadius: 15, backgroundColor: t.teal + '20', alignItems: 'center', justifyContent: 'center' },
    groupTitle: { color: t.text, fontSize: 13, fontFamily: 'IRANYekanX-Bold', textAlign: 'right', marginBottom: 10, marginTop: 5 },
    card: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: t.card, borderRadius: 18, padding: 14, marginBottom: 9, borderWidth: 1, borderColor: t.border, minHeight: 76 },
    icon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginLeft: 12 },
    text: { flex: 1 },
    title: { color: t.text, fontSize: 12, fontFamily: 'IRANYekanX-Bold', textAlign: 'right' },
    desc: { color: t.muted, fontSize: 9, textAlign: 'right', marginTop: 5, lineHeight: 17 },
    chevron: { marginRight: 8 },
  });
  return <ScrollView style={s.screen} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
    <View style={s.headingRow}><View style={{width:36,height:36,borderRadius:12,backgroundColor:t.teal+'18',alignItems:'center',justifyContent:'center'}}><Ionicons name="grid-outline" size={19} color={t.teal}/></View><Text style={s.heading}>همه بخش‌ها</Text></View>
    <Text style={s.sub}>مرکز دسترسی به ابزارهای مدیریت فروشگاه شاهانه</Text>
    <View style={s.banner}>
      <View style={s.bannerTop}><View style={s.bannerIcon}><Ionicons name="sparkles-outline" size={23} color={t.teal}/></View><Text style={s.bannerTitle}>مدیریت یکپارچه شاهانه</Text></View>
      <Text style={s.bannerText}>همه ابزارهای موردنیاز فروشگاه، در مسیرهایی منظم و سریع در دسترس شما هستند.</Text>
    </View>
    {groups.map(group => <View key={group.title}>
      <Text style={s.groupTitle}>{group.title}</Text>
      {group.items.map(item => <Pressable key={item.title} style={({pressed})=>[s.card,pressed&&{opacity:.78,transform:[{scale:.99}]}]} onPress={() => navigation.navigate(item.route)}>
        <View style={[s.icon, { backgroundColor: item.tint + '18' }]}><Ionicons name={item.icon as any} size={22} color={item.tint} /></View>
        <View style={s.text}><Text style={s.title}>{item.title}</Text><Text style={s.desc}>{item.subtitle}</Text></View>
        <Ionicons name="chevron-back" size={17} color={t.muted} style={s.chevron}/>
      </Pressable>)}
    </View>)}
  </ScrollView>;
}
