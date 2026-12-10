
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  StyleSheet,
  RefreshControl,
  Dimensions,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Defs, LinearGradient as SvgGradient, Stop, Line, Circle, Rect, Ellipse } from 'react-native-svg';
import { useTheme, Palette } from '../theme';
import { useAuth } from '../auth';
import { fetchDashboard, DashboardData } from '../lib/api';
import { faNum, faGroup, faToman, pctText } from '../lib/format';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
type Stat = { label: string; value: string; delta: number | null; icon: IconName; color: string };

const SCREEN_W = Dimensions.get('window').width;
const CONTENT_W = SCREEN_W - 32;

const makeStyles = (t: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: t.bg },
    content: { padding: 16, paddingBottom: 110 },
    header: { height: 76, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, position: 'relative' },
    logo: { width: 164, height: 68, position: 'absolute', left: '50%', marginLeft: -82 },
    bell: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    badge: {
      position: 'absolute',
      top: 4,
      right: 2,
      minWidth: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: '#E53935',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    badgeText: { color: '#fff', fontSize: 10, fontFamily: 'IRANYekanX-Bold' },
    avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: t.border },

    // بنر: تصویر پس‌زمینه + متن روی آن
    banner: { width: '100%', height: 154, borderRadius: 24, overflow: 'hidden', marginBottom: 18, backgroundColor: t.teal, borderWidth: 1, borderColor: t.orange + '66' },
    bannerImg: { ...StyleSheet.absoluteFillObject },
    bannerText: { position: 'absolute', right: 18, top: 18, bottom: 18, width: '57%', justifyContent: 'center', alignItems: 'flex-end' },
    bannerEyebrow: { fontSize: 10, color: '#F6D99A', fontFamily: 'IRANYekanX-Bold', marginBottom: 7, letterSpacing: 0.5 },
    bannerTitle: { fontSize: 18, color: '#FFFFFF', fontFamily: 'IRANYekanX-Bold', textAlign: 'right', marginBottom: 6 },
    bannerSub: { fontSize: 11, color: '#E1F5F3', fontFamily: 'IRANYekanX', textAlign: 'right', lineHeight: 18 },

    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    stat: {
      width: '48%',
      backgroundColor: t.card,
      borderRadius: 18,
      padding: 14,
      marginBottom: 12,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: t.border,
    },
    statValue: { fontSize: 18, color: t.text, textAlign: 'right', fontFamily: 'IRANYekanX-Bold' },
    statLabel: { fontSize: 11, color: t.muted, marginTop: 2, textAlign: 'right' },
    deltaPill: { marginTop: 6, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
    deltaText: { fontSize: 11, fontFamily: 'IRANYekanX-Bold' },
    iconBox: {
      width: 50,
      height: 50,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginStart: 10,
    },
    card: {
      backgroundColor: t.card,
      borderRadius: 20,
      padding: 14,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: t.border,
    },
    cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    cardTitle: { fontSize: 15, color: t.text, marginEnd: 8, fontFamily: 'IRANYekanX-Bold' },
    calIcon: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: t.teal + '22',
      alignItems: 'center',
      justifyContent: 'center',
    },
    tip: {
      position: 'absolute',
      width: 120,
      alignItems: 'center',
      paddingVertical: 4,
      borderRadius: 10,
      backgroundColor: t.card,
      borderWidth: 1,
      borderColor: t.border,
    },
    tipText: { fontSize: 11, color: t.text },
    axis: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
    axisText: { fontSize: 10, color: t.muted },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    sectionTitle: { fontSize: 15, color: t.text, marginEnd: 6, fontFamily: 'IRANYekanX-Bold' },
    quickRow: { flexDirection: 'row', justifyContent: 'space-between' },
    tile: { width: '23%', borderRadius: 16, paddingVertical: 12, alignItems: 'center' },
    tileIcon: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 6,
    },
    tileLabel: { fontSize: 11, color: t.text, textAlign: 'center' },
    error: { color: '#E53935', textAlign: 'center', marginBottom: 12 },
  });

