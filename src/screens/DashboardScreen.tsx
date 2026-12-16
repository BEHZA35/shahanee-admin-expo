import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as Notifications from 'expo-notifications';
import {
  View, Text, ScrollView, Image, ImageBackground, Pressable, StyleSheet,
  RefreshControl, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../auth';
import { useTheme, Palette, useThemeMode } from '../theme';
import { fetchDashboard, fetchOrders, DashboardData } from '../lib/api';
import { faNum, faGroup, faToman, pctText, currencyLabel } from '../lib/format';

const stylesFor = (t: Palette) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: t.bg },
  content: { paddingHorizontal: 18, paddingTop: 17, paddingBottom: 120 },
  top: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  logo: { width: 118, height: 54 },
  greeting: { color: t.muted, fontSize: 10, textAlign: 'right' },
  name: { color: t.text, fontSize: 15, fontFamily: 'IRANYekanX-Bold', textAlign: 'right', marginTop: 3 },
  iconButton: { width: 42, height: 42, borderRadius: 15, backgroundColor: t.card, borderWidth: 1, borderColor: t.border, alignItems: 'center', justifyContent: 'center' },
  hero: { borderRadius: 26, padding: 21, backgroundColor: t.bg === '#172326' ? '#294A49' : '#DDF0EC', overflow: 'hidden', marginBottom: 22, minHeight: 158, justifyContent: 'center', borderWidth: 1, borderColor: t.border },
  heroKicker: { color: t.bg === '#172326' ? '#9DD8D1' : '#39847E', fontSize: 10, textAlign: 'right', fontFamily: 'IRANYekanX-Bold', letterSpacing: 1 },
  heroTitle: { color: t.bg === '#172326' ? '#F0FAF8' : '#234744', fontSize: 20, textAlign: 'right', fontFamily: 'IRANYekanX-Bold', marginTop: 9 },
  heroSub: { color: t.bg === '#172326' ? '#C0DCD6' : '#54736F', fontSize: 11, textAlign: 'right', marginTop: 7, lineHeight: 19 },
  heroMark: { position: 'absolute', left: -20, bottom: -34, width: 150, height: 150, borderRadius: 75, backgroundColor: t.bg === '#172326' ? '#3A6662' : '#C6E5DF' },
  sectionRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, marginTop: 3 },
  sectionTitle: { color: t.text, fontSize: 14, fontFamily: 'IRANYekanX-Bold', textAlign: 'right' },
  sectionHint: { color: t.muted, fontSize: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 8 },
  stat: { width: '48.4%', backgroundColor: t.card, borderRadius: 21, padding: 15, marginBottom: 12, borderWidth: 1, borderColor: t.border, elevation: 2, shadowColor: '#263B3A', shadowOpacity: 0.045, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  statTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  statIcon: { width: 37, height: 37, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  statValue: { color: t.text, fontSize: 19, textAlign: 'right', fontFamily: 'IRANYekanX-Bold', marginTop: 13 },
  statLabel: { color: t.muted, fontSize: 10, textAlign: 'right', marginTop: 4 },
  delta: { color: t.up, fontSize: 9, textAlign: 'right', marginTop: 8 },
  panel: { backgroundColor: t.card, borderRadius: 23, padding: 17, borderWidth: 1, borderColor: t.border, marginBottom: 15, elevation: 1, shadowColor: '#263B3A', shadowOpacity: 0.035, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } },
  panelTitle: { color: t.text, fontSize: 13, fontFamily: 'IRANYekanX-Bold', textAlign: 'right' },
  panelSub: { color: t.muted, fontSize: 9, textAlign: 'right', marginTop: 4 },
  quickGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between' },
  quick: { width: '31.5%', minHeight: 91, borderRadius: 18, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', marginBottom: 9, padding: 8, borderWidth: 1, borderColor: t.border },
  quickIcon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginBottom: 7 },
  quickLabel: { color: t.text, fontSize: 10, textAlign: 'center', fontFamily: 'IRANYekanX-Bold' },
  row: { flexDirection: 'row-reverse', alignItems: 'flex-start', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: t.border },
  rowName: { flex: 1, minWidth: 0, flexShrink: 1, flexWrap: 'wrap', lineHeight: 22, includeFontPadding: false, color: t.text, fontSize: 10, textAlign: 'right' },
  rowMeta: { color: t.muted, fontSize: 9, marginStart: 10, flexShrink: 0, lineHeight: 18 },
  empty: { color: t.muted, fontSize: 10, textAlign: 'center', paddingVertical: 18 },
  error: { color: '#C6534A', textAlign: 'center', fontSize: 10, marginBottom: 12 },
  chart: { marginTop: 15, alignItems: 'center' },
});

function MiniChart({ values, labels, color }: { values: number[]; labels: string[]; color: string }) {
  const width = 286, height = 118, pad = 10;
  if (!values.length || values.every(v => !Number.isFinite(v) || v <= 0)) {
    return <Text style={{ color: '#829092', fontSize: 10, textAlign: 'center', paddingVertical: 26 }}>در این بازه فروشی ثبت نشده است.</Text>;
  }
  const max = Math.max(...values, 1) * 1.15;
  const pts = values.map((v, i) => ({
    x: values.length === 1 ? width / 2 : pad + i * (width - 2 * pad) / (values.length - 1),
    y: height - pad - (v / max) * (height - 2 * pad),
  }));
  const line = pts.map((p, i) => `${i ? 'L' : 'M'} ${p.x} ${p.y}`).join(' ');
  return (
    <View style={{ width: '100%' }}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {[0, 1, 2].map(i => <Line key={i} x1={pad} x2={width-pad} y1={pad + i*(height-2*pad)/2} y2={pad + i*(height-2*pad)/2} stroke="#EAE5DA" strokeWidth="1" />)}
        <Path d={`${line} L ${pts[pts.length-1].x} ${height-pad} L ${pts[0].x} ${height-pad} Z`} fill={color} opacity="0.10" />
        <Path d={line} stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => <Circle key={i} cx={p.x} cy={p.y} r="3.5" fill="#FFFFFF" stroke={color} strokeWidth="2" />)}
      </Svg>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 3 }}>
        {labels.map((label, i) => <Text key={i} style={{ color: '#829092', fontSize: 9 }}>{label}</Text>)}
      </View>
    </View>
  );
}