function BrandBanner({ userName }: { userName: string }) {
  const t = useTheme();
  const s = useMemo(() => makeStyles(t), [t]);
  return (
    <View style={s.banner}>
      <Svg width="100%" height="100%" viewBox="0 0 720 300" preserveAspectRatio="xMidYMid slice" style={s.bannerImg}>
        <Defs>
          <SvgGradient id="shahaneeBanner" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#075C64" />
            <Stop offset="0.52" stopColor="#0799A5" />
            <Stop offset="1" stopColor="#123D46" />
          </SvgGradient>
          <SvgGradient id="shahaneeGold" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#F9E4B0" />
            <Stop offset="1" stopColor="#C58D3B" />
          </SvgGradient>
        </Defs>
        <Rect width="720" height="300" fill="url(#shahaneeBanner)" />
        <Circle cx="95" cy="145" r="190" fill="#FFFFFF" opacity="0.035" />
        <Circle cx="95" cy="145" r="148" fill="none" stroke="url(#shahaneeGold)" strokeWidth="2" opacity="0.8" />
        <Circle cx="95" cy="145" r="118" fill="none" stroke="#D8F4EF" strokeWidth="1" opacity="0.22" />
        <Ellipse cx="105" cy="150" rx="72" ry="112" fill="#DDF5F0" opacity="0.08" />
        <Path d="M22 254 C92 190 135 205 210 112 C264 46 316 52 365 10" stroke="url(#shahaneeGold)" strokeWidth="2" fill="none" opacity="0.65" />
        <Path d="M5 286 C96 225 160 245 238 160 C285 110 320 94 376 72" stroke="#DDF5F0" strokeWidth="1.5" fill="none" opacity="0.3" />
        <Path d="M20 20 L150 20 M20 20 L20 92 M700 280 L570 280 M700 280 L700 208" stroke="#F4D99F" strokeWidth="2" opacity="0.5" />
        <Circle cx="260" cy="52" r="4" fill="#F4D99F" />
        <Circle cx="300" cy="82" r="2.5" fill="#FFFFFF" opacity="0.8" />
        <Circle cx="225" cy="238" r="3" fill="#F4D99F" />
      </Svg>
      <View style={s.bannerText}>
        <Text style={s.bannerEyebrow}>SHAHANEE • ADMIN</Text>
        <Text style={s.bannerTitle}>{`سلام، ${userName || 'مدیر'}`}</Text>
        <Text style={s.bannerSub}>مدیریت هوشمند فروشگاه شاهانه</Text>
      </View>
      <View style={{ position: 'absolute', right: 18, bottom: 12, width: 34, height: 3, borderRadius: 2, backgroundColor: '#F4D99F' }} />
    </View>
  );
}

function StatCard({ label, value, delta, icon, color }: Stat) {
  const t = useTheme();
  const s = useMemo(() => makeStyles(t), [t]);
  const up = (delta ?? 0) >= 0;
  const c = up ? t.up : '#E53935';

  return (
    <View style={s.stat}>
      <View style={{ flex: 1 }}>
        <Text style={s.statValue}>{value}</Text>
        <Text style={s.statLabel}>{label}</Text>
        {delta != null && (
          <View style={[s.deltaPill, { backgroundColor: c + '22', alignSelf: 'flex-start' }]}>
            <Text style={[s.deltaText, { color: c }]}>{`${up ? '▲' : '▼'} ${pctText(Math.abs(delta))}`}</Text>
          </View>
        )}
      </View>
      <View style={[s.iconBox, { backgroundColor: color }]}>
        <Ionicons name={icon} size={24} color="#fff" />
      </View>
    </View>
  );
}

function SalesChart({ labels, values }: { labels: string[]; values: number[] }) {
  const t = useTheme();
  const s = useMemo(() => makeStyles(t), [t]);

  if (!values.length) return <ActivityIndicator color={t.teal} style={{ height: 180 }} />;

  const W = SCREEN_W - 60;
  const H = 180;
  const P = 16;
  const max = Math.max(...values, 1) * 1.15;
  const pts = values.map((v, i) => ({
    x: P + (i * (W - 2 * P)) / (values.length - 1),
    y: H - P - (v / max) * (H - 2 * P),
  }));

  // خط نرم با منحنی بزیه
  let line = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const mx = (a.x + b.x) / 2;
    line += ` C ${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`;
  }
  const area = `${line} L ${pts[pts.length - 1].x} ${H - P} L ${pts[0].x} ${H - P} Z`;

  const peak = values.indexOf(Math.max(...values));
  const tipX = Math.min(Math.max(pts[peak].x - 60, 0), W - 120);
  const tipY = Math.max(pts[peak].y - 44, 0);

  return (
    <View>
      <View style={{ height: H }}>
        <Svg width={W} height={H}>
          <Defs>
            <SvgGradient id="area" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={t.teal} stopOpacity="0.35" />
              <Stop offset="1" stopColor={t.teal} stopOpacity="0" />
            </SvgGradient>
          </Defs>
          {[0, 1, 2, 3].map((i) => (
            <Line
              key={i}
              x1={P}
              x2={W - P}
              y1={P + (i * (H - 2 * P)) / 3}
              y2={P + (i * (H - 2 * P)) / 3}
              stroke={t.border}
              strokeWidth={1}
            />
          ))}
          <Path d={area} fill="url(#area)" />
          <Path d={line} stroke={t.teal} strokeWidth={3} fill="none" />
          {pts.map((p, i) => (
            <Circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={i === peak ? 7 : 4}
              fill={i === peak ? t.orange : t.card}
              stroke={t.teal}
              strokeWidth={2}
            />
          ))}
        </Svg>
        <View style={[s.tip, { left: tipX, top: tipY }]}>
          <Text style={s.tipText}>{faToman(values[peak])} تومان</Text>
        </View>
      </View>
      <View style={s.axis}>
        {labels.map((l, i) => (
          <Text key={i} style={s.axisText}>
            {l}
          </Text>
        ))}
      </View>
    </View>
  );
}