export default function DashboardScreen() {
  const t = useTheme();
  const s = useMemo(() => stylesFor(t), [t]);
  const { user, lockApp, localLockConfigured } = useAuth();
  const navigation = useNavigation<any>();
  const { resolved, setMode } = useThemeMode();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      setData(await fetchDashboard());
    } catch {
      setError('دریافت اطلاعات ناموفق بود. اتصال سایت را بررسی کنید.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setInterval> | undefined;

    const setup = async () => {
      try {
        if (Platform.OS === 'android') {
          await Notifications.setNotificationChannelAsync('orders', {
            name: 'سفارش‌های شاهانه',
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 150, 250],
          });
        }

        const permission = await Notifications.getPermissionsAsync();
        const granted = permission.granted || (await Notifications.requestPermissionsAsync()).granted;
        if (!granted || !active) return;

        const latest = await fetchOrders(1, '');
        const newestId = latest.data[0]?.id;
        const stored = await SecureStore.getItemAsync('shahanee_last_notified_order');
        if (newestId && !stored) {
          await SecureStore.setItemAsync('shahanee_last_notified_order', String(newestId));
        }

        const check = async () => {
          if (!active || AppState.currentState !== 'active') return;
          try {
            const result = await fetchOrders(1, '');
            const newest = result.data[0];
            const previous = Number(await SecureStore.getItemAsync('shahanee_last_notified_order') || 0);
            if (newest?.id && previous && newest.id > previous) {
              await Notifications.scheduleNotificationAsync({
                content: {
                  title: 'سفارش جدید شاهانه',
                  body: `سفارش شماره ${newest.id} ثبت شده است.`,
                  data: { orderId: newest.id },
                  sound: 'default',
                },
                trigger: null,
              });
            }
            if (newest?.id && newest.id > previous) {
              await SecureStore.setItemAsync('shahanee_last_notified_order', String(newest.id));
            }
          } catch {
            // خطای اعلان نباید داشبورد را مختل کند.
          }
        };

        timer = setInterval(check, 60000);
      } catch {
        // اعلان‌ها اختیاری‌اند و خطای آن‌ها مانع استفاده از برنامه نیست.
      }
    };

    setup();
    return () => {
      active = false;
      if (timer) clearInterval(timer);
    };
  }, []);

  const stats = [
    { label: 'فروش سال جاری', value: data ? faGroup(data.revenue) : '—', icon: 'wallet-outline' as const, color: t.orange, delta: data?.revenueDelta },
    { label: 'کل سفارش‌ها', value: data ? faGroup(data.totalOrders) : '—', icon: 'bag-handle-outline' as const, color: t.teal, delta: data?.ordersDelta },
    { label: 'محصولات فعال', value: data ? faGroup(data.activeProducts) : '—', icon: 'cube-outline' as const, color: t.green },
    { label: 'مشتریان', value: data ? faGroup(data.totalCustomers) : '—', icon: 'people-outline' as const, color: t.purple },
  ];

  const quick = [
    { label: 'افزودن کالا', icon: 'add-circle-outline' as const, route: 'catalog', color: t.teal },
    { label: 'سفارش‌ها', icon: 'receipt-outline' as const, route: 'orders', color: t.orange },
    { label: 'گزارش‌ها', icon: 'stats-chart-outline' as const, route: 'reports', color: t.purple },
    { label: 'مشتریان', icon: 'people-outline' as const, route: 'customers', color: t.green },
    { label: 'تنظیمات', icon: 'settings-outline' as const, route: 'settings', color: t.orange },
  ];

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={t.teal} />}>
      <View style={s.top}>
        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 9 }}>
          <View>
            <Text style={s.greeting}>فضای مدیریت فروشگاه</Text>
            <Text style={s.name}>{user?.name || 'مدیر شاهانه'}</Text>
          </View>
          {localLockConfigured && <Pressable onPress={lockApp} style={s.iconButton}><Ionicons name="lock-closed-outline" size={18} color={t.orange} /></Pressable>}
        </View>
        <Image source={require('../../assets/logo.png')} style={s.logo} resizeMode="contain" />
        <Pressable onPress={() => setMode(resolved === 'light' ? 'dark' : 'light')} style={s.iconButton}>
          <Ionicons name={resolved === 'light' ? 'moon-outline' : 'sunny-outline'} size={19} color={t.teal} />
        </Pressable>
      </View>

      <ImageBackground source={resolved === 'dark' ? require('../../assets/banner-dark.png') : require('../../assets/banner-light.png')} resizeMode="cover" style={s.hero} imageStyle={{ borderRadius: 26, opacity: resolved === 'dark' ? 0.48 : 0.88 }}>
        <View pointerEvents="none" style={[StyleSheet.absoluteFillObject, { backgroundColor: resolved === 'dark' ? 'rgba(13,31,32,0.42)' : 'rgba(235,249,245,0.18)' }]} />
        <View style={s.heroMark} />
        <Text style={s.heroKicker}>SHAHANEE  /  ADMIN SPACE</Text>
        <Text style={s.heroTitle}>امروز، شاهانه را هوشمندتر مدیریت کنید</Text>
        <Text style={s.heroSub}>مدیریت هوشمند فروشگاه شاهانه، ساده‌تر و دلنشین‌تر</Text>
      </ImageBackground>

      {!!error && <Text style={s.error}>{error}</Text>}

      <View style={s.sectionRow}>
        <Text style={s.sectionHint}>به‌روزرسانی با کشیدن صفحه به پایین</Text>
        <Text style={s.sectionTitle}>نمای کلی فروشگاه</Text>
      </View>
      <View style={s.grid}>
        {stats.map((item, index) => (
          <View key={item.label} style={s.stat}>
            <View style={s.statTop}>
              <View style={[s.statIcon, { backgroundColor: item.color + '20' }]}><Ionicons name={item.icon} size={20} color={item.color} /></View>
              <Ionicons name="ellipsis-horizontal" size={17} color={t.muted} />
            </View>
            <Text style={s.statValue}>{item.value}</Text>
            <Text style={s.statLabel}>{item.label}</Text>
            {item.delta != null && <Text style={s.delta}>{Number(item.delta) >= 0 ? '↗ ' : '↘ '}{pctText(Math.abs(Number(item.delta)))} نسبت به دوره قبل</Text>}
          </View>
        ))}
      </View>

      <View style={s.panel}>
        <View style={s.sectionRow}>
          <Text style={s.sectionHint}>{currencyLabel(data?.currency || 'IRT')}</Text>
          <View><Text style={s.panelTitle}>روند فروش هفتگی</Text><Text style={s.panelSub}>مقایسه فروش در ۷ روز گذشته</Text></View>
        </View>
        <View style={s.chart}><MiniChart values={data?.weekly.values ?? []} labels={data?.weekly.labels ?? []} color={t.teal} /></View>
      </View>

      <View style={s.sectionRow}><Text style={s.sectionHint}>دسترسی سریع به بخش‌ها</Text><Text style={s.sectionTitle}>میانبرهای مدیریت</Text></View>
      <View style={s.panel}>
        <View style={s.quickGrid}>
          {quick.map(item => (
            <Pressable key={item.label} style={s.quick} onPress={() => navigation.navigate(item.route, item.label === 'افزودن کالا' ? { openAddProduct: true } : undefined)}>
              <View style={[s.quickIcon, { backgroundColor: item.color + '20' }]}><Ionicons name={item.icon} size={21} color={item.color} /></View>
              <Text style={s.quickLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={s.panel}>
        <View style={s.sectionRow}><Text style={s.sectionHint}>{faNum(data?.lowStockProducts?.length || 0)} مورد</Text><Text style={s.panelTitle}>هشدار موجودی کم</Text></View>
        {!data ? <ActivityIndicator color={t.teal} /> : data.lowStockProducts.length ? data.lowStockProducts.slice(0, 5).map(product => (
          <Pressable key={product.id} style={s.row} onPress={() => navigation.navigate('more')}>
            <Text style={{ color: t.orange, fontSize: 10, marginEnd: 10 }}>{faNum(product.stock_quantity)} عدد</Text>
            <Text style={s.rowName}>{product.name}</Text>
          </Pressable>
        )) : <Text style={s.empty}>محصولی با موجودی کم ثبت نشده است.</Text>}
      </View>

      <View style={s.panel}>
        <View style={s.sectionRow}><Text style={s.sectionHint}>۳۰ روز اخیر</Text><Text style={s.panelTitle}>پرفروش‌ترین محصولات</Text></View>
        {!data ? <ActivityIndicator color={t.teal} /> : data.topProducts.length ? data.topProducts.slice(0, 5).map((product, index) => (
          <View key={product.id} style={s.row}>
            <Text style={{ color: t.teal, fontSize: 10, fontFamily: 'IRANYekanX-Bold', marginEnd: 10 }}>{faNum(index + 1)}</Text>
            <Text style={s.rowName}>{product.name}</Text>
            <Text style={s.rowMeta}>{faNum(product.quantity)} عدد</Text>
          </View>
        )) : <Text style={s.empty}>داده‌ای برای نمایش وجود ندارد.</Text>}
      </View>

      <View style={s.panel}>
        <View style={s.sectionRow}><Text style={s.sectionHint}>{faNum(data?.recentOrders?.length || 0)} سفارش</Text><Text style={s.panelTitle}>آخرین سفارش‌ها</Text></View>
        {!data ? <ActivityIndicator color={t.teal} /> : data.recentOrders.length ? data.recentOrders.slice(0, 5).map(order => (
          <Pressable key={order.id} style={s.row} onPress={() => navigation.navigate('orders')}>
            <Text style={{ color: t.teal, fontSize: 10, marginEnd: 10 }}>{faToman(order.total)}</Text>
            <Text style={s.rowName}>سفارش #{faNum(order.id)}</Text>
          </Pressable>
        )) : <Text style={s.empty}>سفارش تازه‌ای ثبت نشده است.</Text>}
      </View>
    </ScrollView>
  );
}