export default function DashboardScreen() {
  const t = useTheme();
  const s = useMemo(() => makeStyles(t), [t]);
  const { user } = useAuth();
  const isDark = useColorScheme() === 'dark';

  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      setData(await fetchDashboard());
    } catch {
      setError('اطلاعات دریافت نشد. اتصال اینترنت یا دسترسی سایت را بررسی کنید.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const val = (n?: number) => (data && n !== undefined ? faGroup(n) : '—');

  // ترتیب آرایه در RTL: اولین آیتم هر ردیف سمت راست است
  const stats: Stat[] = [
    { label: 'فروش سال جاری (تومان)', value: val(data?.revenue), delta: data?.revenueDelta ?? null, icon: 'wallet', color: t.orange },
    { label: 'کل سفارشات', value: val(data?.totalOrders), delta: data?.ordersDelta ?? null, icon: 'cart', color: t.teal },
    { label: 'محصولات فعال', value: val(data?.activeProducts), delta: null, icon: 'cube', color: t.green },
    { label: 'کل مشتریان', value: val(data?.newCustomers), delta: null, icon: 'people', color: t.purple },
  ];

  // ترتیب آرایه در RTL: از راست به چپ
  const quick: { label: string; icon: IconName; color: string }[] = [
    { label: 'تنظیمات', icon: 'settings', color: t.orange },
    { label: 'محصولات', icon: 'cube', color: t.teal },
    { label: 'سفارش‌ها', icon: 'bag-handle', color: t.orange },
    { label: 'مدیران و نقش‌ها', icon: 'people', color: t.teal },
  ];

  // رنگ متن روی بنر، بسته به تصویر روشن یا تاریک
  const bannerTitleColor = isDark ? '#FFFFFF' : '#0B4A52';
  const bannerSubColor = isDark ? '#CFE8EA' : '#2B3A3F';

  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={s.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            load();
          }}
        />
      }
    >
      {/* سربرگ با لوگوی واقعاً وسط‌چین */}
      <View style={s.header}>
        {user?.avatar_urls?.['96'] ? <Image source={{ uri: user.avatar_urls['96'] }} style={s.avatar} /> : <View style={s.avatar} />}
        <Image source={require('../../assets/logo.png')} style={s.logo} resizeMode="contain" />
        <Pressable style={[s.bell, { backgroundColor: t.card, borderRadius: 15, borderWidth: 1, borderColor: t.border }]}>
          <Ionicons name="notifications-outline" size={23} color={t.teal} />
          {!!data?.pendingOrders && <View style={s.badge}><Text style={s.badgeText}>{faNum(data.pendingOrders)}</Text></View>}
        </Pressable>
      </View>

      <BrandBanner userName={user?.name ?? 'مدیر'} />

      {!!error && <Text style={s.error}>{error}</Text>}

      <View style={s.grid}>
        {stats.map((st) => (
          <StatCard key={st.label} {...st} />
        ))}
      </View>

      {/* RTL: آیکون راست، عنوان چپ‌تر */}
      <View style={s.card}>
        <View style={s.cardHeader}>
          <View style={s.calIcon}>
            <Ionicons name="calendar-outline" size={18} color={t.teal} />
          </View>
          <Text style={s.cardTitle}>فروش ۷ روز گذشته</Text>
        </View>
        <SalesChart labels={data?.weekly.labels ?? []} values={data?.weekly.values ?? []} />
      </View>

      <View style={s.sectionHeader}>
        <Ionicons name="flash" size={18} color={t.orange} />
        <Text style={s.sectionTitle}>مدیریت سریع</Text>
      </View>
      <View style={s.quickRow}>
        {quick.map((q) => (
          <Pressable
            key={q.label}
            style={[s.tile, { backgroundColor: q.color + '22' }]}
            onPress={() => {
              // TODO: به صفحه مربوطه وصل شود
            }}
          >
            <View style={[s.tileIcon, { backgroundColor: q.color + '33' }]}>
              <Ionicons name={q.icon} size={24} color={q.color} />
            </View>
            <Text style={s.tileLabel}>{q.label}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
